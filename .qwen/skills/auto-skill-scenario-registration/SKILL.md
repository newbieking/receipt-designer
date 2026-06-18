---
name: scenario-registration
description: Separate generic template designer framework from business-specific scenarios using ScenarioProvider interface, provide/inject, and module-level singleton for utility functions.
source: auto-skill
extracted_at: '2026-06-18T05:30:00.000Z'
---

## When to Use

When a visual template designer needs to support multiple business domains (dining receipts, invoices, labels, etc.) and you want:
- Generic field types (text, kv, divider, image, qrcode, table) reusable across domains
- Business-specific field types (dishTable, invoiceTable) registered per scenario
- Business-specific mock data, field groups, default templates, renderers, editors
- Clean separation so adding a new scenario doesn't touch generic framework code
- Business scenarios defined by the HOST project, not bundled in the library

## Architecture

```
src/
  types/
    index.ts              # Generic types (FieldType=string, LayoutItem, PrintSettings)
    field-config.ts       # Generic field defaults/schema only
    scenario.ts           # ScenarioProvider interface
  scenarios/
    index.ts              # Framework: singleton + provide/inject + resolveFieldValue
  business/               # Business scenarios (defined by host, not library)
    dining/
      index.ts            # ScenarioProvider assembly
      field-types.ts      # dishTable registration
      business-fields.ts  # Business field groups
      mock-data.ts        # Mock data sources + items
      default-template.ts # Default layout
      components/
        DishTableFieldRenderer.vue
        DishTablePropertyEditor.vue
  utils/
    fieldRegistry.ts      # Generic field engine (re-exports resolveFieldValue)
  components/
    layout/
      PreviewPanel.vue    # rendererMap = {...base, ...getScenarioRendererMap()}
      PropertyPanel.vue   # editorMap = {...base, ...getScenarioEditorMap()}
      FieldLibrary.vue    # fieldGroups from getScenarioFieldGroups()
  stores/
    templateStore.ts      # defaultLayout from getActiveScenario()
  index.ts                # Framework API only (no business exports)
```

**Key**: `business/` directory contains scenario implementations. When embedding in a host project (e.g., ql-pms-pc monorepo), `business/` moves to the host's codebase. The library only exports framework code from `scenarios/index.ts` + `types/scenario.ts`.

## Step 1 — ScenarioProvider Interface

```ts
// src/types/scenario.ts
import type { Component } from 'vue'
import type { FieldValueData, LayoutItem } from './index'

export interface ScenarioFieldRegistration {
  type: string
  label: string
  defaultProps: Record<string, any>
  configSchema: any[]
  toInlineHTML: (props: Record<string, any>, data?: FieldValueData) => string
}

export interface BusinessFieldDef {
  key: string
  label: string
  type: string
  group: string
  defaultProps: Record<string, any>
}

export interface BusinessFieldGroup {
  label: string
  fields: BusinessFieldDef[]
}

export interface ScenarioProvider {
  name: string
  fieldTypes: ScenarioFieldRegistration[]
  businessFieldGroups: BusinessFieldGroup[]
  mockDataSources: Record<string, string>
  defaultMockItems: any[]
  rendererMap: Record<string, Component>
  editorMap: Record<string, Component>
  createDefaultLayout: () => LayoutItem[]
}
```

## Step 2 — Singleton + provide/inject

```ts
// src/scenarios/index.ts
import { provide, inject, type Component } from 'vue'
import type { ScenarioProvider, BusinessFieldGroup, ScenarioFieldRegistration } from '@/types/scenario'
import type { LayoutItem, FieldValueData } from '@/types'

const SCENARIO_KEY = Symbol('scenario')

// Module-level singleton for use outside Vue component context (utils, print)
let activeScenario: ScenarioProvider | null = null

export function registerScenario(scenario: ScenarioProvider): void {
  activeScenario = scenario
}

export function getActiveScenario(): ScenarioProvider | null {
  return activeScenario
}

// Vue provide/inject for component tree
export function provideScenario(scenario: ScenarioProvider): void {
  activeScenario = scenario
  provide(SCENARIO_KEY, scenario)
}

export function useScenario(): ScenarioProvider {
  const s = inject<ScenarioProvider>(SCENARIO_KEY)
  if (!s) throw new Error('No ScenarioProvider found')
  return s
}

// resolveFieldValue uses singleton (works in utils outside component context)
export function resolveFieldValue(valueKey: string, data?: FieldValueData): string {
  if (data && data[valueKey] !== undefined) return String(data[valueKey])
  if (activeScenario && activeScenario.mockDataSources[valueKey]) return activeScenario.mockDataSources[valueKey]
  return valueKey || '***'
}

// Component helpers
export function getScenarioFieldGroups(): BusinessFieldGroup[] { return useScenario().businessFieldGroups }
export function getScenarioRendererMap(): Record<string, Component> { return useScenario().rendererMap }
export function getScenarioEditorMap(): Record<string, Component> { return useScenario().editorMap }
```

**Key**: `resolveFieldValue` uses the module-level `activeScenario` singleton, NOT `useScenario()` (which requires Vue component context). This allows `fieldRegistry.ts` utility functions to resolve values during print HTML generation.

## Step 3 — Generic FieldType = string

```ts
// src/types/index.ts
export type FieldType = string  // extensible, not a closed union
```

Generic `field-config.ts` only contains base types (text, kv, maskedKv, divider, image, qrcode, table, kvList). Business types (dishTable) are registered by the scenario.

## Step 4 — Scenario Assembly

```ts
// src/scenarios/dining/index.ts
import type { ScenarioProvider } from '@/types/scenario'
import { dishTableFieldType } from './field-types'
import { getBusinessFieldGroups } from './business-fields'
import { defaultMockItems, mockDataSources } from './mock-data'
import { createDiningDefaultLayout } from './default-template'
import DishTableFieldRenderer from './components/DishTableFieldRenderer.vue'
import DishTablePropertyEditor from './components/DishTablePropertyEditor.vue'

export const diningScenario: ScenarioProvider = {
  name: 'dining',
  fieldTypes: [dishTableFieldType],
  businessFieldGroups: getBusinessFieldGroups(),
  mockDataSources,
  defaultMockItems,
  rendererMap: { dishTable: DishTableFieldRenderer },
  editorMap: { dishTable: DishTablePropertyEditor },
  createDefaultLayout: createDiningDefaultLayout,
}
```

## Step 5 — Registration at Startup

**Option A: Host modifies main.ts (invasive)**
```ts
// src/main.ts
import { registerScenario } from './scenarios'
import { diningScenario } from './scenarios/dining'
import { registerField } from './utils/fieldRegistry'

registerScenario(diningScenario)  // sets singleton + mock data

for (const ft of diningScenario.fieldTypes) {
  registerField({ type: ft.type, label: ft.label, defaultProps: ft.defaultProps,
    configSchema: ft.configSchema, toInlineHTML: ft.toInlineHTML })
}
```

```vue
<!-- src/App.vue -->
<script setup>
import { provideScenario } from '@/scenarios'
import { diningScenario } from '@/scenarios/dining'
provideScenario(diningScenario)
</script>
```

**Option B: Self-initializing component (non-invasive, preferred for embedding)**

DesignerLayout handles registration internally via props — host does NOT modify main.ts:
```vue
<!-- Host page -->
<DesignerLayout :scenario="diningScenario" ref="ref" />
```

See `auto-skill-non-invasive-component-integration` for full pattern.

## Step 6 — Framework Merges Scenario Maps

```ts
// PreviewPanel.vue
import { getScenarioRendererMap } from '@/scenarios'

const rendererMap = {
  text: TextFieldRenderer, kv: KvFieldRenderer, /* ...all base types... */
  ...getScenarioRendererMap(),  // merges scenario renderers
}
```

```ts
// PropertyPanel.vue
const editorMap = {
  text: TextPropertyEditor, kv: KvPropertyEditor, /* ... */
  ...getScenarioEditorMap(),
}
```

```ts
// FieldLibrary.vue
const businessGroups = getScenarioFieldGroups()
```

```ts
// templateStore.ts
function createDefaultTemplate() {
  const scenario = getActiveScenario()
  const layout = scenario ? scenario.createDefaultLayout() : []
  // ...
}
```

## Adding a New Scenario

1. Create `src/scenarios/invoice/` directory
2. Implement `ScenarioProvider` with invoice-specific field types, mock data, groups
3. In `main.ts`: `registerScenario(invoiceScenario)` (replaces dining)
4. In `App.vue`: `provideScenario(invoiceScenario)`
5. No changes to generic framework code

## Anti-Patterns

- ❌ Hardcoding `dishTable` in `FieldType` union — use `string` type, register at runtime
- ❌ Importing `mockDataSources` directly in `fieldRegistry.ts` — use `resolveFieldValue` which reads from active scenario
- ❌ Hardcoding `DishTableFieldRenderer` in PreviewPanel's `rendererMap` — use `getScenarioRendererMap()`
- ❌ Using `useScenario()` in utility functions (outside Vue component context) — use `getActiveScenario()` singleton
- ❌ Business-specific defaults in `field-config.ts` — keep it generic, business defaults in scenario's `defaultProps`
