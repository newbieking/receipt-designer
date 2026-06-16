---
name: inline-row-layout
description: Implement horizontal inline layout for a vertical-stacked editor — rowId grouping, widthRatio proportions, dual-axis drag detection, and drop rule extraction.
source: auto-skill
extracted_at: '2026-06-16T11:45:00.000Z'
---

# Inline Row Layout with Drag-and-Drop

When a list-based layout editor needs to support horizontal grouping (multiple items on the same row), apply this pattern to extend a flat vertical stack into a 2D layout system.

## Problem

A flat `LayoutItem[]` array renders items vertically. Users need to drag items side-by-side on the same row (e.g., "下单人" and "下单时间" in one row), with proportional width control.

## Data Model Extension

Add two optional fields to the existing item interface:

```ts
interface LayoutItem {
  id: string
  type: FieldType
  props: Record<string, any>
  visible: boolean
  rowId?: string      // items sharing the same rowId render on the same row
  widthRatio?: number  // proportional width (default: 1)
}
```

- `rowId` is `undefined` → standalone full-width row (backward compatible)
- `rowId` matches another item → both render side-by-side via `display: flex`
- `widthRatio` only matters when a row has multiple items
- Items with the same `rowId` MUST be consecutive in the array

## Row Grouping Utility

```ts
interface LayoutRow {
  rowId: string | null
  items: LayoutItem[]
}

function groupIntoRows(layout: LayoutItem[]): LayoutRow[] {
  const result: LayoutRow[] = []
  let currentRowId: string | null = null
  let currentItems: LayoutItem[] = []
  for (const item of layout) {
    const itemRowId = item.rowId || null
    if (itemRowId && itemRowId === currentRowId) {
      currentItems.push(item)
    } else {
      if (currentItems.length > 0) result.push({ rowId: currentRowId, items: currentItems })
      currentRowId = itemRowId
      currentItems = [item]
    }
  }
  if (currentItems.length > 0) result.push({ rowId: currentRowId, items: currentItems })
  return result
}
```

## Rendering

```vue
<div v-for="(row, rowIdx) in rows" :key="row.rowId ?? row.items[0]?.id"
     :style="row.items.length > 1 ? { display: 'flex' } : {}">
  <div v-for="item in row.items" :key="item.id"
       :style="row.items.length > 1 ? { flex: item.widthRatio || 1 } : {}">
    <component :is="rendererMap[item.type]" :item="item" />
  </div>
</div>
```

## Drag-and-Drop: Dual-Axis Detection

The drag handler must detect both vertical position (which row) and horizontal position (which column within a row).

```ts
function handleDragOver(containerRect, mouseX, mouseY, rowElements, fieldElementsPerRow) {
  // Y axis: find target row by midpoint comparison
  let targetRow = rowElements.length
  for (let r = 0; r < rowElements.length; r++) {
    const rowRect = rowElements[r].getBoundingClientRect()
    if (mouseY - containerRect.top < rowRect.top + rowRect.height / 2 - containerRect.top) {
      targetRow = r; break
    }
  }

  // X axis: find target column within the row
  const fieldsInRow = fieldElementsPerRow[Math.min(targetRow, fieldElementsPerRow.length - 1)]
  const withinRowVertically = mouseY >= fieldsInRow[0]?.top && mouseY <= fieldsInRow[0]?.bottom
  let targetCol = fieldsInRow.length
  let isVertical = false

  if (withinRowVertically) {
    for (let c = 0; c < fieldsInRow.length; c++) {
      if (mouseX < fieldsInRow[c].left + fieldsInRow[c].width / 2) {
        targetCol = c; isVertical = true; break
      }
    }
    if (!isVertical) { targetCol = fieldsInRow.length; isVertical = true }
  }
}
```

Guide line behavior:
- `isVertical = true` → vertical dashed line (same-row insertion)
- `isVertical = false` → horizontal dashed line (between-row insertion)

## Drop Rule Extraction

Extract drop logic into pure functions (`dropRules.ts`) separate from store calls (`dropActions.ts`):

```ts
// dropRules.ts — pure analysis, no side effects
type DropAction =
  | { kind: 'addField'; fieldType; props?; insertAt; rowId? }
  | { kind: 'moveField'; sourceIndex; targetIndex }
  | { kind: 'moveFieldOut'; sourceIndex; targetIndex }
  | { kind: 'joinRow'; sourceIndex; targetIndex; rowId; ensureRowIds }

function resolveDropAction(ctx: DropContext): DropAction | null { ... }

// dropActions.ts — executes against store
function executeDropAction(action: DropAction, store: DropStore): void { ... }
```

Key rules:
1. **Library drop + isVertical** → `addField` with target row's `rowId` (join row)
2. **Library drop + !isVertical** → `addField` standalone (new row)
3. **Reorder + isVertical + different row** → `joinRow` (assign rowId)
4. **Reorder + isVertical + same row** → `moveField` (within-row reorder)
5. **Reorder + !isVertical + source in target row + past end** → shift `effectiveRow++` → `moveFieldOut` (extract from row)
6. **Reorder + !isVertical + between rows** → `moveField` (normal reorder)

## moveFieldOut: Handling Same-Index Edge Case

When moving the last item out of a row, `adjustedTo === sourceIndex` (index arithmetic). A regular `moveField(from, to)` with `from === to` is a no-op. Use a dedicated `moveFieldOut` store method that skips the same-index check and always clears `rowId`:

```ts
function moveFieldOut(fromIndex: number, toIndex: number) {
  const [item] = layout.splice(fromIndex, 1)
  item.rowId = undefined
  item.widthRatio = undefined
  layout.splice(Math.min(toIndex, layout.length), 0, item)
}
```

## Export HTML

```ts
function generatePrintHTML(layout, receiptWidth, data?) {
  const rows = groupIntoRows(layout.filter(i => i.visible !== false))
  return rows.map(row => {
    if (row.items.length === 1) return toInlineHTML(row.items[0], data)
    const cells = row.items.map(item =>
      `<div style="flex:${item.widthRatio || 1};min-width:0;">${toInlineHTML(item, data)}</div>`
    ).join('\n')
    return `<div style="display:flex;">\n${cells}\n</div>`
  }).join('\n')
}
```

## Backward Compatibility

- Old templates without `rowId`/`widthRatio` render as before (one item per row)
- `groupIntoRows` treats `rowId: undefined` as standalone rows
- No migration needed — fields without `rowId` work identically to the original flat layout
