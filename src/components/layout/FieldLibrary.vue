<script setup lang="ts">
import { useDragAndDrop } from '@/composables/useDragAndDrop'
import type { FieldType } from '@/types'

const { startLibraryDrag } = useDragAndDrop()

interface FieldGroup {
  label: string
  fields: { type: FieldType; label: string }[]
}

const fieldGroups: FieldGroup[] = [
  {
    label: '可编辑内容',
    fields: [
      { type: 'text', label: '文本' },
      { type: 'image', label: '图片' },
    ],
  },
  {
    label: '布局元素',
    fields: [{ type: 'divider', label: '分割线' }],
  },
  {
    label: '系统字段',
    fields: [{ type: 'toggle', label: '开关字段' }],
  },
  {
    label: '特殊区块',
    fields: [{ type: 'itemList', label: '商品列表' }],
  },
]

function onDragStart(type: FieldType, event: DragEvent) {
  startLibraryDrag(type, event)
}
</script>

<template>
  <div class="field-library">
    <h2 class="title">字段库</h2>
    <div v-for="group in fieldGroups" :key="group.label" class="field-group">
      <h3 class="group-label">{{ group.label }}</h3>
      <div
        v-for="field in group.fields"
        :key="field.type"
        class="field-item"
        draggable="true"
        @dragstart="onDragStart(field.type, $event)"
      >
        {{ field.label }}
      </div>
    </div>
  </div>
</template>

<style scoped>
.field-library {
  padding: 16px;
}

.title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 16px;
  color: #333;
}

.field-group {
  margin-bottom: 16px;
}

.group-label {
  font-size: 12px;
  color: #999;
  text-transform: uppercase;
  margin-bottom: 8px;
  letter-spacing: 0.5px;
}

.field-item {
  padding: 8px 12px;
  margin-bottom: 4px;
  background: #f8f8f8;
  border: 1px solid #e8e8e8;
  border-radius: 4px;
  cursor: grab;
  font-size: 14px;
  transition: background 0.15s;
}

.field-item:hover {
  background: #e8f4fd;
  border-color: #b3d9f2;
}

.field-item:active {
  cursor: grabbing;
}
</style>
