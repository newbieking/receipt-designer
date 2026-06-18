<script setup lang="ts">
import type { LayoutItem } from '../../typings';
import RadioGroup from '../common/RadioGroup.vue';
import SwitchToggle from '../common/SwitchToggle.vue';

defineProps<{
  item: LayoutItem;
}>();

const emit = defineEmits<{
  update: [props: Record<string, any>];
  delete: [];
}>();

function update(key: string, value: any) {
  emit('update', { [key]: value });
}

const fontSizeOptions = [
  { value: 12, label: '正常' },
  { value: 16, label: '中号' },
  { value: 20, label: '大' },
  { value: 24, label: '加大' }
];

const colorOptions = [
  { value: '#000000', label: '黑色' },
  { value: '#ff0000', label: '红色' }
];

const alignOptions = [
  { value: 'left', label: '左' },
  { value: 'center', label: '中' },
  { value: 'right', label: '右' }
];
</script>

<template>
  <div class="editor">
    <label class="field">
      <span class="label">标签</span>
      <input type="text" :value="item.props.label" @input="update('label', ($event.target as HTMLInputElement).value)">
    </label>
    <switch-toggle label="脱敏展示" :model-value="item.props.masked" @update:model-value="update('masked', $event)" />
    <radio-group label="字号" :model-value="item.props.fontSize" :options="fontSizeOptions" @update:model-value="update('fontSize', $event)" />
    <radio-group label="颜色" :model-value="item.props.color" :options="colorOptions" @update:model-value="update('color', $event)" />
    <radio-group label="对齐方式" :model-value="item.props.align" :options="alignOptions" @update:model-value="update('align', $event)" />
    <switch-toggle label="加粗" :model-value="item.props.bold" @update:model-value="update('bold', $event)" />
    <switch-toggle label="反转底色" :model-value="item.props.inverseColor" @update:model-value="update('inverseColor', $event)" />
    <label class="field">
      <span class="label">上边距 (px)</span>
      <input type="number" :value="item.props.marginTop" min="0" max="100" @input="update('marginTop', Number(($event.target as HTMLInputElement).value))">
    </label>
    <label class="field">
      <span class="label">下边距 (px)</span>
      <input type="number" :value="item.props.marginBottom" min="0" max="100" @input="update('marginBottom', Number(($event.target as HTMLInputElement).value))">
    </label>
    <button class="btn-delete" @click="$emit('delete')">
      删除该行
    </button>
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

.btn-delete {
  padding: 8px;
  background: #ffebee;
  color: #e53935;
  border: 1px solid #ffcdd2;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
  margin-top: 4px;
}

.btn-delete:hover {
  background: #ffcdd2;
}
</style>
