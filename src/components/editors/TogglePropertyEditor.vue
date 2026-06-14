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
      <span class="label">标签</span>
      <input type="text" :value="item.props.label" @input="update('label', ($event.target as HTMLInputElement).value)" />
    </label>
    <label class="field">
      <span class="label">显示</span>
      <input type="checkbox" :checked="item.visible" @change="update('visible', ($event.target as HTMLInputElement).checked)" />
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

input[type='checkbox'] {
  width: 18px;
  height: 18px;
  align-self: flex-start;
}
</style>
