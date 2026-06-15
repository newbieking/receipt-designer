# Tasks: Receipt Designer — Field Type Restructure & Parameter Injection

**Feature**: Receipt Designer (001-receipt-designer)
**Spec**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Data Model**: [data-model.md](./data-model.md)

**Date**: 2026-06-15
**Total Tasks**: 48
**User Stories**: 8 (US1–US8)

---

## Phase 1: Migration — Type System & Mock Data

> Goal: Migrate existing type system to new field types. Replace `toggle` with `kv`, add `maskedKv`, `qrcode`, `table`, `kvList`. Add mockDataSources and parameter injection infrastructure.

**Independent Test**: All types compile; `npx vue-tsc --noEmit` passes; `npm run test` passes (existing tests may need updates).

- [ ] T001 [P0] Update `FieldType` union in `src/types/index.ts`: replace `'toggle'` → `'kv'`, add `'maskedKv'`, `'qrcode'`, `'table'`, `'kvList'`; remove `'itemList'`
- [ ] T002 [P0] Add `FieldValueData` type alias in `src/types/index.ts`: `type FieldValueData = Record<string, string | number>`
- [ ] T003 [P0] Update `fieldDefaults` in `src/types/field-config.ts`: add defaults for `kv`, `maskedKv`, `qrcode`, `table`, `kvList`; remove `toggle` and `itemList`
- [ ] T004 [P0] Update `fieldSchemas` in `src/types/field-config.ts`: add config schemas for all new field types; remove `toggle` and `itemList` schemas
- [ ] T005 [P0] Add `mockDataSources` map in `src/types/mock-data.ts` with realistic values for all data keys (transactionNo, orderTime, totalAmount, paymentMethod, tableNo, guestCount, cashier, orderNo, phone, remark, storeName, storeAddress)
- [ ] T006 [P0] Add `resolveFieldValue(key, data?)` function in `src/utils/fieldRegistry.ts`: resolve valueKey against mockDataSources (design-time) or injected data (print-time)
- [ ] T007 [P0] Add `maskValue(value)` function in `src/utils/maskUtils.ts`: preserve first 3 + last 4 chars, replace middle with `*`; values < 8 chars return as-is
- [ ] T008 [P0] Update `fieldRegistry.ts`: register `kv`, `maskedKv`, `qrcode`, `table`, `kvList` with `toInlineHTML` implementations using `resolveFieldValue`; unregister `toggle` and `itemList`
- [ ] T009 [P0] Update `generatePrintHTML.ts` signature to accept optional `data?: FieldValueData` parameter and pass it through to `toInlineHTML`
- [ ] T010 [P0] Update `templateStore.ts` `createDefaultTemplate`: replace toggle fields with kv fields using valueKey, replace itemList with table field

## Phase 2: User Story 1 — TEXT Field (P1)

> Goal: TEXT field renders static content with new styling options (fontSize presets, inverseColor, color black/red).

**Independent Test**: Drag TEXT field into preview; edit content; change fontSize preset; toggle inverseColor; switch color between black/red; verify preview updates.

- [ ] T011 [P0] [US1] Update `TextFieldRenderer.vue`: add fontSize presets (12/16/20/24), inverseColor support (swap text/bg), color limited to black/red
- [ ] T012 [P0] [US1] Update `TextPropertyEditor.vue`: replace fontSize number input with preset dropdown (正常/中号/大/加大号), add inverseColor toggle, replace color picker with black/red select, add delete button
- [ ] T013 [P1] [US1] Update `textToHTML` in `fieldRegistry.ts`: apply inverseColor logic (background-color + color swap), use preset font sizes

## Phase 3: User Story 2 — KV Field with Data Binding (P1)

> Goal: KV field displays label + mock data value based on valueKey. User selects valueKey from dropdown.

**Independent Test**: Drag KV field; select valueKey "orderTime"; preview shows "2026-06-15 12:30:45"; change valueKey to "totalAmount"; preview shows "¥135.00".

- [ ] T014 [P0] [US2] Create `KvFieldRenderer.vue` in `src/components/fields/`: display label + resolved mock value using `resolveFieldValue(item.props.valueKey)`
- [ ] T015 [P0] [US2] Create `KvPropertyEditor.vue` in `src/components/editors/`: label input, valueKey dropdown (populated from mockDataSources keys), fontSize presets, align, bold, inverseColor, color black/red, margins, delete button
- [ ] T016 [P0] [US2] Update `fieldLibrary.vue` (FieldLibrary.vue): add "KV" to data binding group with drag support
- [ ] T017 [P1] [US2] Update `kvToHTML` in `fieldRegistry.ts`: render `label: value` with inline styles, resolve valueKey via `resolveFieldValue`

## Phase 4: User Story 3 — MaskedKV Field (P1)

> Goal: MaskedKV field shows masked value (e.g., "138****1234") when masking is enabled.

**Independent Test**: Drag MaskedKV field; select valueKey "phone"; enable masking; preview shows "138****1234"; disable masking; shows "13812341234".

- [ ] T018 [P0] [US3] Create `MaskedKvFieldRenderer.vue` in `src/components/fields/`: extend KV display with masking logic using `maskValue()`
- [ ] T019 [P0] [US3] Create `MaskedKvPropertyEditor.vue` in `src/components/editors/`: same as KV editor + masked toggle
- [ ] T020 [P1] [US3] Update `maskedKvToHTML` in `fieldRegistry.ts`: apply `maskValue()` to resolved value when masked=true

## Phase 5: User Story 4 — QRCode Field (P2)

> Goal: QRCode field shows placeholder pattern in preview; binds to data source via contentKey.

**Independent Test**: Drag QRCode field; select contentKey "orderNo"; preview shows placeholder; change size to 60x60; preview size updates.

- [ ] T021 [P0] [US4] Create `QRCodeFieldRenderer.vue` in `src/components/fields/`: display placeholder QR pattern (CSS grid or SVG) at configured size
- [ ] T022 [P0] [US4] Create `QRCodePropertyEditor.vue` in `src/components/editors/`: size dropdown (30/40/50/60), contentKey dropdown (from mockDataSources)
- [ ] T023 [P1] [US4] Update `qrcodeToHTML` in `fieldRegistry.ts`: render placeholder `<div>` with size styles (actual QR rendering at print time)

## Phase 6: User Story 5 — Table Field (P2)

> Goal: Table field replaces itemList with configurable columns, show/hide per column, drag-to-reorder.

**Independent Test**: Drag Table field; toggle off "subtotal" column; reorder "quantity" above "name"; preview updates with mock dish data.

- [ ] T024 [P0] [US5] Create `TableFieldRenderer.vue` in `src/components/fields/`: render table with configurable columns from `item.props.columns`, populate with `defaultMockItems`
- [ ] T025 [P0] [US5] Create `TablePropertyEditor.vue` in `src/components/editors/`: column list with show/hide toggles and up/down reorder buttons, showHeader toggle
- [ ] T026 [P1] [US5] Update `tableToHTML` in `fieldRegistry.ts`: generate `<table>` with visible columns and mock data rows

## Phase 7: User Story 6 — KVList Field (P2)

> Goal: KVList field renders multiple KV pairs as a group. Each item has label + valueKey.

**Independent Test**: Add KVList field with 3 items; each shows label + mock value; reorder items; preview updates.

- [ ] T027 [P0] [US6] Create `KvListFieldRenderer.vue` in `src/components/fields/`: render ordered list of KV pairs using `resolveFieldValue` for each item
- [ ] T028 [P0] [US6] Create `KvListPropertyEditor.vue` in `src/components/editors/`: item list with add/remove/reorder, each item has label input + valueKey dropdown
- [ ] T029 [P1] [US6] Update `kvListToHTML` in `fieldRegistry.ts`: generate KV pair rows with inline styles

## Phase 8: User Story 7 — Image Field Enhancement (P2)

> Goal: Image field gains stretch toggle and color selection (black/red).

**Independent Test**: Add Image field; toggle stretch; switch color to red; preview updates.

- [ ] T030 [P0] [US7] Update `ImageFieldRenderer.vue`: add stretch support (full width), color filter for monochrome printing
- [ ] T031 [P0] [US7] Update `ImagePropertyEditor.vue`: add stretch toggle, color select (black/red), add file upload input
- [ ] T032 [P1] [US7] Update `imageToHTML` in `fieldRegistry.ts`: apply stretch width, color styles

## Phase 9: Field Library & Layout Updates

> Goal: Update FieldLibrary to show new field types in correct groups. Update PropertyPanel to route to new editors.

- [ ] T033 [P0] Update `FieldLibrary.vue`: regroup fields as text/data-binding/layout/media/composite; replace toggle and itemList with kv, maskedKv, qrcode, table, kvList
- [ ] T034 [P0] Update `PropertyPanel.vue` editorMap: replace toggle→kv, itemList→table; add maskedKv, qrcode, kvList entries
- [ ] T035 [P0] Update `PreviewPanel.vue` rendererMap: replace toggle→KvFieldRenderer, itemList→TableFieldRenderer; add MaskedKvFieldRenderer, QRCodeFieldRenderer, KvListFieldRenderer

## Phase 10: Unit Tests

> Goal: All new field renderers and utilities have unit tests. Existing tests updated for type changes.

- [ ] T036 [P1] [US2] Write `tests/components/fields/KvFieldRenderer.test.ts`: renders label + mock value, handles missing valueKey
- [ ] T037 [P1] [US3] Write `tests/components/fields/MaskedKvFieldRenderer.test.ts`: renders masked value, respects masked toggle
- [ ] T038 [P1] [US4] Write `tests/components/fields/QRCodeFieldRenderer.test.ts`: renders placeholder at correct size
- [ ] T039 [P1] [US5] Write `tests/components/fields/TableFieldRenderer.test.ts`: renders columns, respects visibility, uses mock data
- [ ] T040 [P1] [US6] Write `tests/components/fields/KvListFieldRenderer.test.ts`: renders KV pairs with mock values
- [ ] T041 [P1] Write `tests/utils/maskUtils.test.ts`: masking algorithm, edge cases (short values, empty strings)
- [ ] T042 [P1] Update `tests/utils/generatePrintHTML.test.ts`: add tests for data injection (pass FieldValueData, verify real values override mock)
- [ ] T043 [P1] Update `tests/stores/templateStore.test.ts`: update for new field types (kv replaces toggle)
- [ ] T044 [P1] Remove/update `tests/components/fields/ToggleFieldRenderer.test.ts` → migrate to KvFieldRenderer tests
- [ ] T045 [P1] Remove/update `tests/components/fields/ItemListFieldRenderer.test.ts` → migrate to TableFieldRenderer tests

## Phase 11: Integration Tests & Polish

> Goal: End-to-end validation of new field types, parameter injection, and print export.

- [ ] T046 [P2] Update integration tests (`tests/integration/`): verify new field types in save/load, multi-template, and print export flows
- [ ] T047 [P2] Run `npx vue-tsc --noEmit` and fix any type errors from the restructure
- [ ] T048 [P2] Run `npm run test` and fix any test failures; verify all 87+ tests pass

---

## Dependencies

```text
Phase 1 (Migration: types + mock data + registry)
  ├─→ Phase 2 (US1: TEXT field)
  ├─→ Phase 3 (US2: KV field)
  │     └─→ Phase 4 (US3: MaskedKV — extends KV)
  ├─→ Phase 5 (US4: QRCode — independent)
  ├─→ Phase 6 (US5: Table — replaces itemList)
  ├─→ Phase 7 (US6: KVList — uses KV pattern)
  └─→ Phase 8 (US7: Image enhancement)
        └─→ Phase 9 (Field Library + Layout wiring)
              └─→ Phase 10 (Unit Tests)
                    └─→ Phase 11 (Integration + Polish)
```

## Parallel Execution Opportunities

**Phase 1**: T001–T002 (types) can be done first, then T003–T005 (config + mock data) in parallel, then T006–T010 (registry + store) sequentially.

**Phase 2–8 (User Stories)**: After Phase 1 is complete, US1 (TEXT), US4 (QRCode), US5 (Table), US7 (Image) can all be implemented in parallel since they touch different files. US2 (KV) must complete before US3 (MaskedKV). US6 (KVList) depends on the KV pattern from US2.

**Phase 10 (Tests)**: T036–T045 are all independent test files; can be fully parallelized.

## Implementation Strategy

**MVP (Phase 1 + Phase 3)**: Type migration + KV field with mock data. This delivers the core value — fields display realistic data instead of "***".

**Increment 1 (Phase 2 + Phase 4)**: TEXT field restructure + MaskedKV.

**Increment 2 (Phase 5–8)**: QRCode, Table, KVList, Image enhancement.

**Increment 3 (Phase 9)**: Wire up FieldLibrary and PropertyPanel.

**Increment 4 (Phase 10–11)**: Full test coverage and polish.
