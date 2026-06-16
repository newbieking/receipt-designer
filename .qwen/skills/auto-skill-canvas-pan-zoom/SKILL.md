---
name: canvas-pan-zoom
description: Implement design editor canvas with pan (drag background) and zoom (Ctrl+scroll) using CSS zoom for crisp rendering — isolating viewport transform from print output
source: auto-skill
extracted_at: '2026-06-16T13:50:00.000Z'
---

# Canvas Pan/Zoom — Design Editor Viewport

## Problem

Design editors (receipt designer, diagram tools, etc.) need canvas panning and zooming that:
1. Doesn't affect print/export output
2. Renders crisply at all zoom levels
3. Doesn't break drag-drop guide line positioning

## Architecture

```
.panel-container (overflow: hidden, captures mouse events)
  └── .canvas-viewport (zoom + transform: translate)
       └── .content (actual design content, e.g. receipt preview)
```

## Key Decisions

### Use CSS `zoom` instead of `transform: scale()`

| | `transform: scale()` | CSS `zoom` |
|---|---|---|
| Rendering | Bitmap scaling → blurry | Vector scaling → crisp |
| Print impact | None | None |
| Layout | No effect (overlay) | Affects layout (element resizes) |
| Browser support | All | All modern (2024+) |

`transform: scale()` rasterizes at 1x then scales the bitmap → blurry. CSS `zoom` tells the browser to render at the target resolution → always crisp.

### Pan state in screen-space pixels

```typescript
const panX = ref(0)  // screen-space px offset
const panY = ref(0)
const zoom = ref(1)  // 0.25 to 3
```

Viewport style:
```typescript
const viewportStyle = computed(() => ({
  zoom: zoom.value,
  transform: `translate(${panX.value / zoom.value}px, ${panY.value / zoom.value}px)`,
}))
```

The `/zoom` on translate is needed because CSS `zoom` scales the element's coordinate system. A `translate(100px, 0)` on a `zoom: 2` element moves 200px on screen. Dividing by zoom normalizes to screen-space.

### Zoom toward mouse position

```typescript
function onWheel(event: WheelEvent) {
  if (!event.ctrlKey) return
  event.preventDefault()
  
  const oldZoom = zoom.value
  const delta = event.deltaY > 0 ? 0.9 : 1.1
  const newZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, oldZoom * delta))

  // Scale pan proportionally to keep point under mouse fixed
  panX.value = panX.value * (newZoom / oldZoom)
  panY.value = panY.value * (newZoom / oldZoom)
  zoom.value = newZoom
}
```

The formula `panX * (newZoom / oldZoom)` keeps the point under the mouse fixed because CSS `zoom` scales both the content AND the translate uniformly.

### Pan via drag on empty area

```typescript
function onMouseDown(event: MouseEvent) {
  if (event.button !== 0) return
  // Only pan on empty area, not on interactive elements
  if (event.target.closest('.field-wrapper')) return
  
  isPanning = true
  panStartX = event.clientX
  panStartY = event.clientY
  panStartPanX = panX.value
  panStartPanY = panY.value
  event.preventDefault()
}

function onMouseMove(event: MouseEvent) {
  if (!isPanning) return
  panX.value = panStartPanX + (event.clientX - panStartX)
  panY.value = panStartPanY + (event.clientY - panStartY)
}
```

### Guide line coordinate correction

When drag-drop guide lines are rendered INSIDE the zoomed container, their coordinates (from `getBoundingClientRect()`) are in screen-space but `position: absolute` uses container-local space. Fix by dividing by zoom:

```html
<!-- In DragOverlay component -->
<div :style="{ top: (guideLineTop / zoom) + 'px' }" />
```

Pass `zoom` as a prop from the parent that owns the zoom state.

### Print isolation

The viewport transform is purely CSS/DOM. Print/export reads from the DATA store, not the DOM. So `generatePrintHTML(layout, printSettings)` produces the same HTML regardless of pan/zoom state.

## Anti-patterns

1. **Don't use `transform: scale()`** — causes blurry rendering, requires `will-change: transform` hacks, forces DOM reflow to clear blur
2. **Don't apply zoom to print/export** — zoom is viewport-only; export reads from data
3. **Don't forget `/zoom` on translate** — without it, pan speed changes with zoom level
4. **Don't use `transformOrigin: 'center'`** — use `'0 0'` or handle origin math explicitly

## Files Pattern

| File | Responsibility |
|------|---------------|
| `PreviewPanel.vue` | Zoom state, viewport style, pan/wheel handlers |
| `DragOverlay.vue` | Guide line rendering with zoom correction |
| `DesignerLayout.vue` | `.panel-center { overflow: hidden }` |
