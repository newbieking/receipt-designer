<script setup lang="ts">
import type { LayoutItem } from '@ql/receipt-designer';
import { defaultMockItems } from '../mock-data';

defineProps<{
  item: LayoutItem;
  selected: boolean;
}>();

defineEmits<{
  select: [];
}>();

interface TableColumn {
  key: string;
  label: string;
  visible: boolean;
}

const defaultColumns: TableColumn[] = [
  { key: 'name', label: '品项', visible: true },
  { key: 'price', label: '单价', visible: true },
  { key: 'quantity', label: '数量', visible: true },
  { key: 'subtotal', label: '小计', visible: true },
  { key: 'discountPrice', label: '优惠价', visible: true },
  { key: 'memberPrice', label: '会员价', visible: true }
];

function getVisibleColumns(item: LayoutItem): TableColumn[] {
  const cols = Array.isArray(item.props.columns) && item.props.columns.length > 0
    ? item.props.columns
    : defaultColumns;
  return cols.filter((c: TableColumn) => c.visible !== false);
}
</script>

<template>
  <div
    class="dish-table-field"
    :class="{ selected }"
    @click="$emit('select')"
  >
    <table>
      <thead v-if="item.props.showHeader !== false">
        <tr>
          <th v-for="col in getVisibleColumns(item)" :key="col.key" :class="`col-${col.key}`">
            {{ col.label }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(row, i) in defaultMockItems" :key="i">
          <td
            v-for="col in getVisibleColumns(item)"
            :key="col.key"
            :class="[`col-${col.key}`, { 'extra-indent': col.key === 'name' && row.isExtra }]"
          >
            {{ typeof row[col.key as keyof typeof row] === 'number' ? (row[col.key as keyof typeof row] as number).toFixed(2) : row[col.key as keyof typeof row] }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.dish-table-field {
  padding: 4px 8px;
  cursor: pointer;
}

.dish-table-field.selected {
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
.col-subtotal,
.col-discountPrice,
.col-memberPrice {
  text-align: right;
}

.extra-indent {
  padding-left: 16px;
}
</style>
