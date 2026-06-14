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
      <span class="label">文本内容</span>
      <textarea :value="item.props.content" @input="update('content', ($event.target as HTMLTextAreaElement).value)" rows="3" />
    </label>
    <label class="field">
      <span class="label">字号</span>
      <input type="number" :value="item.props.fontSize" min="8" max="72" @input="update('fontSize', Number(($event.target as HTMLInputElement).value))" />
    </label>
    <label class="field">
      <span class="label">颜色</span>
      <input type="color" :value="item.props.color" @input="update('color', ($event.target as HTMLInputElement).value)" />
    </label>
    <label class="field">
      <span class="label">对齐方式</span>
      <select :value="item.props.align" @change="update('align', ($event.target as HTMLSelectElement).value)">
        <option value="left">左对齐</option>
        <option value="center">居中</option>
        <option value="right">右对齐</option>
      </select>
    </label>
    <label class="field">
      <span class="label">加粗</span>
      <input type="checkbox" :checked="item.props.bold" @change="update('bold', ($event.target as HTMLInputElement).checked)" />
    </label>
    <label class="field">
      <span class="label">上边距 (px)</span>
      <input type="number" :value="item.props.marginTop" min="0" max="100" @input="update('marginTop', Number(($event.target as HTMLInputElement).value))" />
    </label>
    <label class="field">
      <span class="label">下边距 (px)</span>
      <input type="number" :value="item.props.marginBottom" min="0" max="100" @input="update('marginBottom', Number(($event.target as HTMLInputElement).value))" />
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

input,
select,
textarea {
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
