# Research: Receipt Designer

**Date**: 2026-06-14
**Feature**: Receipt Designer (001-receipt-designer)
**Spec**: [spec.md](./spec.md)

## Decision 1: Drag-and-Drop Implementation

**Decision**: Custom implementation using native HTML5 Drag and Drop API + VueUse's `useDraggable` / `useDropZone` composables, with a custom `DragOverlay.vue` component for the guide line.

**Rationale**: The spec requires a very specific guide line behavior (blue dashed, 2px, 80% width, centered, upper/lower half detection). Third-party drag libraries (vue-draggable-plus, vuedraggable, dnd-kit) provide sortable list behavior but do not natively support custom insertion indicators with the required visual spec. A custom implementation gives full control over the guide line rendering and hover detection logic.

**Alternatives considered**:
- **vue-draggable-plus**: Good for sortable lists but requires significant customization for the guide line overlay. Would add a dependency for functionality we'd mostly override.
- **@formkit/drag-and-drop**: Newer library with good Vue 3 support but limited control over drop indicator styling.
- **Native HTML5 DnD only**: Sufficient but verbose; VueUse composables reduce boilerplate while maintaining full control.

## Decision 2: State Management Pattern

**Decision**: Single Pinia store (`templateStore`) managing all template CRUD, active template selection, and layout state. The store syncs to localStorage on every mutation.

**Rationale**: Pinia is the official Vue 3 state management solution. A single store is sufficient because the app has one domain (templates) with a clear data flow: store → preview rendering + property editing. No need for multiple stores or complex state orchestration.

**Alternatives considered**:
- **Vue's provide/inject**: Insufficient for cross-component state sharing at this scale.
- **Vuex**: Deprecated in favor of Pinia for Vue 3.
- **Reactive localStorage wrapper only**: Would lack computed derivations and devtools support.

## Decision 3: UnoCSS vs Tailwind CSS

**Decision**: UnoCSS as the utility-first CSS framework for designer UI styling only.

**Rationale**: UnoCSS is an atomic CSS engine that supports Tailwind-compatible presets via `@unocss/preset-wind`. It offers on-demand CSS generation (smaller output), faster build times, and greater flexibility. The constitution permits Tailwind for dev tool styling; UnoCSS serves the same purpose with better performance characteristics. UnoCSS classes will NOT appear in the exported print HTML.

**Alternatives considered**:
- **Tailwind CSS**: Would work but has larger runtime overhead and less flexibility.
- **Pure CSS / CSS Modules**: More verbose, slower development velocity for a layout-heavy UI.
- **UnoCSS with custom presets**: Future option if default presets include unused utilities.

## Decision 4: Print HTML Generation Strategy

**Decision**: Pure function `generatePrintHTML(layout: LayoutItem[]): string` that recursively walks the layout tree, maps each `LayoutItem` to its corresponding inline-styled HTML fragment, and concatenates them into a single `<div>` container.

**Rationale**: Keeping HTML generation as a pure function (no side effects, no framework dependency) makes it independently testable and ensures the output is framework-agnostic. Each field type registers a `toInlineHTML(props)` function in the field registry, allowing easy extension for new field types.

**Alternatives considered**:
- **Server-side rendering (Nuxt SSR)**: Overkill for a string generation task; adds server dependency.
- **DOM serialization (innerHTML capture)**: Would include UnoCSS classes and require post-processing to strip them — fragile and error-prone.
- **Template literals with manual concatenation**: Works but lacks the extensibility of a registry pattern.

## Decision 5: Testing Strategy

**Decision**: Vitest + Vue Testing Library + @vue/test-utils. Each FieldRenderer tested for correct inline style output. Drag logic tested via composable unit tests. `generatePrintHTML` tested as a pure function.

**Rationale**: The constitution mandates unit tests for all components. Vitest is the standard test runner for Vue 3 + Vite projects. Vue Testing Library encourages testing from the user's perspective. Pure function tests for HTML generation ensure the core deliverable (CLODOP-compatible output) is always correct.

**Alternatives considered**:
- **Jest**: Works but Vitest has better Vite integration and faster execution.
- **Cypress/Playwright**: E2E testing deferred; unit tests cover the critical paths for now.
- **Snapshot testing**: Useful for HTML output regression but not sufficient alone for style correctness.

## Decision 6: Field Type Registration Pattern

**Decision**: A `fieldRegistry` module that maps field type strings to their renderer component, editor component, default props, and config schema. Each field type is self-describing.

**Rationale**: This pattern allows adding new field types without modifying existing code (open/closed principle). The registry drives both the UI (which renderer/editor to use) and the export (which `toInlineHTML` function to call).

**Alternatives considered**:
- **Switch/if-else in components**: Simple but violates open/closed principle; changes to field types require modifying multiple components.
- **Dynamic component resolution via Vue's `defineAsyncComponent`**: Overkill for synchronous component mapping; adds complexity without benefit.

## Decision 7: CLODOP Integration Pattern

**Decision**: A `useCLODOP` composable that wraps all CLODOP API calls, with lazy availability detection and graceful fallback when CLODOP is not present.

**Rationale**: CLODOP is loaded externally and may not be available (e.g., during development or if the deployment environment doesn't have it). Wrapping all calls in a composable with availability checks prevents runtime errors and enables graceful degradation (disabled buttons, fallback messages). Printer list is loaded on user action (not on mount) to avoid timing issues.

**Alternatives considered**:
- **Direct CLODOP calls in components**: Simple but creates tight coupling and makes testing difficult. Every component would need its own availability check.
- **Global CLODOP service class**: Works but doesn't leverage Vue's reactivity system. A composable provides reactive printer list and availability state.
- **Mock CLODOP for development**: Useful but adds complexity. The composable approach handles missing CLODOP naturally via availability checks.

## Decision 8: Print Settings Data Model

**Decision**: Embed `PrintSettings` as a nested object inside `ReceiptTemplate`, not as a separate entity.

**Rationale**: Print settings are always accessed in the context of a template — there's no scenario where settings exist independently. Embedding keeps the localStorage schema flat and avoids join complexity. The settings are small (10 fields) so there's no bloat concern.

**Alternatives considered**:
- **Separate `PrintSettings` entity with template ID reference**: Over-normalized for a client-side localStorage app. Adds complexity without benefit.
- **Global print settings (not per-template)**: Insufficient — different templates may need different paper sizes (e.g., 58mm for receipts, 80mm for orders).

