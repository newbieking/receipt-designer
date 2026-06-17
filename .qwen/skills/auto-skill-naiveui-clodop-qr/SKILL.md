---
name: naiveui-clodop-qr
description: Integrate NaiveUI components (e.g., NQrCode) with CLODOP printing by extracting canvas→dataURL and storing on item props for print HTML generation
source: auto-skill
extracted_at: '2026-06-17T07:19:38.207Z'
---

## Pattern: NaiveUI Component → Canvas → dataURL → CLODOP Print

When a UI component renders via Canvas (like NaiveUI's `<n-qr-code>`), CLODOP cannot print it directly because CLODOP's `ADD_PRINT_HTM` only renders HTML/CSS, not Canvas elements.

### Solution: Canvas → dataURL Bridge

1. **Render** the NaiveUI component in the preview
2. **Extract** the canvas element via DOM query after render
3. **Convert** to dataURL via `canvas.toDataURL('image/png')`
4. **Store** on `item.props._qrDataUrl` (mutable props object)
5. **Print** HTML reads `props._qrDataUrl` and emits `<img src="data:...">`

### Key Implementation Details

**Timing**: NaiveUI renders canvas asynchronously. Use `nextTick` + `setTimeout` (100-200ms) to ensure canvas is ready before extracting.

**Storage**: Store dataURL on `item.props._qrDataUrl` (not `item._qrDataUrl`) because `toInlineHTML` receives `props` object, not the full item.

**Fallback**: If `_qrDataUrl` is not yet generated (e.g., print before preview renders), fall back to text placeholder in `qrcodeToHTML`.

**Import**: Use individual component import `import { NQrCode } from 'naive-ui'` — no global registration needed.

### Files Involved

- **Renderer** (`QRCodeFieldRenderer.vue`): imports `NQrCode`, extracts canvas, stores dataURL on `item.props._qrDataUrl`
- **Print HTML** (`fieldRegistry.ts`): `qrcodeToHTML` checks `props._qrDataUrl` first, uses `<img src="data:...">`, falls back to text placeholder
- **No changes** to `generatePrintHTML.ts` or `printTaskBuilder.ts` — the dataURL flows through the existing `toInlineHTML` pipeline

### Example: QRCodeFieldRenderer.vue

```vue
<script setup>
import { ref, watch, onMounted, nextTick } from 'vue'
import { NQrCode } from 'naive-ui'

const dataUrl = ref('')
const qrRef = ref(null)

async function generateQR() {
  await nextTick()
  const canvas = qrRef.value?.querySelector('canvas')
  if (canvas) {
    dataUrl.value = canvas.toDataURL('image/png')
    props.item.props._qrDataUrl = dataUrl.value
  }
}

watch(() => [props.item.props.contentKey, props.item.props.size],
  () => setTimeout(generateQR, 100), { immediate: true })
onMounted(() => setTimeout(generateQR, 200))
</script>
```

### Example: fieldRegistry.ts

```ts
function qrcodeToHTML(props, data) {
  const size = props.size || 40
  const dataUrl = props._qrDataUrl
  if (dataUrl) {
    return `<div style="text-align:center;"><img src="${escapeHTML(dataUrl)}" style="width:${size}px;height:${size}px;" /></div>`
  }
  // Fallback: text placeholder
  const content = resolveFieldValue(props.contentKey, data)
  return `<div style="...">${escapeHTML(content)}</div>`
}
```
