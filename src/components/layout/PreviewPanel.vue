<script setup lang="ts">
import { ref, computed, useTemplateRef } from 'vue'
import { useTemplateStore } from '@/stores/templateStore'
import { useDragAndDrop } from '@/composables/useDragAndDrop'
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
import DishTableFieldRenderer from '@/components/fields/DishTableFieldRenderer.vue'

const store = useTemplateStore()
const {
  isDragging,
  handleDragOver,
  endDrag,
  cancelDrag,
  startReorderDrag,
} = useDragAndDrop()

// ── Print settings ──────────────────────────────────────
const printSettings = computed(() => store.activeTemplate?.printSettings)

const previewStyle = computed(() => {
  const ps = printSettings.value
  if (!ps) return {}
  const isLandscape = ps.orientation === 2
  const displayWidth = isLandscape ? ps.paperHeight : ps.paperWidth
  return {
    width: `${displayWidth}mm`,
    padding: `${ps.marginTop}mm ${ps.marginRight}mm ${ps.marginBottom}mm ${ps.marginLeft}mm`,
  }
})

const rows = computed(() => groupIntoRows(store.activeLayout))

// ── Viewport: pan + zoom ────────────────────────────────
const panX = ref(0)
const panY = ref(0)
const zoom = ref(1)
const MIN_ZOOM = 0.25
const MAX_ZOOM = 3

const viewportStyle = computed(() => ({
  transform: `translate(${panX.value}px, ${panY.value}px) scale(${zoom.value})`,
  transformOrigin: '0 0',
}))

let isPanning = false
let panStartX = 0
let panStartY = 0
let panStartPanX = 0
let panStartPanY = 0

function onCanvasMouseDown(event: MouseEvent) {
  // Only pan on left click on empty area (not on fields)
  if (event.button !== 0) return
  const target = event.target as HTMLElement
  if (target.closest('.field-wrapper') || target.closest('.layout-row')) return

  isPanning = true
  panStartX = event.clientX
  panStartY = event.clientY
  panStartPanX = panX.value
  panStartPanY = panY.value
  event.preventDefault()
}

function onCanvasMouseMove(event: MouseEvent) {
  if (!isPanning) return
  const dx = event.clientX - panStartX
  const dy = event.clientY - panStartY
  panX.value = panStartPanX + dx
  panY.value = panStartPanY + dy
}

function onCanvasMouseUp() {
  isPanning = false
}

function onCanvasWheel(event: WheelEvent) {
  if (!event.ctrlKey) return
  event.preventDefault()

  const viewport = viewportRef.value
  if (!viewport) return

  const rect = viewport.parentElement!.getBoundingClientRect()
  const mouseX = event.clientX - rect.left
  const mouseY = event.clientY - rect.top

  const oldZoom = zoom.value
  const delta = event.deltaY > 0 ? 0.9 : 1.1
  const newZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, oldZoom * delta))

  // Zoom toward mouse position (transform:scale aware)
  panX.value = mouseX - (mouseX - panX.value) * (newZoom / oldZoom)
  panY.value = mouseY - (mouseY - panY.value) * (newZoom / oldZoom)
  zoom.value = newZoom
}

function resetView() {
  panX.value = 0
  panY.value = 0
  zoom.value = 1
}

// ── Field drag/drop ─────────────────────────────────────
const previewRef = useTemplateRef<HTMLElement>('previewRef')
const viewportRef = useTemplateRef<HTMLElement>('viewportRef')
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
  if (result.insertRow === null) return

  const ctx = buildDropContext(
    store.activeLayout,
    result,
    event.dataTransfer?.getData('application/business-props'),
  )
  const action = resolveDropAction(ctx)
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
  dishTable: DishTableFieldRenderer,
}
</script>

<template>
  <div
    class="preview-panel"
    @mousedown="onCanvasMouseDown"
    @mousemove="onCanvasMouseMove"
    @mouseup="onCanvasMouseUp"
    @mouseleave="onCanvasMouseUp"
    @wheel="onCanvasWheel"
  >
    <div ref="viewportRef" class="canvas-viewport" :style="viewportStyle">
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
        <DragOverlay :zoom="zoom" />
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
    </div>

    <!-- Zoom controls -->
    <div class="zoom-bar">
      <button class="zoom-btn" title="重置视图" @click="resetView">⟳</button>
      <span class="zoom-label">{{ Math.round(zoom * 100) }}%</span>
    </div>
  </div>
</template>

<style scoped>
.preview-panel {
  width: 100%;
  height: 100%;
  overflow: hidden;
  position: relative;
  cursor: grab;
}

.preview-panel:active {
  cursor: grabbing;
}

.canvas-viewport {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 40px;
  min-height: 100%;
}

.receipt-preview {
  position: relative;
  background: #fff;
  min-height: 400px;
  border: 1px solid #ddd;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  max-width: 100%;
  cursor: default;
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

/* Zoom bar */
.zoom-bar {
  position: absolute;
  bottom: 8px;
  right: 8px;
  display: flex;
  align-items: center;
  gap: 6px;
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  padding: 4px 8px;
  font-size: 12px;
  color: #666;
  user-select: none;
  z-index: 10;
}

.zoom-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 14px;
  color: #666;
  padding: 2px 4px;
  border-radius: 3px;
}
.zoom-btn:hover {
  background: #e0e0e0;
}

.zoom-label {
  min-width: 36px;
  text-align: center;
}
</style>
