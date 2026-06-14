<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'
import { useTemplateStore } from '@/stores/templateStore'
import { useDragAndDrop } from '@/composables/useDragAndDrop'
import { generatePrintHTML } from '@/utils/generatePrintHTML'
import DragOverlay from '@/components/common/DragOverlay.vue'
import TextFieldRenderer from '@/components/fields/TextFieldRenderer.vue'
import DividerFieldRenderer from '@/components/fields/DividerFieldRenderer.vue'
import ToggleFieldRenderer from '@/components/fields/ToggleFieldRenderer.vue'
import ImageFieldRenderer from '@/components/fields/ImageFieldRenderer.vue'
import ItemListFieldRenderer from '@/components/fields/ItemListFieldRenderer.vue'

const store = useTemplateStore()
const {
  isDragging,
  handleDragOver,
  endDrag,
  cancelDrag,
  startReorderDrag,
} = useDragAndDrop()

const previewRef = useTemplateRef<HTMLElement>('previewRef')
let dragCounter = 0

function selectField(id: string) {
  store.selectField(id)
}

function clearSelection() {
  store.clearSelection()
}

function onDragEnter(event: DragEvent) {
  event.preventDefault()
  dragCounter++
}

function onDragOver(event: DragEvent) {
  event.preventDefault()
  if (!previewRef.value) return
  const containerRect = previewRef.value.getBoundingClientRect()
  const fieldEls = Array.from(previewRef.value.querySelectorAll('[data-field-index]')) as HTMLElement[]
  handleDragOver(containerRect, event.clientY, fieldEls)
}

function onDrop(event: DragEvent) {
  event.preventDefault()
  dragCounter = 0
  const result = endDrag()
  if (result.insertIndex === null) return

  if (result.isFromLibrary && result.fieldType) {
    store.addField(result.fieldType, result.insertIndex)
  } else if (!result.isFromLibrary && result.sourceIndex !== null && result.insertIndex !== null) {
    // Convert guide line insertIndex to actual reorder index
    // After removing source, indices shift for items after it
    const adjustedTo = result.insertIndex > result.sourceIndex
      ? result.insertIndex - 1
      : result.insertIndex
    if (adjustedTo !== result.sourceIndex) {
      store.moveField(result.sourceIndex, adjustedTo)
    }
  }
}

function onDragLeave(event: DragEvent) {
  event.preventDefault()
  dragCounter--
  if (dragCounter <= 0) {
    dragCounter = 0
    cancelDrag()
  }
}

function onFieldDragStart(index: number, event: DragEvent) {
  startReorderDrag(index, event)
}

function onFieldDragEnd() {
  dragCounter = 0
  cancelDrag()
}

const rendererMap = {
  text: TextFieldRenderer,
  divider: DividerFieldRenderer,
  toggle: ToggleFieldRenderer,
  image: ImageFieldRenderer,
  itemList: ItemListFieldRenderer,
}

const exportedHTML = ref<string | null>(null)

function exportHTML() {
  if (!store.activeTemplate) return
  exportedHTML.value = generatePrintHTML(
    store.activeLayout,
    store.activeTemplate.receiptWidth,
  )
}

function closeExport() {
  exportedHTML.value = null
}
</script>

<template>
  <div class="preview-panel">
    <div
      ref="previewRef"
      class="receipt-preview"
      :class="{ 'drag-active': isDragging }"
      @dragenter="onDragEnter"
      @dragover="onDragOver"
      @drop="onDrop"
      @dragleave="onDragLeave"
      @click.self="clearSelection"
    >
      <DragOverlay />
      <template v-if="store.activeLayout.length > 0">
        <div
          v-for="(item, index) in store.activeLayout"
          :key="item.id"
          :data-field-index="index"
          draggable="true"
          @dragstart="onFieldDragStart(index, $event)"
          @dragend="onFieldDragEnd"
        >
          <component
            :is="rendererMap[item.type]"
            :item="item"
            :selected="store.selectedFieldId === item.id"
            @select="selectField(item.id)"
          />
        </div>
      </template>
      <p v-else class="placeholder">将左侧字段拖拽到此处</p>
    </div>
    <button class="btn-export" @click="exportHTML">保存并预览打印</button>
    <div v-if="exportedHTML !== null" class="export-modal">
      <div class="export-modal-content">
        <div class="export-header">
          <h3>打印 HTML 输出</h3>
          <button class="btn-close" @click="closeExport">×</button>
        </div>
        <pre class="export-code">{{ exportedHTML }}</pre>
      </div>
    </div>
  </div>
</template>

<style scoped>
.preview-panel {
  width: 100%;
  max-width: 320px;
}

.receipt-preview {
  position: relative;
  background: #fff;
  min-height: 400px;
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.receipt-preview.drag-active {
  border-color: #2196f3;
  background: #fafafa;
}

.placeholder {
  color: #999;
  font-size: 14px;
  text-align: center;
  padding: 40px 0;
}

.btn-export {
  margin-top: 12px;
  width: 100%;
  padding: 10px;
  background: #2196f3;
  color: #fff;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.btn-export:hover {
  background: #1976d2;
}

.export-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.export-modal-content {
  background: #fff;
  border-radius: 8px;
  width: 80%;
  max-width: 700px;
  max-height: 80vh;
  overflow: auto;
  padding: 20px;
}

.export-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.export-header h3 {
  font-size: 16px;
  color: #333;
}

.btn-close {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #666;
}

.export-code {
  background: #f5f5f5;
  padding: 12px;
  border-radius: 4px;
  font-size: 12px;
  overflow-x: auto;
  white-space: pre-wrap;
  word-break: break-all;
}
</style>
