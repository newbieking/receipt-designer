<script setup lang="ts">
import { ref, watch, nextTick, computed } from 'vue'
import { NQrCode } from 'naive-ui'
import type { LayoutItem } from '@designer/types'
import { resolveFieldValue } from '@designer/utils/fieldRegistry'

const props = defineProps<{
  item: LayoutItem
  selected: boolean
}>()

defineEmits<{
  select: []
}>()

const dataUrl = ref('')
const generatorRef = ref<HTMLElement | null>(null)

const content = computed(() => resolveFieldValue(props.item.props.contentKey))
const size = computed(() => props.item.props.size || 40)

async function generate() {
  await nextTick()
  await nextTick()
  const el = generatorRef.value
  if (!el) return
  const canvas = el.querySelector('canvas')
  if (canvas) {
    dataUrl.value = canvas.toDataURL('image/png')
    props.item.props._qrDataUrl = dataUrl.value
  }
}

watch(
  () => [props.item.props.contentKey, props.item.props.size],
  () => { setTimeout(generate, 200) },
  { immediate: true },
)
</script>

<template>
  <div
    class="qrcode-field"
    :class="{ selected }"
    @click="$emit('select')"
  >
    <!-- Hidden NQrCode for canvas generation -->
    <div ref="generatorRef" class="qr-generator">
      <NQrCode :value="content" :size="size" />
    </div>
    <!-- Visible image -->
    <img v-if="dataUrl" :src="dataUrl" class="qr-img" :style="{ width: size + 'px', height: size + 'px' }" />
    <div v-else class="qr-placeholder" :style="{ width: size + 'px', height: size + 'px' }">二维码</div>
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

.qr-generator {
  position: absolute;
  left: -9999px;
  top: -9999px;
  pointer-events: none;
  visibility: hidden;
}

.qr-img {
  display: block;
  margin: 0 auto;
}

.qr-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
  border: 1px solid #ccc;
  background: #f9f9f9;
  font-size: 10px;
  color: #999;
}
</style>
