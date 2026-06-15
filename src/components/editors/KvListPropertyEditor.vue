<script setup lang="ts">
import type { LayoutItem } from '@/types'
import { mockDataSources } from '@/types/mock-data'

const props = defineProps<{
  item: LayoutItem
}>()

const emit = defineEmits<{
  update: [props: Record<string, any>]
  delete: []
}>()

const dataSourceKeys = Object.keys(mockDataSources)

interface KvListItem {
  label: string
  valueKey: string
}

function getItems(): KvListItem[] {
  return Array.isArray(props.item.props.items) ? props.item.props.items : []
}

function addItem() {
  const items = [...getItems(), { label: '新字段', valueKey: '' }]
  emit('update', { items })
}

function removeItem(index: number) {
  const items = [...getItems()]
  items.splice(index, 1)
  emit('update', { items })
}

function updateItem(index: number, field: string, value: string) {
  const items = [...getItems()]
  items[index] = { ...items[index], [field]: value }
  emit('update', { items })
}

function moveItem(index: number, direction: number) {
  const items = [...getItems()]
  const toIndex = index + direction
  if (toIndex < 0 || toIndex >= items.length) return
  const temp = items[index]
  items[index] = items[toIndex]
  items[toIndex] = temp
  emit('update', { items })
}
</script>

<template>
  <div class="editor">
    <div class="items-section">
      <span class="label">KV 数据项</span>
      <div v-for="(kvItem, index) in getItems()" :key="index" class="item-row">
        <input
          type="text"
          :value="kvItem.label"
          placeholder="标签"
          class="item-label-input"
          @input="updateItem(index, 'label', ($event.target as HTMLInputElement).value)"
        />
        <select
          :value="kvItem.valueKey"
          class="item-value-select"
          @change="updateItem(index, 'valueKey', ($event.target as HTMLSelectElement).value)"
        >
          <option value="">-- 数据源 --</option>
          <option v-for="key in dataSourceKeys" :key="key" :value="key">{{ key }}</option>
        </select>
        <div class="item-actions">
          <button :disabled="index === 0" @click="moveItem(index, -1)">↑</button>
          <button :disabled="index === getItems().length - 1" @click="moveItem(index, 1)">↓</button>
          <button class="btn-remove" @click="removeItem(index)">×</button>
        </div>
      </div>
      <button class="btn-add" @click="addItem">+ 添加项</button>
    </div>
    <button class="btn-delete" @click="$emit('delete')">删除该行</button>
  </div>
</template>

<style scoped>
.editor { display: flex; flex-direction: column; gap: 12px; }
.label { font-size: 12px; color: #666; font-weight: 500; }
.items-section { display: flex; flex-direction: column; gap: 8px; }
.item-row { display: flex; align-items: center; gap: 4px; padding: 4px; background: #f8f8f8; border-radius: 4px; }
.item-label-input { flex: 1; padding: 4px 6px; border: 1px solid #ddd; border-radius: 3px; font-size: 12px; }
.item-value-select { flex: 1; padding: 4px 6px; border: 1px solid #ddd; border-radius: 3px; font-size: 12px; }
.item-actions { display: flex; gap: 2px; }
.item-actions button { padding: 2px 6px; border: 1px solid #ddd; border-radius: 3px; background: #fff; cursor: pointer; font-size: 12px; }
.item-actions button:disabled { opacity: 0.3; cursor: not-allowed; }
.btn-remove { color: #e53935 !important; }
.btn-add { padding: 6px; border: 1px dashed #2196f3; border-radius: 4px; background: #e3f2fd; color: #2196f3; cursor: pointer; font-size: 12px; }
.btn-add:hover { background: #bbdefb; }
.btn-delete { padding: 8px; background: #ffebee; color: #e53935; border: 1px solid #ffcdd2; border-radius: 4px; cursor: pointer; font-size: 13px; margin-top: 4px; }
.btn-delete:hover { background: #ffcdd2; }
</style>
