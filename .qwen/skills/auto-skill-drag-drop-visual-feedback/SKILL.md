---
name: drag-drop-visual-feedback
description: Implement drag-and-drop in a canvas editor with staged item pattern, Snap Placeholder, merge indicator, and dead zone hysteresis — no guide lines, no flat index adjustments.
source: auto-skill
extracted_at: '2026-06-17T03:42:35.469Z'
---

## When to Use

When a visual editor has drag-and-drop (library → canvas, or reorder within canvas) and needs:
- Clear indication of **where** the element will be inserted
- **No visual jumping** during row reordering
- Clean separation between **row-level reorder** and **column-level merge**
- Simple index calculations without source-removal adjustments

## Architecture Overview

```
dragstart → store.removeToStaging(id)     // remove from layout, store in staging
          → layout updates immediately     // other fields fill the space

dragover  → handleDragOver computes insertRow/insertCol
          → layout has no dragged element, no index interference

drop      → store.applyStaged(row, col, joinRow)   // insert at target position
cancel    → store.restoreStaged()                   // restore to original position
```

Key insight: **remove the dragged element during drag** so the layout is always in its final state. No source-removal adjustments needed.

## Visual Feedback Types

| Operation | Visual Feedback | Component |
|-----------|----------------|-----------|
| Between-row move | Snap Placeholder (sized dashed block) | PreviewPanel `.snap-placeholder` |
| Within-row merge | Merge Indicator (vertical line at column position) | PreviewPanel `.merge-indicator` |

**No guide lines** — the old guide line system has been fully replaced by placeholders and indicators.

## Step 1 — Staged Item Pattern in Store

**Critical**: staged item must have its rowId cleared to prevent accidental merging with the original row. Save original values for restore.

```ts
const stagedItem = ref<{
  item: LayoutItem
  index: number
  originalRowId: string | undefined
  originalWidthRatio: number | undefined
} | null>(null)

function removeToStaging(itemId: string) {
  const layout = activeTemplate.value.layout
  const idx = layout.findIndex(i => i.id === itemId)
  const [item] = layout.splice(idx, 1)
  stagedItem.value = {
    item, index: idx,
    originalRowId: item.rowId,
    originalWidthRatio: item.widthRatio,
  }
  // CRITICAL: clear row association to prevent merging with old row
  item.rowId = undefined
  item.widthRatio = undefined
}

function restoreStaged() {
  if (!stagedItem.value) return
  const { item, index, originalRowId, originalWidthRatio } = stagedItem.value
  // Restore original row association on cancel
  item.rowId = originalRowId
  item.widthRatio = originalWidthRatio
  layout.splice(Math.min(index, layout.length), 0, item)
  stagedItem.value = null
}

function applyStaged(targetRow: number, targetCol: number, joinRow: boolean) {
  const item = stagedItem.value.item
  stagedItem.value = null
  insertAtPosition(item, targetRow, targetCol, joinRow)
}

function insertAtPosition(item, targetRow, targetCol, joinRowFlag) {
  const rows = groupIntoRows(layout)
  const row = rows[targetRow]
  if (joinRowFlag && row) {
    item.rowId = row.rowId || crypto.randomUUID()
    if (!item.widthRatio) item.widthRatio = 1
  }
  const flatIdx = row
    ? getFlatIndex(layout, targetRow, Math.min(targetCol, row.items.length))
    : layout.length
  layout.splice(flatIdx, 0, item)
}
```

Benefits:
- Layout is always in final state during drag (no source-removal adjustments)
- `insertAtPosition` is the single insertion function for all cases
- `moveTo`, `moveFieldOut`, `moveRow`, `joinRow`, `moveField` are all eliminated

## Step 2 — Drag Composable with Dead Zone

```ts
const DEAD_ZONE = 5       // px — hysteresis around row midpoints
const lastTargetRow = ref(0)

function handleDragOver(containerRect, mouseX, mouseY, rowElements, fieldElementsPerRow) {
  // Dead zone: threshold shifts based on current target
  let targetRow = lastTargetRow.value
  for (let r = 0; r < rowElements.length; r++) {
    const rowMiddle = rowRect.top + rowRect.height / 2 - containerRect.top
    const threshold = r === lastTargetRow.value
      ? rowMiddle + DEAD_ZONE   // harder to leave current row
      : rowMiddle - DEAD_ZONE   // harder to enter other row
    if (relativeY < threshold) { targetRow = r; break }
    targetRow = r + 1
  }

  // isVertical: true when mouse is within a row's field area (Y + X check)
  // No same-row detection — source is removed from layout, so sourceFlatIndex is stale
  if (withinRowVertically) {
    for (let c = 0; c < fieldsInRow.length; c++) {
      if (mouseX < fieldMiddle) { targetCol = c; isVertical = true; break }
    }
    if (!isVertical) isVertical = true  // past last field = still within row
  }

  lastTargetRow.value = targetRow
}
```

Key rules:
- **No same-row detection** — the source is removed from layout during drag, so `sourceFlatIndex` is stale and any row-based detection would point to the wrong row
- `isVertical` is purely positional: mouse within a row's field area → true
- Dead zone prevents flickering at row midpoints

## Step 3 — PreviewPanel Integration

```ts
let dropHandled = false

// CRITICAL: use requestAnimationFrame to delay removal
// Browser needs the drag source element in DOM to capture the drag ghost
function onFieldDragStart(itemId: string, flatIndex: number, event: DragEvent) {
  startReorderDrag(itemId, flatIndex, event)
  dropHandled = false
  requestAnimationFrame(() => {
    store.removeToStaging(itemId)
  })
}

// Drag end: only restore if drop didn't already handle it
function onFieldDragEnd() {
  dragCounter = 0
  if (!dropHandled) {
    store.restoreStaged()
  }
  dropHandled = false
  cancelDrag()
}

// Drop: mark as handled, apply staged item
function onDrop(event: DragEvent) {
  dropHandled = true
  const result = endDrag()
  if (result.isFromLibrary) {
    // Library drop: use dropRules + executeDropAction
    const action = resolveDropAction(ctx)
    executeDropAction(action, { insertAtPosition: store.insertAtPosition })
    return
  }
  // Reorder: source already staged, apply directly
  store.applyStaged(result.insertRow, result.insertCol, !!result.isVertical)
}
```

**Critical timing details:**
- `requestAnimationFrame` delays removal by one frame so browser captures drag ghost before DOM update
- `dropHandled` flag prevents `dragend` from double-restoring after a successful drop
- `dragend` fires for both drop and cancel — the flag distinguishes them

## Step 4 — Snap Placeholder (Between-Row)

```ts
const showRowPlaceholder = computed(() =>
  isDragging.value && !dragIsVertical.value && dragInsertRow.value !== null,
)
```

```vue
<template v-for="(row, rowIdx) in rows">
  <div v-if="showRowPlaceholder && placeholderRowIndex === rowIdx"
       class="snap-placeholder" />
  <div class="layout-row">...</div>
</template>
```

```css
.snap-placeholder {
  height: 24px;
  margin: 4px 0;
  background: rgba(33, 150, 243, 0.12);
  border: 2px dashed rgba(33, 150, 243, 0.4);
  border-radius: 6px;
  animation: placeholder-in 0.15s ease;
}
@keyframes placeholder-in {
  from { opacity: 0; transform: scaleY(0.6); }
  to { opacity: 1; transform: scaleY(1); }
}
```

## Step 5 — Merge Indicator (Within-Row)

```ts
const showMergeIndicator = computed(() =>
  isDragging.value && dragIsVertical.value && dragInsertRow.value !== null,
)

function getMergeIndicatorLeft(row, col) {
  const total = row.items.length || 1
  return (Math.min(col, total) / total * 100) + '%'
}
```

```vue
<div class="layout-row" :style="{ position: 'relative' }">
  <div v-if="showMergeIndicator && dragInsertRow === rowIdx"
       class="merge-indicator"
       :style="{ left: getMergeIndicatorLeft(row, dragInsertCol) }" />
  <!-- field items -->
</div>
```

```css
.merge-indicator {
  position: absolute;
  top: 0; bottom: 0;
  width: 2px;
  background: #2196f3;
  box-shadow: 0 0 4px rgba(33, 150, 243, 0.4);
  z-index: 5;
  pointer-events: none;
  animation: indicator-in 0.15s ease;
}
```

## Anti-Patterns

- ❌ Using flat index for source tracking — use item `id` instead
- ❌ Keeping the dragged element in the layout during drag — causes index interference and visual overlap
- ❌ Same-row detection after element removal — `sourceFlatIndex` is stale, detection points to wrong row
- ❌ No dead zone at row midpoints — causes flickering during row reordering
- ❌ Showing a block placeholder for within-row merge — causes layout jumping during row reorder
- ❌ Guide lines for between-row positioning — Snap Placeholder is more informative
- ❌ Source-removal index adjustments (`sourceIndex < insertAt ? insertAt--`) — eliminate by staging
- ❌ Staged item retaining old rowId — **causes irreversible merging with original row**; always clear rowId on staging and restore on cancel
- ❌ Synchronous removal during dragstart — use `requestAnimationFrame` to let browser capture drag ghost first
- ❌ No `dropHandled` flag — `dragend` fires for both drop and cancel; without the flag, successful drop causes double-restore

## Simplified Action System

| Before (5 actions) | After (1 action) |
|---|---|
| `addField` | `insertAt` (library drop) |
| `moveField` | ~~removed~~ (staged item + `insertAtPosition`) |
| `moveFieldOut` | ~~removed~~ (staged item + `insertAtPosition`) |
| `moveRow` | ~~removed~~ (staged item + `insertAtPosition`) |
| `joinRow` | ~~removed~~ (`insertAtPosition` with `joinRow=true`) |
