<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useDragAndDrop } from '@/composables/useDragAndDrop'
import { getFieldLabel } from '@/utils/fieldRegistry'

const props = defineProps<{
  zoom?: number
  insertRow?: number | null
}>()

const {
  isDragging,
  fieldType,
  isFromLibrary,
  insertCol,
  guideLineLeft,
  guideLineVertical,
  cursorX,
  cursorY,
} = useDragAndDrop()

const parentRect = ref<DOMRect | null>(null)

watch(isDragging, (dragging) => {
  if (dragging) {
    const el = document.querySelector('.receipt-preview')
    parentRect.value = el ? el.getBoundingClientRect() : null
  } else {
    parentRect.value = null
  }
})

const indicatorLabel = computed(() => {
  if (!isDragging.value) return ''
  if (isFromLibrary.value && fieldType.value) {
    return `放置「${getFieldLabel(fieldType.value)}」`
  }
  return '移动到此处'
})

const labelTop = computed(() => {
  if (!parentRect.value) return '50%'
  const z = props.zoom || 1
  const raw = (cursorY.value - parentRect.value.top) / z
  const clamped = Math.max(20, Math.min(raw, parentRect.value.height / z - 20))
  return clamped + 'px'
})

const labelOnLeft = computed(() => insertCol.value === 0)
</script>

<template>
  <!-- Vertical insert line (within-row positioning) -->
  <div
    v-if="isDragging && guideLineVertical && guideLineLeft !== null"
    class="guide-line guide-line-v"
    :style="{ left: (guideLineLeft / (zoom || 1)) + 'px' }"
  >
    <span
      v-if="labelOnLeft"
      class="guide-label"
      :style="{ top: labelTop, right: '8px', transform: 'translateY(-50%)' }"
    >{{ indicatorLabel }}</span>
    <span
      v-else
      class="guide-label"
      :style="{ top: labelTop, left: '8px', transform: 'translateY(-50%)' }"
    >{{ indicatorLabel }}</span>
  </div>
</template>

<style scoped>
/* ── Base guide line ─────────────────────────────── */
.guide-line {
  position: absolute;
  pointer-events: none;
  z-index: 10;
}

/* ── Vertical line ───────────────────────────────── */
.guide-line-v {
  top: 0;
  bottom: 0;
  width: 2px;
  background: rgba(33, 150, 243, 0.45);
  box-shadow: 0 0 4px rgba(33, 150, 243, 0.2);
  border-radius: 1px;
}

.guide-line-v::before,
.guide-line-v::after {
  content: '';
  position: absolute;
  left: 50%;
  width: 6px;
  height: 6px;
  background: rgba(33, 150, 243, 0.5);
  border-radius: 50%;
  transform: translateX(-50%);
}
.guide-line-v::before {
  top: -3px;
}
.guide-line-v::after {
  bottom: -3px;
}

/* ── Label ────────────────────────────────────────── */
.guide-label {
  position: absolute;
  font-size: 11px;
  font-weight: 500;
  color: #fff;
  background: rgba(25, 118, 210, 0.7);
  padding: 2px 8px;
  border-radius: 3px;
  line-height: 1.4;
  white-space: nowrap;
  pointer-events: none;
}
</style>
