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
    class="text-field"
    :class="{ selected }"
    :style="{
      fontSize: item.props.fontSize + 'px',
      color: item.props.color,
      textAlign: item.props.align,
      fontWeight: item.props.bold ? 'bold' : 'normal',
      marginTop: item.props.marginTop + 'px',
      marginBottom: item.props.marginBottom + 'px',
    }"
    @click="$emit('select')"
  >
    {{ item.props.content }}
  </div>
</template>

<style scoped>
.text-field {
  padding: 4px 8px;
  cursor: pointer;
  min-height: 20px;
  word-break: break-all;
}

.text-field.selected {
  outline: 2px solid #2196f3;
  outline-offset: 2px;
}
</style>
