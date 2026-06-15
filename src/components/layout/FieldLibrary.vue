<script setup lang="ts">
import { getBusinessFieldGroups } from '@/types/business-fields'
import type { BusinessFieldDef } from '@/types/business-fields'
import { useTemplateStore } from '@/stores/templateStore'
import { useDragAndDrop } from '@/composables/useDragAndDrop'

const store = useTemplateStore()
const { startLibraryDrag } = useDragAndDrop()
const businessGroups = getBusinessFieldGroups()

const typeIcons: Record<string, string> = {
  text: '📝',
  kv: '🔑',
  maskedKv: '🔒',
  divider: '➖',
  image: '🖼',
  qrcode: '⬜',
  table: '📋',
  kvList: '📊',
}

function onDragStart(event: DragEvent, field: BusinessFieldDef) {
  if (!event.dataTransfer) return
  event.dataTransfer.setData('application/field-type', field.type)
  event.dataTransfer.setData('application/business-props', JSON.stringify(field.defaultProps))
  startLibraryDrag(field.type, event)
  store.clearSelection()
}

function onDoubleClick(field: BusinessFieldDef) {
  store.addBusinessField(field.type, field.defaultProps)
}
</script>

<template>
  <div class="field-library">
    <h2 class="title">字段库</h2>
    <div v-for="group in businessGroups" :key="group.label" class="field-group">
      <h3 class="group-label">{{ group.label }}</h3>
      <ul class="field-list">
        <li
          v-for="field in group.fields"
          :key="field.key"
          class="field-item"
          draggable="true"
          @dragstart="onDragStart($event, field)"
          @dblclick="onDoubleClick(field)"
        >
          <span class="field-icon">{{ typeIcons[field.type] || '📄' }}</span>
          <span class="field-label">{{ field.label }}</span>
        </li>
      </ul>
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
  letter-spacing: 0.5px;
  margin-bottom: 8px;
  font-weight: 500;
}

.field-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.field-item {
  padding: 8px 12px;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  margin-bottom: 4px;
  cursor: grab;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}

.field-item:hover {
  background: #e3f2fd;
  border-color: #2196f3;
}

.field-item:active {
  cursor: grabbing;
  opacity: 0.7;
}

.field-icon {
  font-size: 14px;
  flex-shrink: 0;
}

.field-label {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
