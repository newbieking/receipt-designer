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
    class="divider-field"
    :class="{ selected }"
    :style="{
      marginTop: `${item.props.marginTop}px`,
      marginBottom: `${item.props.marginBottom}px`
    }"
    @click="$emit('select')"
  >
    <hr
      :style="{
        borderTopWidth: `${item.props.lineWidth}px`,
        borderTopColor: item.props.lineColor,
        borderTopStyle: item.props.lineStyle,
        margin: 0
      }"
    >
  </div>
</template>

<style scoped>
.divider-field {
  padding: 4px 8px;
  cursor: pointer;
}

.divider-field.selected {
  outline: 2px solid #2196f3;
  outline-offset: 2px;
}
</style>
