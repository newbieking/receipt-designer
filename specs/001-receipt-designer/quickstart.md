# Quickstart Validation Guide: Receipt Designer

**Date**: 2026-06-14
**Feature**: Receipt Designer (001-receipt-designer)
**Spec**: [spec.md](./spec.md)
**Data Model**: [data-model.md](./data-model.md)
**Contracts**: [contracts/](./contracts/)

## Prerequisites

- Node.js 18+
- npm or pnpm

## Setup

```bash
# Install dependencies
npm install

# Start dev server
npm run dev
```

## Validation Scenarios

### Scenario 1: Print HTML Output Purity

**Goal**: Verify `generatePrintHTML` produces CLODOP-compatible output.

```bash
npm run test -- generatePrintHTML
```

**Expected**: All tests pass. Each test validates:
- Output is a single `<div>` container
- No `<style>`, `<link>`, `<script>`, or `class` attributes
- All styles are inline with px units and hex/rgb colors

### Scenario 2: Field Renderer Inline Styles

**Goal**: Verify each FieldRenderer generates correct inline styles.

```bash
npm run test -- fields/
```

**Expected**: Each renderer test passes, confirming:
- Props are correctly mapped to inline style objects
- Default props produce valid styled output
- Edge cases (empty content, zero margins) handled gracefully

### Scenario 3: Drag-and-Drop Guide Line

**Goal**: Verify drag interaction produces correct insertion indicators.

```bash
npm run test -- useDragAndDrop
```

**Expected**: Composable tests pass, confirming:
- Guide line position calculated correctly for upper/lower half detection
- Insertion index updates as cursor moves between fields
- Drop outside valid zones is rejected

### Scenario 4: Template Persistence

**Goal**: Verify localStorage save/load cycle preserves all data.

```bash
npm run test -- templateStore
```

**Expected**: Store tests pass, confirming:
- Templates saved to localStorage as JSON
- Active template restored on load
- CRUD operations (create, rename, delete, switch) work correctly

### Scenario 5: End-to-End Manual Verification

1. Open the designer in browser
2. Drag a "Store Name" text field into the preview
3. Edit the text, change font size to 16px, set bold
4. Add a divider line below it
5. Add an item list block
6. Click "Save & Preview Print"
7. Inspect the generated HTML:
   - Confirm it's a single `<div>` with no `<style>` tags
   - Confirm all styles are inline with px units
   - Confirm no `class` attributes anywhere

### Scenario 6: CLODOP Integration Test

1. Complete Scenario 5 to generate the HTML string
2. Pass the HTML to CLODOP:
   ```javascript
   LODOP.ADD_PRINT_HTML(0, 0, '100%', '100%', generatedHTML);
   LODOP.PREVIEW();
   ```
3. Verify the preview matches the designer's preview panel

### Scenario 7: Print Settings Configuration

1. Expand the print settings accordion below the preview
2. Click "Refresh Printers" — verify printer list loads (or shows
   "CLODOP not available" fallback if CLODOP is missing)
3. Select paper size "80mm×150mm" from preset dropdown
4. Set margins: top=10, bottom=10, left=5, right=5
5. Set copies to 2
6. Click "Print Preview" — verify CLODOP preview opens with correct
   paper size and margins
7. Check "Remote Preview" toggle, click "Print Preview" again —
   verify `PREVIEW(1)` is called

### Scenario 8: Print Settings Persistence

1. Configure print settings (printer, paper size, margins, copies)
2. Switch to a different template — verify print settings change
   to that template's defaults
3. Switch back — verify original print settings are restored
4. Refresh the page — verify print settings persist per template

## Build & Type Check

```bash
# Type check (must pass with zero errors)
npx tsc --noEmit

# Run all tests
npm run test

# Build for production
npm run build
```
