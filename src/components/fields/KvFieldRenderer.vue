<script setup lang="ts">
import type { LayoutItem } from '@designer/types'
import { resolveFieldValue } from '@designer/utils/fieldRegistry'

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
    class="kv-field"
    :class="{ selected }"
    :style="{
      fontSize: item.props.fontSize + 'px',
      color: item.props.inverseColor ? '#ffffff' : item.props.color,
      backgroundColor: item.props.inverseColor ? item.props.color : 'transparent',
      textAlign: item.props.align,
      fontWeight: item.props.bold ? 'bold' : 'normal',
      marginTop: item.props.marginTop + 'px',
      marginBottom: item.props.marginBottom + 'px',
      padding: item.props.inverseColor ? '2px 4px' : '0',
    }"
    @click="$emit('select')"
  >
    <span class="kv-label">{{ item.props.label || '字段' }}:</span>
    <span class="kv-value">{{ resolveFieldValue(item.props.valueKey) }}</span>
  </div>
</template>

<style scoped>
.kv-field {
  padding: 4px 8px;
  cursor: pointer;
  min-height: 20px;
  word-break: break-all;
}

.kv-field.selected {
  outline: 2px solid #2196f3;
  outline-offset: 2px;
}

.kv-label {
  margin-right: 4px;
}
</style>
