<script setup lang="ts">
import type { LayoutItem } from '@/types'
import { resolveFieldValue } from '@/utils/fieldRegistry'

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
    class="qrcode-field"
    :class="{ selected }"
    @click="$emit('select')"
  >
    <div
      class="qr-placeholder"
      :style="{ width: item.props.size + 'px', height: item.props.size + 'px' }"
    >
      <div class="qr-pattern">
        <div class="qr-corner tl"></div>
        <div class="qr-corner tr"></div>
        <div class="qr-corner bl"></div>
        <div class="qr-dots"></div>
      </div>
      <span class="qr-label">{{ resolveFieldValue(item.props.contentKey) }}</span>
    </div>
  </div>
</template>

<style scoped>
.qrcode-field {
  padding: 4px 8px;
  cursor: pointer;
  text-align: center;
}

.qrcode-field.selected {
  outline: 2px solid #2196f3;
  outline-offset: 2px;
}

.qr-placeholder {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  border: 1px solid #ccc;
  background: #f9f9f9;
  padding: 4px;
  margin: 0 auto;
}

.qr-pattern {
  position: relative;
  width: 80%;
  height: 80%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.qr-corner {
  position: absolute;
  width: 6px;
  height: 6px;
  border: 2px solid #000;
}

.qr-corner.tl { top: 0; left: 0; border-right: none; border-bottom: none; }
.qr-corner.tr { top: 0; right: 0; border-left: none; border-bottom: none; }
.qr-corner.bl { bottom: 0; left: 0; border-right: none; border-top: none; }

.qr-dots {
  width: 60%;
  height: 60%;
  background: repeating-conic-gradient(#000 0% 25%, transparent 0% 50%) 0 0 / 4px 4px;
}

.qr-label {
  font-size: 8px;
  color: #666;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
