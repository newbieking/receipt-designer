<script setup lang="ts">
import type { LayoutItem } from '@/types'
import { defaultMockItems } from '@/types/mock-data'

const props = defineProps<{
  item: LayoutItem
}>()

const emit = defineEmits<{
  update: [props: Record<string, any>]
}>()

interface SubField {
  key: string
  label: string
  visible: boolean
}

const defaultSubFields: SubField[] = [
  { key: 'name', label: '品名', visible: true },
  { key: 'price', label: '单价', visible: true },
  { key: 'quantity', label: '数量', visible: true },
  { key: 'subtotal', label: '小计', visible: true },
]

function getSubFields(): SubField[] {
  if (props.item.props.subFields && Array.isArray(props.item.props.subFields)) {
    return props.item.props.subFields
  }
  return defaultSubFields
}

function toggleSubField(index: number) {
  const subFields = [...getSubFields()]
  subFields[index] = { ...subFields[index], visible: !subFields[index].visible }
  emit('update', { subFields })
}

function moveSubField(fromIndex: number, direction: number) {
  const subFields = [...getSubFields()]
  const toIndex = fromIndex + direction
  if (toIndex < 0 || toIndex >= subFields.length) return
  const temp = subFields[fromIndex]
  subFields[fromIndex] = subFields[toIndex]
  subFields[toIndex] = temp
  emit('update', { subFields })
}

function updateShowHeader(value: boolean) {
  emit('update', { showHeader: value })
}
</script>

<template>
  <div class="editor">
    <label class="field">
      <span class="label">显示表头</span>
      <input type="checkbox" :checked="item.props.showHeader !== false" @change="updateShowHeader(($event.target as HTMLInputElement).checked)" />
    </label>
    <div class="subfields-section">
      <span class="label">子字段配置</span>
      <div v-for="(sf, index) in getSubFields()" :key="sf.key" class="subfield-row">
        <input type="checkbox" :checked="sf.visible" @change="toggleSubField(index)" />
        <span class="subfield-name" :class="{ hidden: !sf.visible }">{{ sf.label }}</span>
        <div class="subfield-actions">
          <button :disabled="index === 0" @click="moveSubField(index, -1)">↑</button>
          <button :disabled="index === getSubFields().length - 1" @click="moveSubField(index, 1)">↓</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.editor {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.label {
  font-size: 12px;
  color: #666;
  font-weight: 500;
}

.subfields-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.subfield-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 8px;
  background: #f8f8f8;
  border-radius: 4px;
}

.subfield-name {
  flex: 1;
  font-size: 13px;
}

.subfield-name.hidden {
  text-decoration: line-through;
  color: #999;
}

.subfield-actions {
  display: flex;
  gap: 2px;
}

.subfield-actions button {
  padding: 2px 6px;
  border: 1px solid #ddd;
  border-radius: 3px;
  background: #fff;
  cursor: pointer;
  font-size: 12px;
}

.subfield-actions button:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

input[type='checkbox'] {
  width: 16px;
  height: 16px;
}
</style>
