<script setup lang="ts">
import type { LayoutItem } from '../../typings';
import { resolveFieldValue } from '../../utils/fieldRegistry';

defineProps<{
  item: LayoutItem;
  selected: boolean;
}>();

defineEmits<{
  select: [];
}>();
</script>

<template>
  <div
    class="kvlist-field"
    :class="{ selected }"
    @click="$emit('select')"
  >
    <div
      v-for="(kvItem, i) in (item.props.items || [])"
      :key="i"
      class="kvlist-row"
    >
      <span class="kvlist-label">{{ kvItem.label || '字段' }}:</span>
      <span class="kvlist-value">{{ resolveFieldValue(kvItem.valueKey) }}</span>
    </div>
    <p v-if="!item.props.items || item.props.items.length === 0" class="kvlist-empty">
      暂无 KV 数据项
    </p>
  </div>
</template>

<style scoped>
.kvlist-field {
  padding: 4px 8px;
  cursor: pointer;
}

.kvlist-field.selected {
  outline: 2px solid #2196f3;
  outline-offset: 2px;
}

.kvlist-row {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #333;
  padding: 2px 0;
}

.kvlist-label {
  color: #666;
}

.kvlist-value {
  color: #000;
}

.kvlist-empty {
  color: #999;
  font-size: 12px;
  text-align: center;
}
</style>
