<script setup lang="ts">
import type { LayoutItem } from '../../typings';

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
</script>

<template>
  <div class="editor">
    <label class="field">
      <span class="label">线宽 (px)</span>
      <input type="number" :value="item.props.lineWidth" min="1" max="10" @input="update('lineWidth', Number(($event.target as HTMLInputElement).value))">
    </label>
    <label class="field">
      <span class="label">颜色</span>
      <input type="color" :value="item.props.lineColor" @input="update('lineColor', ($event.target as HTMLInputElement).value)">
    </label>
    <label class="field">
      <span class="label">线型</span>
      <select :value="item.props.lineStyle" @change="update('lineStyle', ($event.target as HTMLSelectElement).value)">
        <option value="solid">实线</option>
        <option value="dashed">虚线</option>
        <option value="dotted">点线</option>
      </select>
    </label>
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

input,
select {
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
