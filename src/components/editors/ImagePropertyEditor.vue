<script setup lang="ts">
import type { LayoutItem } from '@/types'

const props = defineProps<{
  item: LayoutItem
}>()

const emit = defineEmits<{
  update: [props: Record<string, any>]
}>()

function update(key: string, value: any) {
  emit('update', { [key]: value })
}
</script>

<template>
  <div class="editor">
    <label class="field">
      <span class="label">图片地址 (URL 或 Base64)</span>
      <input type="text" :value="item.props.src" @input="update('src', ($event.target as HTMLInputElement).value)" placeholder="https://... 或 data:image/..." />
    </label>
    <label class="field">
      <span class="label">宽度 (px)</span>
      <input type="number" :value="item.props.width" min="10" max="300" @input="update('width', Number(($event.target as HTMLInputElement).value))" />
    </label>
    <label class="field">
      <span class="label">高度 (px)</span>
      <input type="number" :value="item.props.height" min="10" max="300" @input="update('height', Number(($event.target as HTMLInputElement).value))" />
    </label>
  </div>
</template>

<style scoped>
.editor {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.label {
  font-size: 12px;
  color: #666;
  font-weight: 500;
}

input {
  padding: 6px 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 13px;
}
</style>
