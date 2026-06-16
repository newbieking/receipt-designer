---
name: incremental-feature-implementation
description: >
  Add new user stories and tasks to an already-implemented project —
  expanding spec, plan, data model, and tasks, then implementing only
  the new tasks while keeping existing tests green.
source: auto-skill
extracted_at: '2026-06-14T08:57:30.444Z'
---

# Incremental Feature Implementation on an Existing Project

## When to Use

When the project already has implemented features (T001–T054 all `[x]`)
and the user wants to add a **new user story or feature area** that
requires changes across multiple artifacts (spec, plan, data-model,
tasks) and new implementation code.

This is the **end-to-end workflow** that ties together:
- `spec-expansion` (adding new FRs to spec)
- `spec-clarification-integration` (resolving ambiguities)
- `implementation-plan-from-tech-choices` (updating plan architecture)
- `tasks-from-plan` (appending new tasks)
- Implementation (coding only the new tasks)

## Core Principle

**Append, don't rewrite.** New FRs get the next available numbers.
New tasks get the next available IDs. Existing code and tests MUST
continue to pass unchanged.

## Procedure

### Phase 1: Expand the Spec

1. Load the current spec. Build an index:
   - Last FR number (e.g., FR-027 → next is FR-028)
   - Last SC number (e.g., SC-006 → next is SC-007)
   - Number of user stories (e.g., 5 → next is US6)

2. Add new User Story, FRs, SCs, entities, assumptions, and edge
   cases following the `spec-expansion` skill procedure.

3. If the user provides specific answers about the new feature,
   integrate them via the `spec-clarification-integration` skill.

### Phase 2: Update the Plan

1. Read the current plan.md. Identify the project structure section.

2. Add new component paths for the new feature area:
   ```
   ├── print/
   │   ├── PrintSettingsPanel.vue
   │   ├── PrinterSelector.vue
   │   └── ...
   ```

3. Add new composable/utility paths:
   ```
   ├── composables/
   │   └── useCLODOP.ts
   ├── utils/
   │   └── printTaskBuilder.ts
   ```

4. Update the store description if the store needs new actions.

5. Add new research decisions (Decision N+1, N+2...) for:
   - Integration approach (e.g., external API wrapper pattern)
   - Data model choice (e.g., embedded vs normalized)

6. Add new contracts for the feature's output/API.

7. Add new quickstart validation scenarios.

8. Update data-model.md with new entities or fields.

### Phase 3: Append New Tasks

1. Read the current tasks.md. Note:
   - Last task ID (e.g., T054)
   - Total task count (e.g., 54)
   - Number of phases

2. Add a new phase for the new user story:
   ```markdown
   ## Phase N: User Story X — [Title] (Priority: P?)
   
   > Goal: [What the user can do after this phase]
   
   **Story**: [Narrative]
   
   **Independent Test**: [How to verify]
   
   - [ ] T055 [P0] [US6] [Task description] in [file path]
   - [ ] T056 [P0] [US6] [Task description] in [file path]
   ...
   ```

3. Add a final verification phase:
   ```markdown
   ## Phase N+1: Final Verification
   
   - [ ] T067 [P2] Run type check
   - [ ] T068 [P2] Run all tests
   - [ ] T069 [P2] Verify persistence
   ```

4. Update the header:
   - Total task count: 54 → 69
   - User stories: 5 → 6

5. Update the dependency graph to include the new phase.

6. Update the implementation strategy to include the new increment.

### Phase 4: Implement New Tasks Only

**Critical rule**: Do NOT touch files that are already working unless
the new feature requires modifying them (e.g., adding a new import
to an existing component).

Implementation order within the new phase:

1. **Types first** — Add new interfaces/types to `src/types/index.ts`
2. **Composables** — New composable for external integration
3. **Utils** — New utility functions
4. **Store updates** — Add new actions/state to existing store
5. **UI components** — New components in new directory
6. **Integration** — Wire new components into existing layout
7. **Tests** — Unit + integration tests for new code

### Phase 5: Verify Everything

1. Run `npx vue-tsc --noEmit` — must pass with 0 errors
2. Run `npm run test` — ALL existing tests must still pass
3. Run new tests — must pass
4. Verify localStorage persistence for new data
5. Mark all new tasks as `[x]` in tasks.md

## Key Patterns

### Store Update Pattern

When adding new state to an existing store:

1. Add new type import at the top
2. Add new default value or state ref
3. Add new action function
4. Add to the return statement

Example:
```typescript
// 1. Import
import type { PrintSettings } from '@/types'
import { defaultPrintSettings } from '@/types'

// 2. In createDefaultTemplate()
printSettings: { ...defaultPrintSettings },

// 3. New action
function updatePrintSettings(settings: Partial<PrintSettings>) {
  if (!activeTemplate.value) return
  activeTemplate.value.printSettings = {
    ...activeTemplate.value.printSettings,
    ...settings,
  }
  syncStorage()
}

// 4. In return statement
return { ..., updatePrintSettings }
```

### Layout Integration Pattern

When adding a new panel/section to an existing layout:

1. Import the new component in the layout file
2. Wrap existing + new content in a container div
3. Add CSS for the container (flex column, gap)

```vue
<template>
  <div class="panel-center">
    <div class="center-content">
      <PreviewPanel />          <!-- existing -->
      <PrintSettingsPanel />    <!-- new -->
    </div>
  </div>
</template>
```

### External API Integration Pattern

When integrating with an external service (e.g., CLODOP):

1. Create a composable with:
   - Reactive availability state
   - Script loading with fallback URLs
   - Graceful degradation (disabled UI when unavailable)
   - Lazy initialization (load on user action, not on mount)

2. Create a utility module with:
   - High-level functions (preview, print)
   - API call sequencing
   - Error handling

3. Update UI components to:
   - Show loading/connecting states
   - Disable buttons when unavailable
   - Show fallback messages

### Test Update Pattern

When existing tests break due to new default state:

1. Update test expectations to account for new defaults
   (e.g., "starts with empty templates" → "starts with default template")
2. Use `find()` instead of index `[0]` when default data exists
3. Adjust count assertions (+1 for default template)

### Field Type Restructure Pattern

When the user requests reorganizing the field type system (e.g., renaming `toggle` → `kv`,
adding new types like `maskedKv`, `qrcode`, `table`, `kvList`), follow this sequence:

1. **Types first**: Update `FieldType` union in `types/index.ts`. Add new type aliases
   (e.g., `FieldValueData`). Old types must be removed from the union immediately so
   compile errors guide the migration.

2. **Field config**: Update `fieldDefaults` and `fieldSchemas` in `types/field-config.ts`
   with defaults and schemas for each new type. Remove old type entries.

3. **Mock data**: Add `mockDataSources` map in `types/mock-data.ts` — a `Record<string, string>`
   mapping data keys (e.g., `orderTime`, `phone`) to realistic sample values for
   design-time preview.

4. **Registry**: Update `fieldRegistry.ts`:
   - Register new types with `toInlineHTML` implementations
   - Unregister removed types
   - Add `resolveFieldValue(key, data?)` that checks injected data first, then mock data,
     falling back to the raw key string

5. **Store**: Update `createDefaultTemplate()` to use new field types. Existing localStorage
   data with old type names needs migration logic in `useLocalStorage.ts` (check `version`
   field, map old type names to new ones).

6. **Components**: Create new FieldRenderers and PropertyEditors. Update `rendererMap` in
   PreviewPanel and `editorMap` in PropertyPanel.

7. **Tests**: Update existing tests that reference old type names. Add new tests for each
   new field type.

**Parameter injection pattern**: For fields that accept runtime data (KV, MaskedKV, QRCode):
- Each field has a `valueKey` prop that maps to a `mockDataSources` key
- `resolveFieldValue(valueKey, data?)` resolves: `data[valueKey]` → `mockDataSources[valueKey]` → raw key
- `generatePrintHTML(layout, width, data?)` accepts optional `FieldValueData` for print-time injection
- Design-time always uses mock data; print-time can override with real data
- `valueKey`/`contentKey` are **developer-only config** — set via `business-fields.ts` defaultProps,
  NOT exposed in PropertyEditor UI. See `hide-dev-config-from-ui` skill for the removal pattern.

**Masking pattern** (for MaskedKV):
- `maskValue(value)`: preserve first 3 + last 4 chars, replace middle with `*`
- Values < 8 chars return as-is
- Masking is a toggle (`masked: boolean`) in the field props

## Anti-Patterns

- ❌ Rewriting existing tasks.md from scratch (loses completion state)
- ❌ Renumbering existing FRs or tasks (breaks references)
- ❌ Modifying existing tests that were passing (unless the new
  feature genuinely changes existing behavior)
- ❌ Adding new features to existing component files without
  clear necessity (prefer new files)
- ❌ Forgetting to update the task count in the header
- ❌ Not running existing tests after implementation
- ❌ Leaving old type names in the `FieldType` union "for compatibility" —
  remove them so compile errors force complete migration
- ❌ Hardcoding mock values in renderers instead of using the centralized
  `mockDataSources` map — this prevents real data injection at print time
