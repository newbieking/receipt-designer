<script setup lang="ts">
import { useDragAndDrop } from '@/composables/useDragAndDrop'

defineProps<{
  zoom?: number
}>()

const { isDragging, guideLineTop, guideLineLeft, guideLineVertical } = useDragAndDrop()
</script>

<template>
  <div
    v-if="isDragging && guideLineVertical && guideLineLeft !== null"
    class="drag-guide-line-v"
    :style="{ left: (guideLineLeft / (zoom || 1)) + 'px' }"
  />
  <div
    v-else-if="isDragging && !guideLineVertical && guideLineTop !== null"
    class="drag-guide-line-h"
    :style="{ top: (guideLineTop / (zoom || 1)) + 'px' }"
  />
</template>

<style scoped>
.drag-guide-line-h {
  position: absolute;
  left: 10%;
  width: 80%;
  height: 0;
  border-top: 2px dashed #2196f3;
  pointer-events: none;
  z-index: 10;
}

.drag-guide-line-v {
  position: absolute;
  top: 0;
  width: 0;
  height: 100%;
  border-left: 2px dashed #2196f3;
  pointer-events: none;
  z-index: 10;
}
</style>
