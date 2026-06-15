<script setup lang="ts">
import type { LayoutItem } from '@/types'
import { mockDataSources } from '@/types/mock-data'
import { resolveFieldValue } from '@/utils/fieldRegistry'
import { maskValue } from '@/utils/maskUtils'

const props = defineProps<{
  item: LayoutItem
}>()

const emit = defineEmits<{
  update: [props: Record<string, any>]
  delete: []
}>()

const dataSourceKeys = Object.keys(mockDataSources)

function update(key: string, value: any) {
  emit('update', { [key]: value })
}

function getPreview(): string {
  const raw = resolveFieldValue(props.item.props.valueKey)
  if (props.item.props.masked) return maskValue(raw)
  return raw
}
</script>

<template>
  <div class="editor">
    <label class="field">
      <span class="label">标签</span>
      <input type="text" :value="item.props.label" @input="update('label', ($event.target as HTMLInputElement).value)" />
    </label>
    <label class="field">
      <span class="label">数据源</span>
      <select :value="item.props.valueKey" @change="update('valueKey', ($event.target as HTMLSelectElement).value)">
        <option value="">-- 请选择 --</option>
        <option v-for="key in dataSourceKeys" :key="key" :value="key">{{ key }} ({{ mockDataSources[key] }})</option>
      </select>
    </label>
    <label class="field">
      <span class="label">脱敏展示</span>
      <input type="checkbox" :checked="item.props.masked" @change="update('masked', ($event.target as HTMLInputElement).checked)" />
    </label>
    <p v-if="item.props.valueKey" class="preview-value">
      预览: {{ getPreview() }}
    </p>
    <label class="field">
      <span class="label">字号</span>
      <select :value="item.props.fontSize" @change="update('fontSize', Number(($event.target as HTMLSelectElement).value))">
        <option :value="12">正常 (12px)</option>
        <option :value="16">中号 (16px)</option>
        <option :value="20">大 (20px)</option>
        <option :value="24">加大 (24px)</option>
      </select>
    </label>
    <label class="field">
      <span class="label">颜色</span>
      <select :value="item.props.color" @change="update('color', ($event.target as HTMLSelectElement).value)">
        <option value="#000000">黑色</option>
        <option value="#ff0000">红色</option>
      </select>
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
      <span class="label">反转底色</span>
      <input type="checkbox" :checked="item.props.inverseColor" @change="update('inverseColor', ($event.target as HTMLInputElement).checked)" />
    </label>
    <label class="field">
      <span class="label">上边距 (px)</span>
      <input type="number" :value="item.props.marginTop" min="0" max="100" @input="update('marginTop', Number(($event.target as HTMLInputElement).value))" />
    </label>
    <label class="field">
      <span class="label">下边距 (px)</span>
      <input type="number" :value="item.props.marginBottom" min="0" max="100" @input="update('marginBottom', Number(($event.target as HTMLInputElement).value))" />
    </label>
    <button class="btn-delete" @click="$emit('delete')">删除该行</button>
  </div>
</template>

<style scoped>
.editor { display: flex; flex-direction: column; gap: 12px; }
.field { display: flex; flex-direction: column; gap: 4px; }
.label { font-size: 12px; color: #666; font-weight: 500; }
.preview-value { font-size: 12px; color: #2196f3; margin: 0; padding: 4px 8px; background: #e3f2fd; border-radius: 4px; }
input, select { padding: 6px 8px; border: 1px solid #ddd; border-radius: 4px; font-size: 13px; }
input[type='checkbox'] { width: 18px; height: 18px; align-self: flex-start; }
.btn-delete { padding: 8px; background: #ffebee; color: #e53935; border: 1px solid #ffcdd2; border-radius: 4px; cursor: pointer; font-size: 13px; margin-top: 4px; }
.btn-delete:hover { background: #ffcdd2; }
</style>
