import { ref, computed } from 'vue'
import type { FieldType } from '@/types'

const isDragging = ref(false)
const fieldType = ref<FieldType | null>(null)
const sourceIndex = ref<number | null>(null)
const insertIndex = ref<number | null>(null)
const guideLineTop = ref<number | null>(null)
const isFromLibrary = ref(false)

export function useDragAndDrop() {
  function startLibraryDrag(type: FieldType, event: DragEvent) {
    isDragging.value = true
    fieldType.value = type
    sourceIndex.value = null
    isFromLibrary.value = true
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'copy'
      event.dataTransfer.setData('text/plain', type)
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

  function handleDragOver(containerRect: DOMRect, mouseY: number, fieldElements: HTMLElement[]) {
    const relativeY = mouseY - containerRect.top
    const src = sourceIndex.value
    let newIndex = fieldElements.length

    for (let i = 0; i < fieldElements.length; i++) {
      // Skip the source element during reorder to avoid self-reference
      if (!isFromLibrary.value && i === src) continue

      const rect = fieldElements[i].getBoundingClientRect()
      const fieldMiddle = rect.top + rect.height / 2 - containerRect.top

      if (relativeY < fieldMiddle) {
        newIndex = i
        guideLineTop.value = rect.top - containerRect.top
        break
      }
    }

    if (newIndex === fieldElements.length && fieldElements.length > 0) {
      const lastRect = fieldElements[fieldElements.length - 1].getBoundingClientRect()
      guideLineTop.value = lastRect.bottom - containerRect.top
    }

    insertIndex.value = newIndex
  }

  function endDrag() {
    const result = {
      fieldType: fieldType.value,
      sourceIndex: sourceIndex.value,
      insertIndex: insertIndex.value,
      isFromLibrary: isFromLibrary.value,
    }
    isDragging.value = false
    fieldType.value = null
    sourceIndex.value = null
    insertIndex.value = null
    guideLineTop.value = null
    isFromLibrary.value = false
    return result
  }

  function cancelDrag() {
    isDragging.value = false
    fieldType.value = null
    sourceIndex.value = null
    insertIndex.value = null
    guideLineTop.value = null
    isFromLibrary.value = false
  }

  return {
    isDragging: computed(() => isDragging.value),
    fieldType: computed(() => fieldType.value),
    sourceIndex: computed(() => sourceIndex.value),
    insertIndex: computed(() => insertIndex.value),
    guideLineTop: computed(() => guideLineTop.value),
    isFromLibrary: computed(() => isFromLibrary.value),
    startLibraryDrag,
    startReorderDrag,
    handleDragOver,
    endDrag,
    cancelDrag,
  }
}
