<script setup lang="ts">
import type { LayoutItem } from '@/types'

const props = defineProps<{
  item: LayoutItem
}>()

const emit = defineEmits<{
  update: [props: Record<string, any>]
  delete: []
}>()

interface TableColumn {
  key: string
  label: string
  visible: boolean
}

const defaultColumns: TableColumn[] = [
  { key: 'name', label: '品项', visible: true },
  { key: 'price', label: '单价', visible: true },
  { key: 'quantity', label: '数量', visible: true },
  { key: 'subtotal', label: '小计', visible: true },
  { key: 'discountPrice', label: '优惠价', visible: true },
  { key: 'memberPrice', label: '会员价', visible: true },
]

function getColumns(): TableColumn[] {
  if (props.item.props.columns && Array.isArray(props.item.props.columns)) {
    return props.item.props.columns
  }
  return defaultColumns
}

function toggleColumn(index: number) {
  const columns = [...getColumns()]
  columns[index] = { ...columns[index], visible: !columns[index].visible }
  emit('update', { columns })
}

function moveColumn(index: number, direction: number) {
  const columns = [...getColumns()]
  const toIndex = index + direction
  if (toIndex < 0 || toIndex >= columns.length) return
  const temp = columns[index]
  columns[index] = columns[toIndex]
  columns[toIndex] = temp
  emit('update', { columns })
}

function update(key: string, value: any) {
  emit('update', { [key]: value })
}
</script>

<template>
  <div class="editor">
    <label class="field">
      <span class="label">显示表头</span>
      <input type="checkbox" :checked="item.props.showHeader !== false" @change="update('showHeader', ($event.target as HTMLInputElement).checked)" />
    </label>
    <label class="field">
      <span class="label">附加信息（缩进品名列）</span>
      <input type="checkbox" :checked="item.props.isExtraInfo === true" @change="update('isExtraInfo', ($event.target as HTMLInputElement).checked)" />
    </label>
    <div class="columns-section">
      <span class="label">列配置</span>
      <div v-for="(col, index) in getColumns()" :key="col.key" class="column-row">
        <input type="checkbox" :checked="col.visible" @change="toggleColumn(index)" />
        <span class="column-name" :class="{ hidden: !col.visible }">{{ col.label }}</span>
        <div class="column-actions">
          <button :disabled="index === 0" @click="moveColumn(index, -1)">↑</button>
          <button :disabled="index === getColumns().length - 1" @click="moveColumn(index, 1)">↓</button>
        </div>
      </div>
    </div>
    <button class="btn-delete" @click="$emit('delete')">删除该行</button>
  </div>
</template>

<style scoped>
.editor { display: flex; flex-direction: column; gap: 12px; }
.field { display: flex; align-items: center; gap: 8px; }
.label { font-size: 12px; color: #666; font-weight: 500; }
.columns-section { display: flex; flex-direction: column; gap: 8px; }
.column-row { display: flex; align-items: center; gap: 8px; padding: 4px 8px; background: #f8f8f8; border-radius: 4px; }
.column-name { flex: 1; font-size: 13px; }
.column-name.hidden { text-decoration: line-through; color: #999; }
.column-actions { display: flex; gap: 2px; }
.column-actions button { padding: 2px 6px; border: 1px solid #ddd; border-radius: 3px; background: #fff; cursor: pointer; font-size: 12px; }
.column-actions button:disabled { opacity: 0.3; cursor: not-allowed; }
input[type='checkbox'] { width: 16px; height: 16px; }
.btn-delete { padding: 8px; background: #ffebee; color: #e53935; border: 1px solid #ffcdd2; border-radius: 4px; cursor: pointer; font-size: 13px; margin-top: 4px; }
.btn-delete:hover { background: #ffcdd2; }
</style>
