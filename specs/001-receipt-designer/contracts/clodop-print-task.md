# CLODOP Print Task Contract

**Date**: 2026-06-14
**Feature**: Receipt Designer (001-receipt-designer)

## Overview

The `buildPrintTask` function creates a complete CLODOP print task from a template's layout and print settings. It wraps the `generatePrintHTML` output with CLODOP API calls for paper size, margins, and content placement.

## Function Signature

```typescript
function buildPrintTask(
  layout: LayoutItem[],
  printSettings: PrintSettings,
  receiptWidth: number,
): void
```

## CLODOP API Call Sequence

```javascript
// 1. Clear previous task
LODOP.PRINT_INIT("receipt-designer-task");

// 2. Set paper size
LODOP.SET_PRINT_PAGESIZE(
  printSettings.orientation,  // 0=Portrait, 1=Landscape
  printSettings.paperWidth,   // mm
  printSettings.paperHeight,  // mm
  ""                          // empty = custom size
);

// 3. Set copies
LODOP.SET_PRINT_COPIES(printSettings.copies);

// 4. Select printer (if specified)
if (printSettings.printerName) {
  LODOP.SET_PRINTER_INDEX(printSettings.printerName);
}

// 5. Add HTML content with margins
const html = generatePrintHTML(layout, receiptWidth);
LODOP.ADD_PRINT_HTM(
  printSettings.marginTop + "mm",    // top
  printSettings.marginLeft + "mm",   // left
  (receiptWidth - printSettings.marginLeft - printSettings.marginRight) + "mm", // width
  "BottomMargin:" + printSettings.marginBottom + "mm", // height (auto with bottom margin)
  html
);

// 6. Preview or Print
if (remotePreview) {
  LODOP.PREVIEW(1);  // Remote preview
} else {
  LODOP.PREVIEW();   // Standard preview
}
// Or: LODOP.PRINT(); for direct print
```

## Printer List Contract

```typescript
function getPrinterList(): string[]

// Implementation:
const count = LODOP.GET_PRINTER_COUNT()
const printers: string[] = []
for (let i = 0; i < count; i++) {
  printers.push(LODOP.GET_PRINTER_NAME(i))
}
return printers
```

## CLODOP Availability Check

```typescript
function isCLODOPAvailable(): boolean

// Implementation:
return typeof LODOP !== 'undefined' && LODOP !== null
```

When CLODOP is not available:
- Printer dropdown shows "CLODOP not available" message
- Print/Preview buttons are disabled
- No errors thrown — graceful degradation

## Paper Size Presets

| Preset Name     | Width (mm) | Height (mm) |
|-----------------|------------|-------------|
| 58mm×50mm       | 58         | 50          |
| 80mm×100mm      | 80         | 100         |
| 80mm×150mm      | 80         | 150         |
| A4 (Portrait)   | 210        | 297         |
| Custom          | user input | user input  |

## Validation

The print task builder MUST validate:
1. CLODOP is available before any API call
2. Paper dimensions are within valid range (20–500mm width, 20–1000mm height)
3. Margins do not exceed paper dimensions
4. Copies is between 1 and 99
5. Printer name exists in the printer list (if specified)
