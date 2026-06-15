<script setup lang="ts">
import { ref, computed, useTemplateRef } from 'vue'
import { useTemplateStore } from '@/stores/templateStore'
import { useDragAndDrop } from '@/composables/useDragAndDrop'
import { generatePrintHTML } from '@/utils/generatePrintHTML'
import { buildDropContext, resolveDropAction } from '@/utils/dropRules'
import { executeDropAction } from '@/utils/dropActions'
import { groupIntoRows, getFlatIndex } from '@/utils/layoutUtils'
import DragOverlay from '@/components/common/DragOverlay.vue'
import TextFieldRenderer from '@/components/fields/TextFieldRenderer.vue'
import KvFieldRenderer from '@/components/fields/KvFieldRenderer.vue'
import MaskedKvFieldRenderer from '@/components/fields/MaskedKvFieldRenderer.vue'
import DividerFieldRenderer from '@/components/fields/DividerFieldRenderer.vue'
import ImageFieldRenderer from '@/components/fields/ImageFieldRenderer.vue'
import QRCodeFieldRenderer from '@/components/fields/QRCodeFieldRenderer.vue'
import TableFieldRenderer from '@/components/fields/TableFieldRenderer.vue'
import KvListFieldRenderer from '@/components/fields/KvListFieldRenderer.vue'

const store = useTemplateStore()
const {
  isDragging,
  handleDragOver,
  endDrag,
  cancelDrag,
  startReorderDrag,
} = useDragAndDrop()

const printSettings = computed(() => store.activeTemplate?.printSettings)

const previewStyle = computed(() => {
  const ps = printSettings.value
  if (!ps) return {}
  const isLandscape = ps.orientation === 1
  const displayWidth = isLandscape ? ps.paperHeight : ps.paperWidth
  return { width: `${displayWidth}mm` }
})

const rows = computed(() => groupIntoRows(store.activeLayout))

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
  const rowEls = Array.from(previewRef.value.querySelectorAll('[data-row-index]')) as HTMLElement[]
  const fieldElsPerRow = rowEls.map(
    (rowEl) => Array.from(rowEl.querySelectorAll('[data-field-index]')) as HTMLElement[],
  )
  handleDragOver(containerRect, event.clientX, event.clientY, rowEls, fieldElsPerRow)
}

function onDrop(event: DragEvent) {
  event.preventDefault()
  dragCounter = 0
  const result = endDrag()
  console.log('[DROP] result:', JSON.stringify(result))
  if (result.insertRow === null) { console.log('[DROP] aborted: insertRow is null'); return }

  const ctx = buildDropContext(
    store.activeLayout,
    result,
    event.dataTransfer?.getData('application/business-props'),
  )
  console.log('[DROP] ctx.rows:', ctx.rows.length, 'ctx.layout:', ctx.layout.length)

  const action = resolveDropAction(ctx)
  console.log('[DROP] action:', action ? JSON.stringify(action) : 'null')
  if (!action) return

  executeDropAction(action, {
    addField: store.addField,
    addBusinessField: store.addBusinessField,
    moveField: store.moveField,
    moveFieldOut: store.moveFieldOut,
    joinRow: store.joinRow,
    updateFieldProps: store.updateFieldProps,
  })
}

function onDragLeave(event: DragEvent) {
  event.preventDefault()
  dragCounter--
  if (dragCounter <= 0) {
    dragCounter = 0
    cancelDrag()
  }
}

function onFieldDragStart(flatIndex: number, event: DragEvent) {
  startReorderDrag(flatIndex, event)
}

function onFieldDragEnd() {
  dragCounter = 0
  cancelDrag()
}

function getFlatIdx(rowIdx: number, colIdx: number): number {
  return getFlatIndex(store.activeLayout, rowIdx, colIdx)
}

const rendererMap = {
  text: TextFieldRenderer,
  kv: KvFieldRenderer,
  maskedKv: MaskedKvFieldRenderer,
  divider: DividerFieldRenderer,
  image: ImageFieldRenderer,
  qrcode: QRCodeFieldRenderer,
  table: TableFieldRenderer,
  kvList: KvListFieldRenderer,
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
      :style="previewStyle"
      @dragenter="onDragEnter"
      @dragover="onDragOver"
      @drop="onDrop"
      @dragleave="onDragLeave"
      @click.self="clearSelection"
    >
      <DragOverlay />
      <template v-if="rows.length > 0">
        <div
          v-for="(row, rowIdx) in rows"
          :key="row.rowId ?? row.items[0]?.id ?? rowIdx"
          :data-row-index="rowIdx"
          class="layout-row"
          :style="row.items.length > 1 ? { display: 'flex' } : {}"
        >
          <div
            v-for="(item, colIdx) in row.items"
            :key="item.id"
            :data-field-index="getFlatIdx(rowIdx, colIdx)"
            :style="row.items.length > 1 ? { flex: item.widthRatio || 1 } : {}"
            class="field-wrapper"
            draggable="true"
            @dragstart="onFieldDragStart(getFlatIdx(rowIdx, colIdx), $event)"
            @dragend="onFieldDragEnd"
          >
            <component
              :is="rendererMap[item.type]"
              :item="item"
              :selected="store.selectedFieldId === item.id"
              @select="selectField(item.id)"
            />
          </div>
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
}

.receipt-preview {
  position: relative;
  background: #fff;
  min-height: 400px;
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  max-width: 100%;
}

.receipt-preview.drag-active {
  border-color: #2196f3;
  background: #fafafa;
}

.layout-row {
  width: 100%;
}

.field-wrapper {
  min-width: 0;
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
