<script setup lang="ts">
import { useDragAndDrop } from '@/composables/useDragAndDrop'

const { isDragging, guideLineTop } = useDragAndDrop()
</script>

<template>
  <div
    v-if="isDragging && guideLineTop !== null"
    class="drag-guide-line"
    :style="{ top: guideLineTop + 'px' }"
  />
</template>

<style scoped>
.drag-guide-line {
  position: absolute;
  left: 10%;
  width: 80%;
  height: 0;
  border-top: 2px dashed #2196f3;
  pointer-events: none;
  z-index: 10;
}
</style>
