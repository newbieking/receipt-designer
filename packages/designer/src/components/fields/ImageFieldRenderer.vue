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
    class="image-field"
    :class="{ selected }"
    @click="$emit('select')"
  >
    <img
      v-if="item.props.src"
      :src="item.props.src"
      :style="{ width: `${item.props.width}px`, height: `${item.props.height}px` }"
      alt="图片"
    >
    <div
      v-else
      class="placeholder"
      :style="{ width: `${item.props.width}px`, height: `${item.props.height}px` }"
    >
      🖼️ 图片
    </div>
  </div>
</template>

<style scoped>
.image-field {
  padding: 4px 8px;
  cursor: pointer;
  text-align: center;
}

.image-field.selected {
  outline: 2px solid #2196f3;
  outline-offset: 2px;
}

.placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f0f0f0;
  border: 1px dashed #ccc;
  color: #999;
  font-size: 12px;
  margin: 0 auto;
}
</style>
