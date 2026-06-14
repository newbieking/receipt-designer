# Tasks: Receipt Designer

**Feature**: Receipt Designer (001-receipt-designer)
**Spec**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Data Model**: [data-model.md](./data-model.md)

**Date**: 2026-06-14
**Total Tasks**: 69
**User Stories**: 6 (US1–US6)

---

## Phase 1: Setup — Project Scaffolding

> Goal: Initialize the Vite + Vue 3 + TypeScript + UnoCSS project with strict mode, test infrastructure, and base directory structure.

**Independent Test**: `npm run dev` starts the dev server; `npx tsc --noEmit` passes with zero errors; `npm run test` runs (even with zero tests).

- [x] T001 [P0] Initialize Vite project with Vue 3 + TypeScript template at repo root
- [x] T002 [P0] Configure `tsconfig.json` with `strict: true` and path aliases (`@/` → `src/`)
- [x] T003 [P0] Install and configure UnoCSS with `@unocss/preset-wind` in `vite.config.ts`
- [x] T004 [P0] Install Pinia and register in `src/main.ts`
- [x] T005 [P0] Install Vitest + @vue/test-utils + happy-dom; configure test script in `package.json`
- [x] T006 [P0] Create directory structure per plan: `src/components/{layout,fields,editors,common}`, `src/composables`, `src/stores`, `src/types`, `src/utils`, `tests/{components,composables,stores,utils}`
- [x] T007 [P0] Create base `App.vue` with three-panel layout shell (left/center/right using CSS grid) in `src/App.vue`

---

## Phase 2: Foundational — Data Model, Types, Field Registry

> Goal: Define all TypeScript interfaces, field type registrations, and the Pinia store. These are prerequisites for every user story.

**Independent Test**: All types compile; store can be instantiated; field registry returns correct metadata for each type.

- [x] T008 [P0] Define core types (`FieldType`, `LayoutItem`, `ReceiptTemplate`, `StorageData`, `MockItem`) in `src/types/index.ts`
- [x] T009 [P0] Define `ConfigField` interface and per-field-type `defaultProps` + `configSchema` in `src/types/field-config.ts`
- [x] T010 [P0] Create mock data: 5 sample dishes (name, price, quantity, subtotal) in `src/types/mock-data.ts`
- [x] T011 [P0] Create field registry (`src/utils/fieldRegistry.ts`) mapping each `FieldType` to its label, defaultProps, configSchema, and placeholder renderer/editor references
- [x] T012 [P0] Implement Pinia template store (`src/stores/templateStore.ts`) with: `templates`, `activeTemplateId`, `activeLayout`, CRUD actions, localStorage sync on every mutation
- [x] T013 [P0] Implement localStorage composable (`src/composables/useLocalStorage.ts`) with versioned schema read/write and migration support

---

## Phase 3: User Story 1 — Design a Receipt from Scratch (P1)

> Goal: User can drag fields from the left library into the preview, click to select, edit properties on the right, and see real-time preview updates.

**Story**: A restaurant owner drags fields from the library into the preview, configures properties, and sees the receipt take shape in real time.

**Independent Test**: Drag each of the 5 field types into preview; click to select; modify a property; verify preview updates.

- [x] T014 [P0] [US1] Implement `DesignerLayout.vue` three-panel shell in `src/components/layout/DesignerLayout.vue`
- [x] T015 [P0] [US1] Implement `FieldLibrary.vue` with field groups (editable, layout, toggle, image, itemList) in `src/components/layout/FieldLibrary.vue`
- [x] T016 [P0] [US1] Implement drag initiation from `FieldLibrary` using native HTML5 DnD API in `src/composables/useDragAndDrop.ts`
- [x] T017 [P0] [US1] Implement `PreviewPanel.vue` with drop zone accepting dragged fields in `src/components/layout/PreviewPanel.vue`
- [x] T018 [P0] [US1] Implement `DragOverlay.vue` guide line component (blue dashed, 2px, 80% width, centered) in `src/components/common/DragOverlay.vue`
- [x] T019 [P0] [US1] Implement guide line hover detection logic (upper/lower half of component) in `src/composables/useDragAndDrop.ts`
- [x] T020 [P0] [US1] Implement `TextFieldRenderer.vue` with inline style rendering in `src/components/fields/TextFieldRenderer.vue`
- [x] T021 [P0] [US1] Implement `DividerFieldRenderer.vue` with inline style rendering in `src/components/fields/DividerFieldRenderer.vue`
- [x] T022 [P0] [US1] Implement `ToggleFieldRenderer.vue` with visibility toggle in `src/components/fields/ToggleFieldRenderer.vue`
- [x] T023 [P0] [US1] Implement `ImageFieldRenderer.vue` with `<img>` and inline width/height in `src/components/fields/ImageFieldRenderer.vue`
- [x] T024 [P0] [US1] Implement `ItemListFieldRenderer.vue` with mock data table in `src/components/fields/ItemListFieldRenderer.vue`
- [x] T025 [P0] [US1] Implement `PropertyPanel.vue` dynamic editor loader based on selected `LayoutItem.type` in `src/components/layout/PropertyPanel.vue`
- [x] T026 [P0] [US1] Implement `TextPropertyEditor.vue` (content, fontSize, color, align, bold, margins) in `src/components/editors/TextPropertyEditor.vue`
- [x] T027 [P0] [US1] Implement `DividerPropertyEditor.vue` (lineWidth, color, lineStyle, margins) in `src/components/editors/DividerPropertyEditor.vue`
- [x] T028 [P0] [US1] Implement `TogglePropertyEditor.vue` (visible toggle) in `src/components/editors/TogglePropertyEditor.vue`
- [x] T029 [P0] [US1] Implement `ImagePropertyEditor.vue` (src, width, height) in `src/components/editors/ImagePropertyEditor.vue`
- [x] T030 [P0] [US1] Wire selection state: click field in preview → load editor in property panel → update layout on change

---

## Phase 4: User Story 2 — Reorder Fields in Preview (P1)

> Goal: User can drag existing fields within the preview area to reorder them, with the same guide line feedback.

**Story**: After placing fields, the user drags a field up or down to reposition it.

**Independent Test**: Place 3 fields; drag the last one between the first two; verify order changes; verify guide line appears during drag.

- [x] T031 [P0] [US2] Extend `useDragAndDrop.ts` to support in-preview reorder drag (dragstart on existing fields) in `src/composables/useDragAndDrop.ts`
- [x] T032 [P0] [US2] Implement drop handler for reorder: update `layout` array order in Pinia store in `src/stores/templateStore.ts`
- [x] T033 [P0] [US2] Verify guide line uses same upper/lower half detection for reorder as for insert in `src/composables/useDragAndDrop.ts`

---

## Phase 5: User Story 3 — Configure Item List Block (P2)

> Goal: User can configure the item list block's sub-fields: toggle visibility and reorder sub-fields via drag.

**Story**: The owner adds an item list, hides "subtotal", reorders columns.

**Independent Test**: Add item list block; toggle off a sub-field; drag to reorder sub-fields; verify preview updates.

- [x] T034 [P1] [US3] Implement `ItemListPropertyEditor.vue` with sub-field list (show/hide toggles + drag handles) in `src/components/editors/ItemListPropertyEditor.vue`
- [x] T035 [P1] [US3] Extend `ItemListFieldRenderer.vue` to respect sub-field visibility and order in `src/components/fields/ItemListFieldRenderer.vue`

---

## Phase 6: User Story 4 — Manage Multiple Templates (P2)

> Goal: User can create, rename, delete, and switch between multiple templates. All persist across page refreshes.

**Story**: The owner creates separate dine-in and takeout receipt templates.

**Independent Test**: Create 2 templates; rename one; delete one; refresh page; verify all changes persist.

- [x] T036 [P1] [US4] Implement `TemplateSelector.vue` (create, rename, delete, switch) in `src/components/common/TemplateSelector.vue`

---

## Phase 7: User Story 5 — Export Receipt for Printing (P3)

> Goal: User clicks "Save & Preview Print" and gets a pure inline-styled HTML string consumable by CLODOP.

**Story**: The owner designs a receipt, clicks export, and the system produces a `<div>` with all inline styles.

**Independent Test**: Design a receipt with all field types; call `generatePrintHTML`; inspect output for no `<style>`, no `class`, all inline styles.

- [x] T037 [P0] [US5] Implement `generatePrintHTML(layout, receiptWidth)` pure function in `src/utils/generatePrintHTML.ts`
- [x] T038 [P1] [US5] Implement `toInlineHTML(props)` for each field type in `src/utils/fieldRegistry.ts`
- [x] T039 [P1] [US5] Add "Save & Preview Print" button that calls `generatePrintHTML` and displays output in `src/components/layout/PreviewPanel.vue`

---

## Phase 8: Unit Tests

> Goal: Every FieldRenderer and the core `generatePrintHTML` function have unit tests. Drag composable has behavior tests.

**Independent Test**: `npm run test` passes with all green; coverage meets threshold.

- [x] T040 [P1] Write unit tests for `TextFieldRenderer` inline style output in `tests/components/fields/TextFieldRenderer.test.ts`
- [x] T041 [P1] Write unit tests for `DividerFieldRenderer` inline style output in `tests/components/fields/DividerFieldRenderer.test.ts`
- [x] T042 [P1] Write unit tests for `ToggleFieldRenderer` visibility toggle in `tests/components/fields/ToggleFieldRenderer.test.ts`
- [x] T043 [P1] Write unit tests for `ImageFieldRenderer` `<img>` src and inline styles in `tests/components/fields/ImageFieldRenderer.test.ts`
- [x] T044 [P1] Write unit tests for `ItemListFieldRenderer` sub-field visibility and order in `tests/components/fields/ItemListFieldRenderer.test.ts`
- [x] T045 [P1] Write unit tests for `generatePrintHTML` output purity (no `<style>`, no `class`, inline only) in `tests/utils/generatePrintHTML.test.ts`
- [x] T046 [P1] Write unit tests for `useDragAndDrop` composable (guide line position, insertion index) in `tests/composables/useDragAndDrop.test.ts`
- [x] T047 [P1] Write unit tests for `templateStore` CRUD and localStorage sync in `tests/stores/templateStore.test.ts`

---

## Phase 9: Integration Tests

> Goal: End-to-end validation of save/load cycle, template management, and print export flow.

**Independent Test**: Full workflow: create template → add fields → save → refresh → verify restore → export → verify HTML.

- [x] T048 [P2] Write integration test: create template, add fields, save to localStorage, reload, verify all data restored in `tests/integration/save-load.test.ts`
- [x] T049 [P2] Write integration test: multi-template CRUD (create, switch, rename, delete) in `tests/integration/multi-template.test.ts`
- [x] T050 [P2] Write integration test: design receipt → export HTML → validate output against contract constraints in `tests/integration/print-export.test.ts`

---

## Phase 10: Polish & Cross-Cutting Concerns

> Goal: Final cleanup, type checking, and constitution compliance verification.

- [x] T051 [P2] Run `npx tsc --noEmit` and fix any remaining type errors across all files
- [x] T052 [P2] Verify exported HTML passes all contract checks (no `<style>`, no `class`, px units, hex/rgb colors) in `src/utils/generatePrintHTML.ts`
- [x] T053 [P2] Verify UnoCSS classes do NOT appear in exported print HTML (constitution §I compliance)
- [x] T054 [P2] Add `README.md` with project setup instructions, architecture overview, and constitution reference

---

## Phase 11: User Story 6 — Print Settings (P2)

> Goal: User can configure printer, paper size, margins, and copies, then preview or print via CLODOP.

**Story**: The restaurant owner expands the print settings panel, selects a printer, configures paper and margins, previews, and prints.

**Independent Test**: Expand print settings; click "Refresh Printers"; set paper size; set margins; click "Print Preview"; verify CLODOP API is called with correct settings.

- [x] T055 [P0] [US6] Define `PrintSettings` interface and update `ReceiptTemplate` with `printSettings` field in `src/types/index.ts`
- [x] T056 [P0] [US6] Implement `useCLODOP` composable (availability check, `getPrinterList`, `print`, `preview`) in `src/composables/useCLODOP.ts`
- [x] T057 [P0] [US6] Implement `printTaskBuilder.ts` (`buildPrintTask` using `PRINT_INIT`, `SET_PRINT_PAGESIZE`, `ADD_PRINT_HTM`, `PREVIEW`/`PRINT`) in `src/utils/printTaskBuilder.ts`
- [x] T058 [P0] [US6] Update `templateStore.ts` with `updatePrintSettings` action and default `printSettings` in `createDefaultTemplate` in `src/stores/templateStore.ts`
- [x] T059 [P0] [US6] Implement `PrinterSelector.vue` (printer dropdown + "Refresh Printers" button + CLODOP unavailable fallback) in `src/components/print/PrinterSelector.vue`
- [x] T060 [P0] [US6] Implement `PaperSettings.vue` (paper size presets + custom, direction, margins, copies) in `src/components/print/PaperSettings.vue`
- [x] T061 [P0] [US6] Implement `PrintActions.vue` (Preview button + Remote Preview toggle + Print button) in `src/components/print/PrintActions.vue`
- [x] T062 [P0] [US6] Implement `PrintSettingsPanel.vue` (collapsible accordion wrapper for PrinterSelector, PaperSettings, PrintActions) in `src/components/print/PrintSettingsPanel.vue`
- [x] T063 [P0] [US6] Integrate `PrintSettingsPanel` below preview in `PreviewPanel.vue` or `DesignerLayout.vue` in `src/components/layout/DesignerLayout.vue`
- [x] T064 [P1] [US6] Write unit tests for `useCLODOP` (availability check, printer list, graceful fallback) in `tests/composables/useCLODOP.test.ts`
- [x] T065 [P1] [US6] Write unit tests for `printTaskBuilder` (API call sequence, settings application) in `tests/utils/printTaskBuilder.test.ts`
- [x] T066 [P1] [US6] Write integration test for print settings persistence (save/load across templates) in `tests/integration/print-settings.test.ts`

---

## Phase 12: Polish & Final Verification

> Goal: Final type check, test run, and constitution compliance after print settings addition.

- [x] T067 [P2] Run `npx tsc --noEmit` and fix any type errors introduced by print settings
- [x] T068 [P2] Run `npm run test` and fix any test failures introduced by print settings
- [x] T069 [P2] Verify print settings persist in localStorage and restore correctly after page refresh

---

## Dependencies

```text
Phase 1 (Setup)
  └─→ Phase 2 (Foundational)
        └─→ Phase 3 (US1: Design from Scratch)
              ├─→ Phase 4 (US2: Reorder Fields)
              ├─→ Phase 5 (US3: Item List Config)
              └─→ Phase 6 (US4: Multi-Template)
        └─→ Phase 7 (US5: Print Export)
              └─→ Phase 11 (US6: Print Settings)
              └─→ Phase 8 (Unit Tests)
                    └─→ Phase 9 (Integration Tests)
                          └─→ Phase 10 (Polish)
                                └─→ Phase 12 (Final Verification)
```

## Parallel Execution Opportunities

**Phase 3 (US1)**: T020–T024 (all 5 FieldRenderers) can be built in parallel once T008–T009 types are ready.

**Phase 3 (US1)**: T026–T029 (all 4 PropertyEditors) can be built in parallel once T009 configSchema is ready.

**Phase 4 (US2)**: Can start as soon as T031 (useDragAndDrop extension) is done; does not block US3/US4.

**Phase 5 (US3) + Phase 6 (US4)**: Independent of each other; can be parallelized.

**Phase 8 (Tests)**: T040–T047 are all independent test files; can be parallelized.

**Phase 11 (US6)**: T059–T062 (all 4 print components) can be built in parallel once T056 (useCLODOP) is done.

## Implementation Strategy

**MVP (Phase 1–3 + Phase 7)**: A working designer with field library, preview, property editing, and print export. This delivers the core value proposition.

**Increment 1 (Phase 4–6)**: Reorder, item list configuration, and multi-template support.

**Increment 2 (Phase 11)**: Print settings panel with CLODOP integration (printer selection, paper config, preview/print).

**Increment 3 (Phase 8–9)**: Full test coverage and integration validation.

**Increment 4 (Phase 10 + 12)**: Polish and final verification.
