---
name: editor-delete-button
description: Add a "删除该行" delete button to a PropertyEditor component — requires delete emit, button placement, and consistent CSS styling.
source: auto-skill
extracted_at: '2026-06-16T10:12:00.000Z'
---

## When to Use

When adding delete-field capability to a PropertyEditor component that lacks it. All editors rendered inside `PropertyPanel.vue` must support deletion via the `@delete` event.

## Procedure

### Step 1 — Add `delete` Emit

Add `delete: []` to the component's `defineEmits`:

```ts
const emit = defineEmits<{
  update: [props: Record<string, any>]
  delete: []   // ← add this
}>()
```

### Step 2 — Add Delete Button to Template

Place the button as the **last child** inside the root `.editor` div, after all property fields:

```html
    <button class="btn-delete" @click="$emit('delete')">删除该行</button>
  </div>
</template>
```

### Step 3 — Add Consistent CSS

Use the exact same style across all editors for visual consistency:

```css
.btn-delete { padding: 8px; background: #ffebee; color: #e53935; border: 1px solid #ffcdd2; border-radius: 4px; cursor: pointer; font-size: 13px; margin-top: 4px; }
.btn-delete:hover { background: #ffcdd2; }
```

### Step 4 — Verify PropertyPanel Integration

`PropertyPanel.vue` handles deletion via:

```html
<component :is="editorMap[type]" @delete="onFieldDelete" />
```

No changes needed in PropertyPanel — it already listens for `@delete` on all editors.

## Files Modified in This Project

| Editor | Status |
|--------|--------|
| TextPropertyEditor | ✅ already had delete |
| KvPropertyEditor | ✅ already had delete |
| MaskedKvPropertyEditor | ✅ already had delete |
| QRCodePropertyEditor | ✅ already had delete |
| TablePropertyEditor | ✅ already had delete |
| KvListPropertyEditor | ✅ already had delete |
| DishTablePropertyEditor | ✅ already had delete |
| DividerPropertyEditor | ✅ added delete |
| ImagePropertyEditor | ✅ added delete |

## Anti-Patterns

- ❌ Using different button text (always `删除该行`)
- ❌ Using different colors or sizing than the standard `.btn-delete` style
- ❌ Placing the button above other property fields
- ❌ Forgetting the `delete: []` emit — the button will fire but PropertyPanel won't catch it
