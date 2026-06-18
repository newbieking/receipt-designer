<script setup lang="ts">
import type { LayoutItem } from '../../typings';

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
    class="text-field"
    :class="{ selected, 'inverse-color': item.props.inverseColor }"
    :style="{
      fontSize: `${item.props.fontSize}px`,
      color: item.props.inverseColor ? '#ffffff' : item.props.color,
      backgroundColor: item.props.inverseColor ? item.props.color : 'transparent',
      textAlign: item.props.align,
      fontWeight: item.props.bold ? 'bold' : 'normal',
      marginTop: `${item.props.marginTop}px`,
      marginBottom: `${item.props.marginBottom}px`,
      padding: item.props.inverseColor ? '2px 4px' : '0'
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
