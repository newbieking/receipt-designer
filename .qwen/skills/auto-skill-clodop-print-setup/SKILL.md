---
name: clodop-print-setup
description: Correct CLODOP SET_PRINT_PAGESIZE API usage pattern — standard paper vs receipt, orientation codes, parameter units, call order, CreateCustomPage, data flow sync
source: auto-skill
extracted_at: '2026-06-16T12:06:00.000Z'
---

# CLODOP Print Setup — Correct API Usage

## Problem

CLODOP `SET_PRINT_PAGESIZE` silently falls back to A4 when called incorrectly. Common mistakes: wrong parameter units, wrong call order, passing custom dimensions for standard paper sizes.

## API Signature

```
LODOP.SET_PRINT_PAGESIZE(intOrient, PageWidth, PageHeight, strPageName)
```

## Parameter Rules (from official docs)

### intOrient — orientation + paper type

| Value | Meaning |
|-------|---------|
| `1` | Portrait, fixed paper (standard paper default) |
| `2` | Landscape, fixed paper |
| `3` | Portrait, width fixed, height auto by content (receipt/continuous paper) |
| `0` | User selects or printer default |

### PageWidth / PageHeight

- **Unit**: `0.1mm` when numeric (e.g., `800` = 80mm)
- Can also be string with unit: `"80mm"`, `"10cm"`, `"3in"`
- **`0` means this parameter is invalid** — system ignores it
- When BOTH width and height are 0, `strPageName` takes effect

### strPageName — paper name

- Standard names: `"A4"`, `"A5"`, `"A3"`, `"Letter"`, etc.
- Only effective when width AND height are both 0 (invalid)
- `"CreateCustomPage"` creates a custom paper in Windows system (name: `LodopCustomPage`)
- `""` (empty) for custom dimensions

## Priority (from docs)

1. Print maintenance settings (highest)
2. `SET_PRINT_PAGESIZE`
3. Last preview selection
4. Printer default (lowest)

## Correct Call Patterns

### Standard paper (A4, A5, Letter)

```javascript
// DO: width=0, height=0, name resolves system size
LODOP.SET_PRINT_PAGESIZE(1, 0, 0, "A4")    // A4 portrait
LODOP.SET_PRINT_PAGESIZE(2, 0, 0, "A4")    // A4 landscape
LODOP.SET_PRINT_PAGESIZE(1, 0, 0, "A5")    // A5 portrait

// DON'T: custom dimensions bypass name resolution
LODOP.SET_PRINT_PAGESIZE(1, 2100, 2970, "A4")  // WRONG for standard paper
```

### Receipt / continuous paper

```javascript
// Width fixed (0.1mm), height auto (0), orient=3
LODOP.SET_PRINT_PAGESIZE(3, 800, 0, "")     // 80mm receipt
LODOP.SET_PRINT_PAGESIZE(3, 580, 0, "")     // 58mm receipt
```

### Custom fixed-size paper (RECOMMENDED: CreateCustomPage)

```javascript
// Register in Windows system, then use
LODOP.SET_PRINT_PAGESIZE(1, 2410, 930, "CreateCustomPage")  // 三等分
LODOP.SET_PRINT_PAGESIZE(1, 2100, 2970, "CreateCustomPage") // A4
LODOP.SET_PRINT_PAGESIZE(1, 1480, 2100, "CreateCustomPage") // A5

// Receipt: orient=3, height=0 (auto), CreateCustomPage
LODOP.SET_PRINT_PAGESIZE(3, 800, 0, "CreateCustomPage")  // 80mm receipt
LODOP.SET_PRINT_PAGESIZE(3, 580, 0, "CreateCustomPage")  // 58mm receipt
```

**Use `CreateCustomPage` for ALL fixed presets** (both receipt and standard).
This registers a `LodopCustomPage` paper in Windows that the printer driver can reference.
For receipt, use `orient=3, height=0` to enable continuous/auto-height printing.

### System paper names (printer-specific)

```javascript
// Get all paper names for a printer
const paperList = LODOP.GET_PAGESIZES_LIST(printerName, "\n")
const paperArr = paperList.split("\n") // ["A4", "A5", "Letter", ...]

// Use a system paper name (width=0, height=0, name resolves)
LODOP.SET_PRINT_PAGESIZE(1, 0, 0, "A4")
```

System paper names bypass `CreateCustomPage` — the OS resolves dimensions from the name.

## Call Order (MUST follow)

```
PRINT_INIT → SET_PRINTER_INDEX → SET_PRINT_PAGESIZE → ADD_PRINT_HTM → SET_PRINT_COPIES → PREVIEW/PRINT
```

- `SET_PRINT_PAGESIZE` BEFORE `ADD_PRINT_HTM` (per official samples)
- `SET_PRINTER_INDEX` BEFORE `SET_PRINT_PAGESIZE` (changing printer resets paper settings)

## ADD_PRINT_HTM — Margins as HTML Padding

Using CLODOP's Top/Left positioning for margins causes content truncation.
**Handle margins inside the HTML as CSS padding instead.**

```javascript
// HTML: padding = margins, box-sizing = border-box
const html = `<div style="width:${paperWidth}mm;padding:${mt}mm ${mr}mm ${mb}mm ${ml}mm;box-sizing:border-box;">
  ...content...
</div>`

// CLODOP: full paper size, position at origin
LODOP.ADD_PRINT_HTM(0, 0, paperWidth + 'mm', paperHeight + 'mm', html)
// Receipt: height = '100%' for continuous paper
LODOP.ADD_PRINT_HTM(0, 0, paperWidth + 'mm', '100%', html)
```

**Key rules:**
- `generatePrintHTML` accepts `PrintSettings` (not just width), extracts margins for padding
- `ADD_PRINT_HTM` always starts at `(0, 0)` with full paper dimensions
- Preview panel applies the same padding for visual consistency
- `box-sizing: border-box` ensures padding doesn't expand beyond paper width

## XPS / Virtual Printer Limitation

XPS-based printers (Microsoft Print to PDF, WPS PDF, XPS) do NOT support custom paper sizes. They ignore custom dimensions and force A4. For these printers, standard paper names ("A4", "A5") are the only way to control paper size.

## Debugging Checklist

1. Check `intOrient`: `3` for receipt, `1` for standard portrait
2. Check width/height: `0` for standard paper (use name), numeric for custom
3. Check call order: `SET_PRINT_PAGESIZE` before `ADD_PRINT_HTM`
4. Check printer: `SET_PRINTER_INDEX` before `SET_PRINT_PAGESIZE`
5. Check `strPageName`: `""` for custom, `"A4"` for standard
6. Check height logic: use `paperType === 'receipt'` NOT `!lodopName` (all presets may use CreateCustomPage)

## Data Model: PrintSettings Fields

```typescript
interface PrintSettings {
  printerName: string
  paperType: 'receipt' | 'standard'  // determines CLODOP orient
  lodopName: string      // 'CreateCustomPage' for fixed presets, system name for OS paper
  paperWidth: number     // mm, 0 when using system paper name
  paperHeight: number    // mm, 0 for receipt (auto height)
  orientation: 1 | 2     // 1=portrait, 2=landscape (standard only; receipt always uses orient=3)
  offsetTop: number      // mm, CLODOP Top parameter (content offset from printable area top)
  offsetLeft: number     // mm, CLODOP Left parameter (content offset from printable area left)
  copies: number
  remotePreview: boolean
}
```

**Note**: No marginBottom/marginRight — only top/left offsets are controllable via CLODOP. Content width is derived from paperWidth - PRINTABLE_MARGIN (4mm).

## Paper Settings Architecture (Two Layers)

### Layer 1: Fixed Presets (CreateCustomPage)

Hardcoded, environment-independent. ALL fixed presets use `CreateCustomPage`:

```javascript
// Receipt: orient=3, height=0 (auto)
SET_PRINT_PAGESIZE(3, w*10, 0, 'CreateCustomPage')

// Standard: orient=1, width+height in 0.1mm
SET_PRINT_PAGESIZE(1, w*10, h*10, 'CreateCustomPage')
```

### Layer 2: System Paper Names (GET_PAGESIZES_LIST)

User-environment-specific. Query printer's supported papers:

```javascript
const paperList = LODOP.GET_PAGESIZES_LIST(printerName, "\n")
const paperArr = paperList.split("\n").filter(s => s.trim())
// Use selected name: width=0, height=0, name resolves
SET_PRINT_PAGESIZE(orient, 0, 0, selectedName)
```

## Critical Data Flow Pitfalls

### Pitfall 1: Reactive state must use `computed()`

```javascript
// WRONG: frozen after first render
const selectedPreset = currentPresetLabel()
const isReceipt = selectedPresetObj?.paperType === 'receipt'

// CORRECT: reactive to prop changes
const selectedPreset = computed(() => currentPresetLabel())
const isReceipt = computed(() => selectedPresetObj.value?.paperType === 'receipt')
```

### Pitfall 2: Receipt height check must use `paperType`

```javascript
// WRONG: all presets use CreateCustomPage, so !lodopName is always false
if (!lodopName) { ADD_PRINT_HTM(..., '100%', ...) }

// CORRECT: use paperType to distinguish
if (ps.paperType === 'receipt') { ADD_PRINT_HTM(..., '100%', ...) }
```

### Pitfall 3: Orientation type must match UI options

```typescript
// WRONG: type 0|1 but UI options are 1|2
orientation: 0 | 1

// CORRECT: type 1|2, default 1 (portrait)
orientation: 1 | 2
```

### Pitfall 4: PreviewPanel landscape detection

```javascript
// WRONG: orientation===1 is portrait, not landscape
const isLandscape = ps.orientation === 1

// CORRECT
const isLandscape = ps.orientation === 2
```

### Pitfall 5: Migration of old lodopName values

Old templates may have `lodopName='A4'` or `'A5'` from migration. These won't match any preset (all presets use `'CreateCustomPage'`). Migrate all standard paper names to `'CreateCustomPage'`:

```javascript
if (ps.lodopName && ps.lodopName !== 'CreateCustomPage' && ps.lodopName !== '') {
  ps.lodopName = 'CreateCustomPage'
}
```

### Pitfall 6: HTML content width must match CLODOP print area width

`generatePrintHTML` and `printTaskBuilder` must use the SAME width source (`printSettings.paperWidth`). If they use different values (e.g., `receiptWidth` vs `paperWidth`), content gets truncated on narrow paper or has whitespace on wide paper.

```javascript
// WRONG: receiptWidth is fixed at template creation (80mm), doesn't follow paper changes
const html = generatePrintHTML(layout, receiptWidth)

// CORRECT: use paperWidth from printSettings
const html = generatePrintHTML(layout, ps.paperWidth)
```

The HTML container width and CLODOP `ADD_PRINT_HTM` width must be derived from the same `paperWidth`:
```
HTML: <div style="width:${paperWidth}mm">
CLODOP: ADD_PRINT_HTM(..., paperWidth - margins + 'mm', ...)
```

### Pitfall 7: Preset selector state vs data-driven matching (watch competition)

When a preset selector uses `ref` for the selected label and `watch` to sync from props, a race condition occurs: user selects preset → emit → store update → props change → watch fires → `matchPreset` finds wrong preset (because custom preset's default width matches a fixed preset's width).

```javascript
// WRONG: watch overwrites user's selection
const selectedPreset = computed(() => matchPreset(props.settings))

// CORRECT: ref + skipWatch guard
const selectedPreset = ref(matchPreset(props.settings))
let skipWatch = false
watch(() => props.settings, (s) => {
  if (skipWatch) { skipWatch = false; return }
  const matched = matchPreset(s)
  if (matched) selectedPreset.value = matched
}, { deep: true })

function onPresetChange(label: string) {
  selectedPreset.value = label
  skipWatch = true  // prevent watch from overwriting
  emit('update', updates)
}
```

### Pitfall 8: Number input clamping on @input blocks intermediate values

Using `Math.max(min, ...)` on `@input` (every keystroke) prevents typing values below `min`. User typing "7" gets immediately clamped to "20" (min=20), making "76" impossible.

```javascript
// WRONG: clamps on every keystroke
@input="update('width', Math.max(20, Math.min(200, Number(value))))"

// CORRECT: raw value on @input, clamp on @change (blur)
@input="update('width', Number(value))"
@change="update('width', Math.max(20, Math.min(200, Number(value))))"
```

### Pitfall 9: Margin/offset handling — printable area vs physical paper

CLODOP's `ADD_PRINT_HTM(Top, Left, Width, Height, html)` coordinates are relative to the **printable area origin**, NOT the physical paper edge. The printer driver has its own non-printable area (~2mm each side).

```
Physical paper: [0 ─────────────────────── paperWidth]
Printable area:   [offsetL ──────────── paperWidth - offsetR]
CLODOP (0,0):     ↑ starts here
```

**Do NOT use HTML padding for margins** — it stacks with the printer driver offset, causing content to shift right.

**Use only Top/Left offset parameters** (offsetTop, offsetLeft). The caller adjusts these for their specific printer. Right/bottom are not controllable from CLODOP coordinates.

```javascript
// CORRECT: offset via CLODOP Top/Left, no HTML padding
LODOP.ADD_PRINT_HTM(offsetTop + 'mm', offsetLeft + 'mm', contentW + 'mm', '100%', html)
```

**Content width = printable area width** (paperWidth minus non-printable margins):

```javascript
const PRINTABLE_MARGIN = 4  // mm — printer non-printable area (2mm each side)
const contentW = paperWidth - PRINTABLE_MARGIN
const html = generatePrintHTML(layout, contentW)  // no padding
```

**Preview panel dual-layer approach:**
- Outer `.receipt-preview`: width = paperWidth, padding = 2mm (simulates non-printable area, gray background)
- Inner `.receipt-content`: width = paperWidth - 4mm (white, actual design area)
- Content offset: CSS margin-top/margin-left from offsetTop/offsetLeft settings

```javascript
// PreviewPanel
const paperStyle = { width: `${paperWidth}mm`, padding: '2mm', marginBottom: '0' }
const contentStyle = { width: `${paperWidth - 4}mm`, marginTop: `${offsetTop}mm`, marginLeft: `${offsetLeft}mm` }
```

**Field-level margins (marginTop/marginBottom) are separate** — they control spacing between fields within the content area, NOT paper positioning.

### Pitfall 10: receiptWidth vs paperWidth data flow

The template's `receiptWidth` and `printSettings.paperWidth` are independent values. `receiptWidth` is set once at template creation and never updated. `paperWidth` changes when user selects paper presets.

**Always use `printSettings.paperWidth` for HTML container width.** The `receiptWidth` concept should be deprecated.
