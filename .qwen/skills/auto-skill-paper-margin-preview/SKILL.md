---
name: paper-margin-preview
description: Dual-layer paper preview showing margin zones (gray) vs content area (white) so users see the full paper width and understand margins don't shrink the paper.
source: auto-skill
extracted_at: '2026-06-17T05:32:25.240Z'
---

## When to Use

When a print template designer needs to show margin effects in a preview panel, and:
- The actual print uses CLODOP `ADD_PRINT_HTM(Top, Left, Width, Height)` for margins
- The preview must visually match the print output
- Users need to understand that margins reduce the content area, not the paper width

## Problem

Using CSS `width: contentWidth; margin: mt mr mb ml` on a single container:
- Content area shrinks → looks like paper width changed
- Users think "paper is narrower" rather than "margins are applied"

Using CSS `width: paperWidth; padding: mt mr mb ml`:
- Correct visual, but inconsistent with CLODOP which uses Top/Left positioning
- HTML padding stacks with printer driver offset → double margin in print

## Solution: Dual-Layer Container

```
Outer .paper:   width = paperWidth, background = light gray (margin zone)
Inner .content: margin = mt mr mb ml, background = white (content area)
```

```
┌─ 灰色 ─┬──── 白色内容区 ────┬─ 灰色 ─┐
│   ml   │                    │   mr   │
│        │    字段渲染区域     │        │
└────────┴────────────────────┴────────┘
```

## Implementation

### Computed Styles

```ts
const paperStyle = computed(() => {
  const ps = printSettings.value
  const displayWidth = isLandscape ? ps.paperHeight : ps.paperWidth
  return { width: `${displayWidth}mm` }
})

const contentStyle = computed(() => {
  const ps = printSettings.value
  return {
    margin: `${ps.marginTop}mm ${ps.marginRight}mm ${ps.marginBottom}mm ${ps.marginLeft}mm`,
  }
})
```

### Template Structure

```html
<div class="receipt-preview" :style="paperStyle">
  <!-- Outer = paper, gray background = margin zone -->
  <div class="receipt-content" :style="contentStyle">
    <!-- Inner = content area, white background -->
    ...fields...
  </div>
</div>
```

### CSS

```css
.receipt-preview {
  background: #f0f0f0;    /* margin zone color */
  border: 1px solid #ddd;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.receipt-content {
  background: #fff;       /* content area */
  min-height: 300px;
}
```

### CLODOP Print Sync

```ts
// printTaskBuilder.ts — margins via ADD_PRINT_HTM parameters
const contentW = paperWidth - ml - mr
const contentH = paperType === 'receipt' ? 0 : paperHeight - mt - mb
const html = generatePrintHTML(layout, contentW)  // no padding in HTML
LODOP.ADD_PRINT_HTM(mt + 'mm', ml + 'mm', contentW + 'mm', contentH + 'mm', html)
```

### generatePrintHTML — no padding

```ts
export function generatePrintHTML(layout: LayoutItem[], contentWidth: number, data?: FieldValueData): string {
  // Content width only, no padding — margins handled by ADD_PRINT_HTM positioning
  return `<div style="width:${contentWidth}mm;box-sizing:border-box;">\n${rowsHTML}\n</div>`
}
```

## Key Rules

1. **Outer = paper width**, **Inner = content width with margin**
2. CSS `margin` (not `padding`) on inner container — matches CLODOP Top/Left semantics
3. `generatePrintHTML` receives `contentWidth` (paper - margins), not `paperWidth`
4. Drag events bind on outer (full paper), click-to-deselect binds on inner (content area)
5. Gray background on outer makes margin zones visible without extra elements
