import type { LayoutItem, LayoutRow } from '../typings';

export function groupIntoRows(layout: LayoutItem[]): LayoutRow[] {
  const result: LayoutRow[] = [];
  let currentRowId: string | null = null;
  let currentItems: LayoutItem[] = [];

  for (const item of layout) {
    const itemRowId = item.rowId || null;
    if (itemRowId && itemRowId === currentRowId) {
      currentItems.push(item);
    } else {
      if (currentItems.length > 0) {
        result.push({ rowId: currentRowId, items: currentItems });
      }
      currentRowId = itemRowId;
      currentItems = [item];
    }
  }
  if (currentItems.length > 0) {
    result.push({ rowId: currentRowId, items: currentItems });
  }
  return result;
}

export function getFlatIndex(layout: LayoutItem[], rowIdx: number, colIdx: number): number {
  const rows = groupIntoRows(layout);
  if (rowIdx >= rows.length) {
    return layout.length;
  }
  let index = 0;
  for (let r = 0; r < rowIdx; r++) {
    index += rows[r].items.length;
  }
  return index + colIdx;
}

export function resolveInsertPosition(
  layout: LayoutItem[],
  targetRowIdx: number,
  targetColIdx: number,
  sourceIndex: number | null
): number {
  const flatIdx = getFlatIndex(layout, targetRowIdx, targetColIdx);
  if (sourceIndex !== null && sourceIndex < flatIdx) {
    return flatIdx - 1;
  }
  return flatIdx;
}
