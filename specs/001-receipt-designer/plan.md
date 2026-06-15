# Implementation Plan: Receipt Designer

**Branch**: `001-receipt-designer` | **Date**: 2026-06-14 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-receipt-designer/spec.md`

## Summary

Build a client-side receipt designer for restaurant merchants using Vue 3 + TypeScript + UnoCSS. The designer features a three-panel layout (field library, live preview, property editor) with drag-and-drop field placement using a custom guide line overlay. Receipt templates are persisted in localStorage as JSON. The field type system includes: TEXT (static text), KV (key-value with data binding), MaskedKV (KV with masking), Divider, Image, QRCode, Table, and KVList. A centralized mock data source provides realistic preview values during design time. The core deliverable is a `generatePrintHTML()` function that produces a pure `<div>` with inline-styled content consumable by CLODOP's `ADD_PRINT_HTML`, with optional real data injection.

## Technical Context

**Language/Version**: TypeScript 5.x (strict mode) with Vue 3.4+

**Primary Dependencies**: Vue 3 (Composition API + `<script setup>`), Pinia, UnoCSS, VueUse (for drag utilities)

**Storage**: Browser localStorage (JSON serialized)

**Testing**: Vitest + Vue Testing Library + @vue/test-utils

**Target Platform**: Modern Chromium-based browsers (Chrome, Edge) — desktop only

**Project Type**: Web application (SPA, client-side only, no backend)

**Performance Goals**: Drag-and-drop guide line feedback <50ms; property-to-preview update <100ms

**Constraints**: Exported HTML must be pure inline-styled `<div>` (no `<style>`, no `class`, no external resources); must be directly consumable by CLODOP `ADD_PRINT_HTML`

**Scale/Scope**: Single-user local tool; ~5 field types; multi-template support; 80mm default receipt width

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Technology Stack | ✅ PASS | Vue 3 + TypeScript as required. UnoCSS used instead of Tailwind — justified deviation: both are utility-first CSS frameworks; UnoCSS is a drop-in alternative with better performance. UnoCSS classes will NOT appear in exported print HTML. |
| II. Pure HTML Output | ✅ PASS | `generatePrintHTML(layout)` produces a single `<div>` with inline styles only. No `<style>`, no `class`, no external resources. Directly consumable by CLODOP. |
| III. Local Data Persistence | ✅ PASS | All template data persisted via localStorage as JSON. Single abstraction layer (Pinia store with localStorage sync). JSON schema versioned for future migrations. |
| IV. Drag-and-Drop Interaction | ✅ PASS | Custom drag implementation with blue dashed guide line (2px, 80% width, centered). Upper/lower half detection for insertion position. |
| V. Quality Baseline | ✅ PASS | TypeScript strict mode enabled. All FieldRenderer components will have unit tests (Vitest + Vue Testing Library). |

**Post-Phase 1 Re-check**: All principles still satisfied. UnoCSS deviation documented and justified.

## Project Structure

### Documentation (this feature)

```text
specs/001-receipt-designer/
├── plan.md              # This file
├── spec.md              # Feature specification
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit.tasks)
```

### Source Code (repository root)

```text
src/
├── components/
│   ├── layout/
│   │   ├── DesignerLayout.vue        # Three-panel shell
│   │   ├── FieldLibrary.vue          # Left panel - draggable field list
│   │   ├── PreviewPanel.vue          # Center panel - receipt preview
│   │   └── PropertyPanel.vue         # Right panel - property editor
│   ├── fields/
│   │   ├── TextFieldRenderer.vue
│   │   ├── KvFieldRenderer.vue
│   │   ├── MaskedKvFieldRenderer.vue
│   │   ├── DividerFieldRenderer.vue
│   │   ├── ImageFieldRenderer.vue
│   │   ├── QRCodeFieldRenderer.vue
│   │   ├── TableFieldRenderer.vue
│   │   └── KvListFieldRenderer.vue
│   ├── editors/
│   │   ├── TextPropertyEditor.vue
│   │   ├── KvPropertyEditor.vue
│   │   ├── MaskedKvPropertyEditor.vue
│   │   ├── DividerPropertyEditor.vue
│   │   ├── ImagePropertyEditor.vue
│   │   ├── QRCodePropertyEditor.vue
│   │   ├── TablePropertyEditor.vue
│   │   └── KvListPropertyEditor.vue
│   ├── print/
│   │   ├── PrintSettingsPanel.vue    # Collapsible print settings accordion
│   │   ├── PrinterSelector.vue       # Printer dropdown + refresh button
│   │   ├── PaperSettings.vue         # Paper size, direction, margins
│   │   └── PrintActions.vue          # Preview/Print buttons + remote toggle
│   └── common/
│       ├── DragOverlay.vue           # Guide line overlay during drag
│       └── TemplateSelector.vue      # Template CRUD UI
├── composables/
│   ├── useDragAndDrop.ts             # Drag state + guide line logic
│   ├── useLocalStorage.ts            # localStorage abstraction
│   └── useCLODOP.ts                  # CLODOP API wrapper (printer list, print, preview)
├── stores/
│   └── templateStore.ts              # Pinia store - templates + active state + print settings
├── types/
│   ├── index.ts                      # Core type definitions
│   ├── field-config.ts               # defaultProps + configSchema per type
│   └── mock-data.ts                  # Mock items + mockDataSources
├── utils/
│   ├── generatePrintHTML.ts          # Core HTML export function (with data injection)
│   ├── printTaskBuilder.ts           # CLODOP print task builder
│   ├── fieldRegistry.ts              # Field type registration + resolveFieldValue
│   └── maskUtils.ts                  # Masking algorithm for MaskedKV
├── App.vue
└── main.ts

tests/
├── components/
│   ├── fields/
│   │   ├── TextFieldRenderer.test.ts
│   │   ├── KvFieldRenderer.test.ts
│   │   ├── MaskedKvFieldRenderer.test.ts
│   │   ├── DividerFieldRenderer.test.ts
│   │   ├── ImageFieldRenderer.test.ts
│   │   ├── QRCodeFieldRenderer.test.ts
│   │   ├── TableFieldRenderer.test.ts
│   │   └── KvListFieldRenderer.test.ts
│   └── layout/
│       ├── PreviewPanel.test.ts
│       └── PropertyPanel.test.ts
├── composables/
│   ├── useDragAndDrop.test.ts
│   └── useCLODOP.test.ts
├── stores/
│   └── templateStore.test.ts
└── utils/
    ├── generatePrintHTML.test.ts
    ├── printTaskBuilder.test.ts
    └── maskUtils.test.ts
```

**Structure Decision**: Vue 3 SPA with composition-based architecture. Components split by concern: `layout/` for the three-panel shell, `fields/` for preview renderers, `editors/` for property panels. Core logic lives in `composables/` (reactive state), `stores/` (Pinia global state), and `utils/` (pure functions like HTML generation).

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| UnoCSS instead of Tailwind | User explicitly chose UnoCSS for better performance and flexibility | Tailwind would work but UnoCSS offers on-demand CSS generation and smaller bundle; both serve the same utility-first CSS purpose per Constitution §I |
