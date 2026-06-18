import type { FieldType } from '../typings';
import { computed, ref } from 'vue';

const DEAD_ZONE = 5; // px — hysteresis band around row midpoints

const isDragging = ref(false);
const fieldType = ref<FieldType | null>(null);
const sourceId = ref<string | null>(null);
const insertRow = ref<number | null>(null);
const insertCol = ref<number | null>(null);
const guideLineVertical = ref(false);
const isFromLibrary = ref(false);
const lastTargetRow = ref<number>(0);

export interface DragResult {
  fieldType: FieldType | null;
  sourceId: string | null;
  insertRow: number | null;
  insertCol: number | null;
  isVertical: boolean;
  isFromLibrary: boolean;
}

export function useDragAndDrop() {
  function startLibraryDrag(type: FieldType, event: DragEvent) {
    isDragging.value = true;
    fieldType.value = type;
    sourceId.value = null;
    isFromLibrary.value = true;
    lastTargetRow.value = 0;
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'copy';
    }
  }

  function startReorderDrag(id: string, _flatIndex: number, event: DragEvent) {
    isDragging.value = true;
    fieldType.value = null;
    sourceId.value = id;
    isFromLibrary.value = false;
    lastTargetRow.value = 0;
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', id);
    }
  }

  function handleDragOver(
    containerRect: DOMRect,
    mouseX: number,
    mouseY: number,
    rowElements: HTMLElement[],
    fieldElementsPerRow: HTMLElement[][]
  ) {
    const relativeY = mouseY - containerRect.top;

    let targetCol = 0;
    let isVertical = false;

    // Find target row (Y axis) — with dead zone hysteresis
    let targetRow = lastTargetRow.value;
    for (let r = 0; r < rowElements.length; r++) {
      const rowRect = rowElements[r].getBoundingClientRect();
      const rowMiddle = rowRect.top + rowRect.height / 2 - containerRect.top;
      const threshold = r === lastTargetRow.value
        ? rowMiddle + DEAD_ZONE
        : rowMiddle - DEAD_ZONE;
      if (relativeY < threshold) {
        targetRow = r;
        break;
      }
      targetRow = r + 1;
    }

    // Find target column within row (X axis)
    const safeRowIdx = Math.min(targetRow, fieldElementsPerRow.length - 1);
    const fieldsInRow = safeRowIdx >= 0 ? fieldElementsPerRow[safeRowIdx] : [];

    if (fieldsInRow && fieldsInRow.length > 0) {
      const firstFieldRect = fieldsInRow[0].getBoundingClientRect();
      const withinRowVertically = mouseY >= firstFieldRect.top && mouseY <= firstFieldRect.bottom;

      if (withinRowVertically) {
        targetCol = fieldsInRow.length;
        for (let c = 0; c < fieldsInRow.length; c++) {
          const fieldRect = fieldsInRow[c].getBoundingClientRect();
          const fieldMiddle = fieldRect.left + fieldRect.width / 2;
          if (mouseX < fieldMiddle) {
            targetCol = c;
            isVertical = true;
            break;
          }
        }
        if (!isVertical) {
          isVertical = true;
        }
      }
    }

    guideLineVertical.value = isVertical;
    insertRow.value = targetRow;
    insertCol.value = targetCol;
    lastTargetRow.value = targetRow;
  }

  function endDrag(): DragResult {
    const result: DragResult = {
      fieldType: fieldType.value,
      sourceId: sourceId.value,
      insertRow: insertRow.value,
      insertCol: insertCol.value,
      isVertical: guideLineVertical.value,
      isFromLibrary: isFromLibrary.value
    };
    isDragging.value = false;
    fieldType.value = null;
    sourceId.value = null;
    insertRow.value = null;
    insertCol.value = null;
    guideLineVertical.value = false;
    isFromLibrary.value = false;
    lastTargetRow.value = 0;
    return result;
  }

  function cancelDrag() {
    isDragging.value = false;
    fieldType.value = null;
    sourceId.value = null;
    insertRow.value = null;
    insertCol.value = null;
    guideLineVertical.value = false;
    isFromLibrary.value = false;
    lastTargetRow.value = 0;
  }

  return {
    isDragging: computed(() => isDragging.value),
    fieldType: computed(() => fieldType.value),
    insertRow: computed(() => insertRow.value),
    insertCol: computed(() => insertCol.value),
    guideLineVertical: computed(() => guideLineVertical.value),
    isFromLibrary: computed(() => isFromLibrary.value),
    startLibraryDrag,
    startReorderDrag,
    handleDragOver,
    endDrag,
    cancelDrag
  };
}
