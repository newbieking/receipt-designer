---
name: fix-ineffective-settings
description: Diagnose and fix UI configuration parameters that don't produce visible effects in preview or output — traces data flow from config panel through store to preview/export, fixes hardcoded values, API call ordering, and drag data transfer overwrites.
source: auto-skill
extracted_at: '2026-06-15T14:50:00.000Z'
---

# Fix Ineffective Settings

When a user reports that configuration parameters (paper size, orientation, copies, etc.) don't
produce visible effects after modification, follow this systematic diagnostic and fix procedure.

## Symptom

User changes settings in a configuration panel (e.g., paper size, print direction, copies) but
the preview area or exported output doesn't reflect those changes.

## Root Cause Categories

There are typically three categories of root cause:

1. **Preview doesn't read config** — the preview/template rendering ignores the config values
2. **Hardcoded overrides** — CSS or layout logic uses fixed dimensions instead of config-driven ones
3. **External API call ordering** — settings are applied in the wrong order (e.g., before content is added)

## Diagnostic Procedure

### Step 1: Trace the data flow end-to-end

Map the complete path from config UI to visual output:

```
Config UI (form inputs)
  → emit/update event
  → Store action (e.g., updatePrintSettings)
  → Store state (reactive ref)
  → Preview component (consumes store)
  → Output (rendered preview or generated HTML)
```

At each link in the chain, verify:
- The value is actually passed through (not ignored)
- The value is used reactively (not read once and cached)
- No hardcoded default overrides the dynamic value

### Step 2: Check for hardcoded CSS/layout values

Look in the preview component and its ancestors for:
- Fixed `width`, `max-width`, `height` in pixels or percentages that should be dynamic
- Container constraints that clip or ignore the intended size
- CSS that doesn't use CSS custom properties or inline styles tied to config

**Common pattern**: The preview wrapper has `max-width: 320px` hardcoded, so changing
`paperWidth` from 80mm to 210mm has no visual effect. Fix: replace with dynamic inline style
`style="width: ${configValue}mm"` and remove fixed constraints from parent containers.

### Step 3: Check orientation / aspect ratio handling

If orientation (portrait/landscape) doesn't take effect:
- Verify the preview component has a `computed` property that swaps width/height based on orientation
- Landscape typically means `displayWidth = paperHeight, displayHeight = paperWidth`
- The preview CSS should not have fixed aspect ratios that prevent the swap

### Step 4: Verify external API call ordering

For print/export APIs (e.g., CLODOP), verify the call sequence matches the API documentation.

**Correct CLODOP call sequence (per official samples at c-lodop.com):**

```
PRINT_INIT → SET_PRINTER_INDEX → SET_PRINT_PAGESIZE → ADD_PRINT_HTM → SET_PRINT_COPIES → PREVIEW/PRINT
```

**Critical: `SET_PRINT_PAGESIZE` MUST be called BEFORE `ADD_PRINT_HTM`.**

**CLODOP `SET_PRINT_PAGESIZE` parameter format:**

Parameters use **numeric 0.1mm units** (e.g., `800` = 80mm), NOT string format.

```ts
// Standard paper (A4): width=0, height=0, name resolves system size
LODOP.SET_PRINT_PAGESIZE(1, 0, 0, "A4")

// Receipt: orient=3, width in 0.1mm, height=0 (auto)
LODOP.SET_PRINT_PAGESIZE(3, 800, 0, "")

// Custom fixed size: use CreateCustomPage
LODOP.SET_PRINT_PAGESIZE(1, 2410, 930, "CreateCustomPage")
```

**Key rules from CLODOP documentation:**
- `PageWidth` or `PageHeight` = 0 → parameter is invalid/ignored
- `strPageName` only takes effect when BOTH width AND height are 0
- `orient=1`: portrait fixed paper; `orient=3`: portrait, width fixed, height auto
- XPS-based printers (Microsoft Print to PDF, WPS PDF) ignore custom dimensions → use standard paper names

**Common mistakes:**
1. `SET_PRINT_PAGESIZE` after `ADD_PRINT_HTM` → paper size ignored
2. `SET_PRINTER_INDEX` after `SET_PRINT_PAGESIZE` → printer switch resets paper to A4
3. Custom dimensions for standard paper (should use `width=0, height=0, name`)
4. Receipt uses `orient=0` instead of `orient=3` → paper not continuous
5. Receipt uses fixed height instead of `height=0` → content truncated

### Step 5: Verify tests reflect the fix

When API call ordering changes:
- Update test assertions that check call sequence
- Ensure mock LODOP objects capture call order (e.g., via an array of call strings)
- Verify the test asserts the correct new order

## Fix Patterns

### Pattern A: Dynamic preview dimensions

**Before (broken):**
```vue
<!-- Hardcoded width -->
<template>
  <div class="receipt-preview">...</div>
</template>
<style scoped>
.receipt-preview { max-width: 320px; }
</style>
```

**After (fixed):**
```vue
<template>
  <div class="receipt-preview" :style="previewStyle">...</div>
</template>
<script setup>
const previewStyle = computed(() => {
  const isLandscape = printSettings.orientation === 1
  const displayWidth = isLandscape ? printSettings.paperHeight : printSettings.paperWidth
  return { width: `${displayWidth}mm` }
})
</script>
<style scoped>
.receipt-preview { max-width: 100%; }
</style>
```

Also remove fixed `max-width` from parent container (e.g., `.center-content`).

### Pattern B: Correct CLODOP API call ordering and format

**Before (broken — multiple issues):**
```ts
LODOP.PRINT_INIT('task')
LODOP.SET_PRINT_PAGESIZE(0, 800, 2000, '')      // numeric 0.1mm, wrong format
LODOP.SET_PRINTER_INDEX(printerName)              // after SET_PRINT_PAGESIZE → resets paper
LODOP.ADD_PRINT_HTM('5mm', '5mm', '70mm', 'BottomMargin:10mm', html)
LODOP.SET_PRINT_COPIES(2)                         // after ADD_PRINT_HTM — OK but other issues
```

**After (fixed — receipt):**
```ts
LODOP.PRINT_INIT('task')
LODOP.SET_PRINTER_INDEX(printerName)              // printer first
LODOP.ADD_PRINT_HTM('5mm', '5mm', '70mm', '100%', html)  // content, height='100%'
LODOP.SET_PRINT_PAGESIZE(3, '80mm', 45, '')      // orient=3, string with units, height=45
LODOP.SET_PRINT_COPIES(2)                         // copies last before PREVIEW
```

**After (fixed — standard A4):**
```ts
LODOP.PRINT_INIT('task')
LODOP.SET_PRINTER_INDEX(printerName)
LODOP.ADD_PRINT_HTM('5mm', '5mm', '200mm', '287mm', html)
LODOP.SET_PRINT_PAGESIZE(0, '210mm', '297mm', 'A4')  // standard paper name
LODOP.SET_PRINT_COPIES(2)
```

### Pattern C: Store → Preview reactivity

Ensure the preview component reads config from the Pinia store reactively:
```ts
const printSettings = computed(() => store.activeTemplate?.printSettings)
```
Not from a one-time snapshot or prop that doesn't update.

### Pattern D: Paper type categorization (auto-height vs fixed-height)

When paper settings include different paper categories (e.g., receipt vs A4):

1. Add a `paperType` discriminator (e.g., `'receipt' | 'A4' | 'A5' | 'third'`)
2. Receipt-type papers: only show width input; height is auto (content-determined)
3. Standard papers (A4/A5/etc.): show both width and height with fixed dimensions
4. Group preset options by type using `<optgroup>` in the selector
5. Hide the height input conditionally: `v-if="!isReceiptType(paperType)"`
6. Show a hint: "高度由模板内容自动决定" for auto-height types

```vue
<select @change="onPresetChange">
  <optgroup label="小票（仅宽度）">
    <option v-for="p in receiptPresets" ...>{{ p.label }}</option>
  </optgroup>
  <optgroup label="标准纸张（宽 × 高）">
    <option v-for="p in standardPresets" ...>{{ p.label }}</option>
  </optgroup>
</select>
<label v-if="!isReceiptType(settings.paperType)">
  高度 (mm): <input ... />
</label>
<p v-if="isReceiptType(settings.paperType)">高度由模板内容自动决定</p>
```

## Checklist

- [ ] Config UI emits correctly (verify event handler receives updated values)
- [ ] Store action persists the change (verify store state updates)
- [ ] Preview component reads store reactively (computed, not one-time read)
- [ ] No hardcoded CSS dimensions override dynamic config
- [ ] Parent containers don't clip dynamic dimensions (check `max-width`, `overflow`)
- [ ] Orientation swap is implemented (landscape swaps width/height)
- [ ] Paper type categorization: auto-height types hide height input
- [ ] External API calls are in documented order
- [ ] Tests updated to reflect new call ordering
- [ ] All existing tests still pass
