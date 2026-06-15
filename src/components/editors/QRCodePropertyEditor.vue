<script setup lang="ts">
import type { LayoutItem } from '@/types'
import { mockDataSources } from '@/types/mock-data'

const props = defineProps<{
  item: LayoutItem
}>()

const emit = defineEmits<{
  update: [props: Record<string, any>]
  delete: []
}>()

const dataSourceKeys = Object.keys(mockDataSources)
const sizeOptions = [30, 40, 50, 60]

function update(key: string, value: any) {
  emit('update', { [key]: value })
}
</script>

<template>
  <div class="editor">
    <label class="field">
      <span class="label">尺寸</span>
      <select :value="item.props.size" @change="update('size', Number(($event.target as HTMLSelectElement).value))">
        <option v-for="s in sizeOptions" :key="s" :value="s">{{ s }}×{{ s }}</option>
      </select>
    </label>
    <label class="field">
      <span class="label">内容数据源</span>
      <select :value="item.props.contentKey" @change="update('contentKey', ($event.target as HTMLSelectElement).value)">
        <option value="">-- 请选择 --</option>
        <option v-for="key in dataSourceKeys" :key="key" :value="key">{{ key }} ({{ mockDataSources[key] }})</option>
      </select>
    </label>
    <button class="btn-delete" @click="$emit('delete')">删除该行</button>
  </div>
</template>

<style scoped>
.editor { display: flex; flex-direction: column; gap: 12px; }
.field { display: flex; flex-direction: column; gap: 4px; }
.label { font-size: 12px; color: #666; font-weight: 500; }
select { padding: 6px 8px; border: 1px solid #ddd; border-radius: 4px; font-size: 13px; }
.btn-delete { padding: 8px; background: #ffebee; color: #e53935; border: 1px solid #ffcdd2; border-radius: 4px; cursor: pointer; font-size: 13px; margin-top: 4px; }
.btn-delete:hover { background: #ffcdd2; }
</style>
