<script setup lang="ts">
import type { LayoutItem } from '@/types'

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
    class="toggle-field"
    :class="{ selected }"
    @click="$emit('select')"
  >
    <span class="toggle-label">{{ item.props.label || '字段' }}</span>
    <span class="toggle-value">***</span>
  </div>
</template>

<style scoped>
.toggle-field {
  padding: 4px 8px;
  cursor: pointer;
  font-size: 12px;
  color: #333;
  display: flex;
  justify-content: space-between;
}

.toggle-field.selected {
  outline: 2px solid #2196f3;
  outline-offset: 2px;
}

.toggle-label {
  color: #666;
}

.toggle-value {
  color: #000;
}
</style>
