<script setup lang="ts">
import { computed, useTemplateRef } from 'vue'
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
  const isLandscape = ps.orientation === 2
  const displayWidth = isLandscape ? ps.paperHeight : ps.paperWidth
  return {
    width: `${displayWidth}mm`,
    padding: `${ps.marginTop}mm ${ps.marginRight}mm ${ps.marginBottom}mm ${ps.marginLeft}mm`,
  }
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
</style>
