---
name: hide-dev-config-from-ui
description: Hide developer-only configuration (data bindings, API keys, internal mappings) from end-user UI while keeping them functional in the data flow — involves schema cleanup, editor component edits, and dead CSS/import removal.
source: auto-skill
extracted_at: '2026-06-16T08:41:51.548Z'
---

## When to Use

When a configuration field (e.g., `valueKey`, `contentKey`, `apiKey`, `endpoint`) is:
- **Developer-facing**: set once via code/config, not meant for end-user interaction
- **Still functional**: must remain in `defaultProps`, store, and rendering pipeline
- **Exposed in UI by mistake**: visible as a dropdown/input in PropertyEditor components

## Procedure

### Step 1 — Remove from Schema Definition

Remove the field entry from the schema array (e.g., `fieldSchemas` in `field-config.ts`).

```diff
  kv: [
    { key: 'label', label: '标签', type: 'text', default: '字段' },
-   { key: 'valueKey', label: '数据源', type: 'select', options: [], default: '' },
    { key: 'fontSize', label: '字号', ... },
```

**Do NOT remove from `fieldDefaults`** — the default value is still needed for new instances.

### Step 2 — Remove from PropertyEditor Components

For each PropertyEditor that renders the dev-only field:

1. Remove the `<select>` / `<input>` element and its wrapping `<label>`
2. Remove any preview display tied to that field (e.g., `预览: {{ resolveFieldValue(...) }}`)
3. Remove unused imports (`mockDataSources`, `resolveFieldValue`, `maskValue`, etc.)
4. Remove unused reactive state (`dataSourceKeys`, etc.)

**Files touched in this project** (4 editors):
- `KvPropertyEditor.vue` — removed valueKey select + preview
- `MaskedKvPropertyEditor.vue` — removed valueKey select + preview + maskValue import
- `QRCodePropertyEditor.vue` — removed contentKey select
- `KvListPropertyEditor.vue` — removed per-item valueKey select

### Step 3 — Clean Up Dead CSS

After removing template elements, check for orphaned CSS classes:
- `.preview-value` — often left behind after removing preview `<p>` elements
- `.item-value-select` — left behind after removing `<select>` in list editors

### Step 4 — Verify Data Flow Unchanged

The following must NOT be modified:
- **`fieldDefaults`** — still provides default `valueKey`/`contentKey` for new fields
- **`business-fields.ts`** — developer config, the source of truth for bindings
- **`fieldRegistry.ts`** — `resolveFieldValue()` and `toInlineHTML()` still use the props
- **FieldRenderer components** — preview still reads `item.props.valueKey` via `resolveFieldValue`
- **`mockDataSources`** — still used by renderers for design-time preview

### Step 5 — Type Check

Run `vue-tsc --noEmit` to verify no TypeScript errors from removed imports.

## Key Principle

> The data flow is: `business-fields.ts (dev config)` → `defaultProps` → `store` → `renderer/print`.
> The UI editor is just one consumer. Removing the editor UI does not break the pipeline.

## Anti-Patterns

- ❌ Removing from `fieldDefaults` — breaks new field creation
- ❌ Removing from `business-fields.ts` — that IS the developer config
- ❌ Removing `resolveFieldValue` from fieldRegistry — still needed by renderers and print
- ❌ Leaving dead imports (`mockDataSources`) in editors after removing their usage
- ❌ Leaving dead CSS classes (`.preview-value`, `.item-value-select`) after removing template elements
