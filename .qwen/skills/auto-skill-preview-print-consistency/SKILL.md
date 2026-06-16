---
name: preview-print-consistency
description: Fix preview-print layout inconsistencies — ensure Vue renderer CSS and toInlineHTML inline styles produce identical visual output
source: auto-skill
extracted_at: '2026-06-16T09:30:00.000Z'
---

# Preview-Print Layout Consistency

## Problem Pattern

Field components have two rendering paths:
1. **Preview**: Vue component with scoped CSS (e.g., `text-align: center`)
2. **Print export**: `toInlineHTML()` in `fieldRegistry.ts` generating inline-styled HTML

When the Vue renderer uses CSS classes for layout (centering, flex, etc.) but the exported HTML uses bare elements without matching inline styles, the print output diverges from the preview.

## Detection

When user reports "preview shows X but print shows Y" for a field component:

1. Read the Vue renderer (`src/components/fields/XxxFieldRenderer.vue`) — note layout CSS on the container
2. Read the `toInlineHTML` function in `src/utils/fieldRegistry.ts` — check if matching inline styles exist
3. Compare: if the Vue component uses `text-align: center`, `display: flex`, `margin: 0 auto`, etc., the exported HTML must have equivalent inline styles

## Fix Pattern

Wrap the exported element in a container div with matching inline styles:

```typescript
// Before (broken)
function imageToHTML(props): string {
  return `<img src="${src}" style="width:${w}px;height:${h}px;" />`
}

// After (fixed)
function imageToHTML(props): string {
  return `<div style="text-align:center;"><img src="${src}" style="width:${w}px;height:${h}px;" /></div>`
}
```

## Common Mismatches

| Vue CSS | Required Inline Equivalent |
|---------|---------------------------|
| `text-align: center` on parent | `<div style="text-align:center;">` wrapper |
| `margin: 0 auto` on element | `<div style="text-align:center;">` wrapper + `display:inline-block` on child |
| `display: flex; justify-content: center` | `<div style="text-align:center;">` wrapper + `display:inline-flex` on child |

## Files to Check

- `src/components/fields/*.vue` — preview renderers
- `src/utils/fieldRegistry.ts` — `toInlineHTML` implementations (`textToHTML`, `kvToHTML`, `imageToHTML`, `qrcodeToHTML`, `tableToHTML`, etc.)

## Verification

After fix, compare the generated HTML from `generatePrintHTML()` with the Vue preview DOM. The visual result should match.
