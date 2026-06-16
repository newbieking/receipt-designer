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
</script>

<template>
  <div
    class="item-list-field"
    :class="{ selected }"
    @click="$emit('select')"
  >
    <table>
      <thead v-if="item.props.showHeader !== false">
        <tr>
          <th class="col-name">品名</th>
          <th class="col-price">单价</th>
          <th class="col-qty">数量</th>
          <th class="col-subtotal">小计</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(row, i) in defaultMockItems" :key="i">
          <td class="col-name">{{ row.name }}</td>
          <td class="col-price">{{ row.price != null ? row.price.toFixed(2) : '' }}</td>
          <td class="col-qty">{{ row.quantity ?? '' }}</td>
          <td class="col-subtotal">{{ row.subtotal != null ? row.subtotal.toFixed(2) : '' }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.item-list-field {
  padding: 4px 8px;
  cursor: pointer;
}

.item-list-field.selected {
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
.col-qty,
.col-subtotal {
  text-align: right;
}
</style>
