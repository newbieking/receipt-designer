import { describe, it, expect, beforeEach } from 'vitest'
import { useDragAndDrop } from '@designer/composables/useDragAndDrop'

describe('useDragAndDrop', () => {
  beforeEach(() => {
    const dd = useDragAndDrop()
    dd.cancelDrag()
  })

  it('starts in non-dragging state', () => {
    const dd = useDragAndDrop()
    expect(dd.isDragging.value).toBe(false)
    expect(dd.fieldType.value).toBeNull()
    expect(dd.insertRow.value).toBeNull()
    expect(dd.insertCol.value).toBeNull()
  })

  it('starts library drag with correct state', () => {
    const dd = useDragAndDrop()
    const event = new DragEvent('dragstart', { dataTransfer: new DataTransfer() })
    dd.startLibraryDrag('text', event)
    expect(dd.isDragging.value).toBe(true)
    expect(dd.fieldType.value).toBe('text')
    expect(dd.isFromLibrary.value).toBe(true)
  })

  it('starts reorder drag with correct state', () => {
    const dd = useDragAndDrop()
    const event = new DragEvent('dragstart', { dataTransfer: new DataTransfer() })
    dd.startReorderDrag(2, event)
    expect(dd.isDragging.value).toBe(true)
    expect(dd.sourceIndex.value).toBe(2)
    expect(dd.isFromLibrary.value).toBe(false)
  })

  it('endDrag returns correct result for library drag', () => {
    const dd = useDragAndDrop()
    const event = new DragEvent('dragstart', { dataTransfer: new DataTransfer() })
    dd.startLibraryDrag('divider', event)
    const result = dd.endDrag()
    expect(result.fieldType).toBe('divider')
    expect(result.isFromLibrary).toBe(true)
    expect(dd.isDragging.value).toBe(false)
  })

  it('endDrag returns correct result for reorder drag', () => {
    const dd = useDragAndDrop()
    const event = new DragEvent('dragstart', { dataTransfer: new DataTransfer() })
    dd.startReorderDrag(2, event)
    const result = dd.endDrag()
    expect(result.sourceIndex).toBe(2)
    expect(result.isFromLibrary).toBe(false)
  })

  it('cancelDrag resets all state', () => {
    const dd = useDragAndDrop()
    const event = new DragEvent('dragstart', { dataTransfer: new DataTransfer() })
    dd.startLibraryDrag('text', event)
    dd.cancelDrag()
    expect(dd.isDragging.value).toBe(false)
    expect(dd.fieldType.value).toBeNull()
    expect(dd.sourceIndex.value).toBeNull()
    expect(dd.insertRow.value).toBeNull()
    expect(dd.insertCol.value).toBeNull()
    expect(dd.guideLineTop.value).toBeNull()
  })
})
