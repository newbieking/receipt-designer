---
name: business-component-layer
description: Restructure a generic component system into domain-specific business components with mock data, parameter binding, and a template registry — hiding base types from end users. Includes Scenario Provider pattern for full framework/business separation.
source: auto-skill
extracted_at: '2026-06-16T09:30:12.887Z'
---

# Business Component Layer

When a project has generic base component types (text, image, table, list, etc.) but end users
need domain-specific, pre-configured components (e.g., "店铺名称", "桌号", "应付信息"), apply
this layered architecture pattern.

## Problem

Users shouldn't need to understand base component internals (fontSize presets, valueKey bindings,
column configurations). They want to drag "桌号" onto a receipt and have it "just work" with
the right label, data binding, and formatting.

## Architecture

```
┌─────────────────────────────────────────────────┐
│  Business Field Layer (what users see)          │
│  "店铺名称", "桌号", "应付信息", "发票二维码"       │
│  → pre-configured type + props + data binding   │
├─────────────────────────────────────────────────┤
│  Base Component Layer (developer internals)     │
│  text, kv, maskedKv, table, kvList, qrcode...  │
│  → generic renderers, editors, toInlineHTML     │
├─────────────────────────────────────────────────┤
│  Data Layer                                     │
│  mockDataSources (design-time)                  │
│  FieldValueData (print-time injection)          │
└─────────────────────────────────────────────────┘
```

## Step 1: Define base component types

Create a `FieldType` union for abstract component primitives. Each type has:
- Default props schema
- Config schema (editor form definition)
- Renderer component (Vue SFC)
- Editor component (Vue SFC)
- `toInlineHTML(props, data?)` function for export

Base types are implementation details — they never appear in the user-facing field library.

## Step 2: Create mock data source

Define a centralized `mockDataSources: Record<string, string>` mapping data keys to realistic
sample values used during design-time preview.

```ts
export const mockDataSources: Record<string, string> = {
  tableNo: 'A08',
  phone: '13812341234',
  orderTime: '2026-06-15 12:30:45',
  totalAmount: '¥135.00',
  // ... grouped by business category
}
```

Create a `resolveFieldValue(valueKey, data?)` helper:
1. If `data` is provided and contains the key → use injected value (print-time)
2. Else if `mockDataSources` contains the key → use mock value (design-time)
3. Else → return the raw key or placeholder

## Step 3: Build business field template registry

Define `BusinessFieldDef` interface:

```ts
interface BusinessFieldDef {
  key: string          // unique identifier (e.g., 'storeName')
  label: string        // user-facing label (e.g., '店铺名称')
  type: FieldType      // base type it wraps
  group: string        // category (e.g., '基础信息', '结算信息')
  defaultProps: Record<string, any>  // pre-configured props
}
```

Group business fields by category:

```ts
const businessFields: BusinessFieldDef[] = [
  { key: 'storeName', label: '店铺名称', type: 'text', group: '基础信息',
    defaultProps: { content: '川味小馆', fontSize: 16, bold: true, align: 'center', ... } },
  { key: 'tableNo', label: '桌号', type: 'kv', group: '基础信息',
    defaultProps: { label: '桌号', valueKey: 'tableNo', fontSize: 12, ... } },
  { key: 'phone', label: '预定人电话', type: 'maskedKv', group: '基础信息',
    defaultProps: { label: '预定人电话', valueKey: 'phone', masked: true, ... } },
  // ... 30+ business fields across 5 categories
]
```

Export helper functions:
- `getBusinessFieldGroups()` — returns fields organized by category
- `getBusinessFieldDef(key)` — lookup by key

## Step 4: Update the field library component

Replace the base-type field library with the business field registry:

**Before** (base types visible to users):
```vue
<div v-for="field in [{ type: 'text', label: 'TEXT 文本' }, ...]">
  {{ field.label }}
</div>
```

**After** (business fields grouped by category):
```vue
<div v-for="group in getBusinessFieldGroups()" :key="group.label">
  <h3>{{ group.label }}</h3>
  <div v-for="field in group.fields" :key="field.key"
       draggable @dragstart="onDragStart($event, field)">
    {{ field.label }}
  </div>
</div>
```

## Step 5: Pass business props through drag-and-drop

When a business field is dragged, include its pre-configured props in the drag data:

```ts
function onDragStart(event: DragEvent, field: BusinessFieldDef) {
  event.dataTransfer.setData('application/field-type', field.type)
  event.dataTransfer.setData('application/business-props', JSON.stringify(field.defaultProps))
}
```

In the drop handler, prefer business props over generic defaults:

```ts
const businessProps = event.dataTransfer?.getData('application/business-props')
if (businessProps) {
  store.addBusinessField(fieldType, JSON.parse(businessProps), insertIndex)
} else {
  store.addField(fieldType, insertIndex)  // fallback for generic drops
}
```

## Step 6: Support print-time data injection

Extend `generatePrintHTML` to accept real data:

```ts
function generatePrintHTML(layout, receiptWidth, data?: FieldValueData)
```

Pass `data` through to each field's `toInlineHTML(props, data)`. The `resolveFieldValue`
function prioritizes injected data over mock data when both are present.

## Key Design Decisions

1. **Base types are internal** — users never see "TEXT" or "KV" in the field library
2. **Business fields are immutable templates** — dragging creates a copy with pre-configured props
3. **Mock data is centralized** — one source of truth for all design-time preview values
4. **Props are editable** — after placing a business field, users can still adjust individual properties
5. **Backward compatibility** — existing templates with old field types continue to work

## ScenarioProvider Implementation Pattern (Vue 3)

When the layered architecture needs to be formalized into a pluggable scenario system,
use the **ScenarioProvider** pattern with dual injection (provide/inject + module singleton).

### Interface Definition (`src/types/scenario.ts`)

```ts
import type { Component } from 'vue'

export interface ScenarioProvider {
  name: string
  fieldTypes: ScenarioFieldRegistration[]     // extended field types (e.g., dishTable)
  businessFieldGroups: BusinessFieldGroup[]   // field library data
  mockDataSources: Record<string, string>     // design-time preview data
  defaultMockItems: any[]                     // table preview rows
  rendererMap: Record<string, Component>      // type → FieldRenderer
  editorMap: Record<string, Component>        // type → PropertyEditor
  createDefaultLayout: () => LayoutItem[]     // new template default layout
}
```

### Dual Injection: Vue provide/inject + Module Singleton

Utility functions (`resolveFieldValue`, `toInlineHTML`) run outside Vue component context,
so provide/inject alone is insufficient. Use a **module-level singleton** as the primary
access path, with provide/inject for component-tree reactivity:

```ts
// src/scenarios/index.ts
let activeScenario: ScenarioProvider | null = null

export function registerScenario(s: ScenarioProvider) { activeScenario = s }

// Vue component use
export function provideScenario(s: ScenarioProvider) {
  activeScenario = s
  provide(SCENARIO_KEY, s)
}
export function useScenario(): ScenarioProvider { return inject(SCENARIO_KEY)! }

// Utility function use (no component context)
export function resolveFieldValue(key: string, data?: FieldValueData): string {
  if (data?.[key] !== undefined) return String(data[key])
  if (activeScenario?.mockDataSources[key]) return activeScenario.mockDataSources[key]
  return key || '***'
}
```

### Directory Structure

```
src/
  types/scenario.ts              # ScenarioProvider interface
  scenarios/
    index.ts                     # registerScenario, provideScenario, useScenario, resolveFieldValue
    dining/                      # first scenario implementation
      index.ts                   # assembles ScenarioProvider object
      field-types.ts             # dishTable registration + toInlineHTML
      business-fields.ts         # business field definitions
      mock-data.ts               # mock data sources + MockItem type
      default-template.ts        # default template layout
      components/
        DishTableFieldRenderer.vue
        DishTablePropertyEditor.vue
```

### Startup Registration (`main.ts`)

```ts
import { registerScenario } from './scenarios'
import { diningScenario } from './scenarios/dining'
import { registerField } from './utils/fieldRegistry'

// 1. Register scenario singleton (for resolveFieldValue)
registerScenario(diningScenario)

// 2. Register scenario field types with global registry
for (const ft of diningScenario.fieldTypes) {
  registerField({ type: ft.type, label: ft.label,
    defaultProps: ft.defaultProps, configSchema: ft.configSchema,
    toInlineHTML: ft.toInlineHTML })
}
```

### Framework Component Integration

Components merge base maps with scenario maps via spread:

```ts
// PreviewPanel.vue
import { getScenarioRendererMap } from '@/scenarios'
const rendererMap = {
  text: TextFieldRenderer, kv: KvFieldRenderer, /* ...base types... */
  ...getScenarioRendererMap(),  // scenario types injected here
}
```

Same pattern for `PropertyPanel.vue` (editorMap) and `FieldLibrary.vue` (fieldGroups).

### Template Store Integration

Extract default template creation to scenario:

```ts
function createDefaultTemplate(): ReceiptTemplate {
  const scenario = getActiveScenario()
  const layout = scenario ? scenario.createDefaultLayout() : []
  return { id: crypto.randomUUID(), name: '默认小票模板', layout, ... }
}
```

## Anti-Patterns to Avoid

- Don't make business fields a separate entity type — they ARE base type instances with pre-configured props
- Don't scatter mock data across individual components — centralize it
- Don't hardcode mock values in `toInlineHTML` — always resolve through the data pipeline
- Don't expose raw base types to end users in the field library
- ❌ Using only provide/inject for scenario data — utility functions outside component context
  cannot access inject(); always maintain a module-level singleton alongside provide/inject
- ❌ Hardcoding scenario field types in FieldType union — use `string` type and runtime registration
  so new scenarios don't require modifying core type definitions
- ❌ Importing scenario-specific components (e.g., DishTableFieldRenderer) in framework components
  (PreviewPanel, PropertyPanel) — always merge via `...getScenarioRendererMap()` spread
