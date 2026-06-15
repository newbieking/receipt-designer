import { ref, computed } from 'vue'
import type { FieldType } from '@/types'

const isDragging = ref(false)
const fieldType = ref<FieldType | null>(null)
const sourceIndex = ref<number | null>(null)
const insertRow = ref<number | null>(null)
const insertCol = ref<number | null>(null)
const guideLineTop = ref<number | null>(null)
const guideLineLeft = ref<number | null>(null)
const guideLineVertical = ref(false)
const isFromLibrary = ref(false)

export interface DragResult {
  fieldType: FieldType | null
  sourceIndex: number | null
  insertRow: number | null
  insertCol: number | null
  isVertical: boolean
  isFromLibrary: boolean
}

export function useDragAndDrop() {
  function startLibraryDrag(type: FieldType, event: DragEvent) {
    isDragging.value = true
    fieldType.value = type
    sourceIndex.value = null
    isFromLibrary.value = true
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'copy'
    }
  }

  function startReorderDrag(index: number, event: DragEvent) {
    isDragging.value = true
    fieldType.value = null
    sourceIndex.value = index
    isFromLibrary.value = false
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move'
      event.dataTransfer.setData('text/plain', String(index))
    }
  }

  function handleDragOver(
    containerRect: DOMRect,
    mouseX: number,
    mouseY: number,
    rowElements: HTMLElement[],
    fieldElementsPerRow: HTMLElement[][],
  ) {
    const relativeY = mouseY - containerRect.top

    let targetRow = rowElements.length
    let targetCol = 0
    let isVertical = false

    // Find target row (Y axis)
    for (let r = 0; r < rowElements.length; r++) {
      const rowRect = rowElements[r].getBoundingClientRect()
      const rowMiddle = rowRect.top + rowRect.height / 2 - containerRect.top
      if (relativeY < rowMiddle) {
        targetRow = r
        guideLineTop.value = rowRect.top - containerRect.top
        break
      }
    }

    if (targetRow === rowElements.length && rowElements.length > 0) {
      const lastRowRect = rowElements[rowElements.length - 1].getBoundingClientRect()
      guideLineTop.value = lastRowRect.bottom - containerRect.top
    }

    // Find target column within row (X axis)
    const safeRowIdx = Math.min(targetRow, fieldElementsPerRow.length - 1)
    const fieldsInRow = safeRowIdx >= 0 ? fieldElementsPerRow[safeRowIdx] : []

    if (fieldsInRow && fieldsInRow.length > 0) {
      // Check if mouse is vertically within a field's row area
      const firstFieldRect = fieldsInRow[0].getBoundingClientRect()
      const withinRowVertically = mouseY >= firstFieldRect.top && mouseY <= firstFieldRect.bottom

      if (withinRowVertically) {
        targetCol = fieldsInRow.length
        for (let c = 0; c < fieldsInRow.length; c++) {
          const fieldRect = fieldsInRow[c].getBoundingClientRect()
          const fieldMiddle = fieldRect.left + fieldRect.width / 2
          if (mouseX < fieldMiddle) {
            targetCol = c
            guideLineLeft.value = fieldRect.left - containerRect.left
            isVertical = true
            break
          }
        }
        if (!isVertical) {
          const lastField = fieldsInRow[fieldsInRow.length - 1]
          guideLineLeft.value = lastField.getBoundingClientRect().right - containerRect.left
          isVertical = true
        }
      }
    }

    guideLineVertical.value = isVertical
    insertRow.value = targetRow
    insertCol.value = targetCol
    console.log('[DRAG] row:', targetRow, 'col:', targetCol, 'isV:', isVertical,
      'rows:', rowElements.length, 'fieldsInRow:', fieldsInRow?.length ?? 0)
  }

  function endDrag(): DragResult {
    const result: DragResult = {
      fieldType: fieldType.value,
      sourceIndex: sourceIndex.value,
      insertRow: insertRow.value,
      insertCol: insertCol.value,
      isVertical: guideLineVertical.value,
      isFromLibrary: isFromLibrary.value,
    }
    isDragging.value = false
    fieldType.value = null
    sourceIndex.value = null
    insertRow.value = null
    insertCol.value = null
    guideLineTop.value = null
    guideLineLeft.value = null
    guideLineVertical.value = false
    isFromLibrary.value = false
    return result
  }

  function cancelDrag() {
    isDragging.value = false
    fieldType.value = null
    sourceIndex.value = null
    insertRow.value = null
    insertCol.value = null
    guideLineTop.value = null
    guideLineLeft.value = null
    guideLineVertical.value = false
    isFromLibrary.value = false
  }

  return {
    isDragging: computed(() => isDragging.value),
    fieldType: computed(() => fieldType.value),
    sourceIndex: computed(() => sourceIndex.value),
    insertRow: computed(() => insertRow.value),
    insertCol: computed(() => insertCol.value),
    guideLineTop: computed(() => guideLineTop.value),
    guideLineLeft: computed(() => guideLineLeft.value),
    guideLineVertical: computed(() => guideLineVertical.value),
    isFromLibrary: computed(() => isFromLibrary.value),
    startLibraryDrag,
    startReorderDrag,
    handleDragOver,
    endDrag,
    cancelDrag,
  }
}
