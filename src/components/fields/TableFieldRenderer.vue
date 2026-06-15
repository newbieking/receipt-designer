<script setup lang="ts">
import type { LayoutItem } from '@/types'
import { defaultMockItems } from '@/types/mock-data'

defineProps<{
  item: LayoutItem
  selected: boolean
}>()

defineEmits<{
  select: []
}>()

function getVisibleColumns(item: LayoutItem) {
  const cols = Array.isArray(item.props.columns) && item.props.columns.length > 0
    ? item.props.columns
    : [
        { key: 'name', label: '品名', visible: true },
        { key: 'price', label: '单价', visible: true },
        { key: 'quantity', label: '数量', visible: true },
        { key: 'subtotal', label: '小计', visible: true },
      ]
  return cols.filter((c: any) => c.visible !== false)
}
</script>

<template>
  <div
    class="table-field"
    :class="{ selected }"
    @click="$emit('select')"
  >
    <table>
      <thead v-if="item.props.showHeader !== false">
        <tr>
          <th v-for="col in getVisibleColumns(item)" :key="col.key" :class="'col-' + col.key">
            {{ col.label }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(row, i) in defaultMockItems" :key="i">
          <td v-for="col in getVisibleColumns(item)" :key="col.key" :class="'col-' + col.key">
            {{ typeof row[col.key as keyof typeof row] === 'number' ? (row[col.key as keyof typeof row] as number).toFixed(2) : row[col.key as keyof typeof row] }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.table-field {
  padding: 4px 8px;
  cursor: pointer;
}

.table-field.selected {
  outline: 2px solid #2196f3;
  outline-offset: 2px;
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}

th,
td {
  padding: 2px 4px;
  border-bottom: 1px solid #eee;
}

th {
  border-bottom: 1px solid #333;
  font-weight: 600;
  text-align: left;
}

.col-price,
.col-quantity,
.col-subtotal {
  text-align: right;
}
</style>
