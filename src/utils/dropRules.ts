import type { LayoutItem, LayoutRow, FieldType } from '@/types'
import type { DragResult } from '@/composables/useDragAndDrop'
import { groupIntoRows, getFlatIndex } from './layoutUtils'

// ── Action descriptors ──────────────────────────────────

export interface AddFieldAction {
  kind: 'addField'
  fieldType: FieldType
  props?: Record<string, any>
  insertAt: number
  rowId?: string
}

export interface MoveFieldAction {
  kind: 'moveField'
  sourceIndex: number
  targetIndex: number
}

export interface MoveFieldOutAction {
  kind: 'moveFieldOut'
  sourceIndex: number
  targetIndex: number
}

export interface JoinRowAction {
  kind: 'joinRow'
  sourceIndex: number
  targetIndex: number
  rowId: string
  ensureRowIds: { itemId: string; rowId: string }[]
}

export type DropAction = AddFieldAction | MoveFieldAction | MoveFieldOutAction | JoinRowAction

// ── Context built once per drop ─────────────────────────

export interface DropContext {
  layout: LayoutItem[]
  rows: LayoutRow[]
  result: DragResult
  businessProps?: Record<string, any>
}

export function buildDropContext(
  layout: LayoutItem[],
  result: DragResult,
  businessPropsJson?: string,
): DropContext {
  let businessProps: Record<string, any> | undefined
  if (businessPropsJson) {
    try { businessProps = JSON.parse(businessPropsJson) } catch { /* ignore */ }
  }
  return {
    layout,
    rows: groupIntoRows(layout),
    result,
    businessProps,
  }
}

// ── Entry point ─────────────────────────────────────────

export function resolveDropAction(ctx: DropContext): DropAction | null {
  debugger
  if (ctx.result.isFromLibrary) {
    return resolveLibraryDrop(ctx)
  }
  if (ctx.result.sourceIndex !== null) {
    return resolveReorderDrop(ctx)
  }
  return null
}

// ── Library drop rules ──────────────────────────────────

function resolveLibraryDrop(ctx: DropContext): DropAction | null {
  const { layout, rows, result, businessProps } = ctx
  if (!result.fieldType) return null

  const insertRow = result.insertRow ?? 0
  const insertCol = Math.min(result.insertCol ?? 0, (rows[insertRow]?.items.length ?? 1))
  const insertAt = getFlatIndex(layout, insertRow, insertCol)

  if (result.isVertical) {
    const targetRow = rows[insertRow]
    if (targetRow) {
      return {
        kind: 'addField',
        fieldType: result.fieldType,
        props: businessProps,
        insertAt,
        rowId: ensureRowId(targetRow),
        ensureRowIds: collectRowIdAssignments(targetRow),
      }
    }
  }

  return {
    kind: 'addField',
    fieldType: result.fieldType,
    props: businessProps,
    insertAt,
  }
}

// ── Reorder drop rules ──────────────────────────────────

function resolveReorderDrop(ctx: DropContext): DropAction | null {
  const { layout, rows, result } = ctx
  const sourceIndex = result.sourceIndex!

  const srcRowIdx = findSourceRowIdx(rows, layout, sourceIndex)
  const insertCol = result.insertCol ?? 0
  let effectiveRow = result.insertRow ?? 0

  console.log('[REORDER] src:', sourceIndex, 'srcRow:', srcRowIdx,
    'insRow:', effectiveRow, 'insCol:', insertCol, 'isV:', result.isVertical, 'rows:', rows.length)

  // Rule: same-row drag past end → move field out as standalone row below
  const isSameRowDrag = srcRowIdx === effectiveRow
  const pastRowEnd = insertCol >= (rows[effectiveRow]?.items.length ?? 0)
  if (!result.isVertical && isSameRowDrag && pastRowEnd) {
    effectiveRow++
    console.log('[REORDER] move-out → effRow:', effectiveRow)
  }

  const targetRow = rows[effectiveRow]
  const joiningDifferentRow = result.isVertical && srcRowIdx !== effectiveRow
  console.log('[REORDER] joinDiff:', joiningDifferentRow, 'effRow:', effectiveRow, 'isSame:', srcRowIdx === effectiveRow)

  if (joiningDifferentRow && targetRow) {
    const rowId = ensureRowId(targetRow)
    const lastItemId = targetRow.items[targetRow.items.length - 1].id
    let insertAt = layout.findIndex((f) => f.id === lastItemId) + 1
    if (sourceIndex < insertAt) insertAt--
    console.log('[REORDER] → joinRow(', sourceIndex, ',', insertAt, ',', rowId, ')')
    return {
      kind: 'joinRow',
      sourceIndex,
      targetIndex: insertAt,
      rowId,
      ensureRowIds: collectRowIdAssignments(targetRow),
    }
  }

  // Rule: normal move (between-row, same-row reorder, move-out)
  const flatIdx = getFlatIndex(layout, effectiveRow, insertCol)
  let adjustedTo: number
  if (flatIdx >= layout.length) {
    adjustedTo = layout.length - 1
  } else {
    adjustedTo = flatIdx > sourceIndex ? flatIdx - 1 : flatIdx
  }

  console.log('[REORDER/move] flatIdx:', flatIdx, 'adjTo:', adjustedTo, 'src:', sourceIndex, 'layoutLen:', layout.length)

  // Detect move-out: source is in a multi-field row and target escapes it
  const sourceRow = rows[srcRowIdx]
  const movingOutOfRow = sourceRow
    && sourceRow.items.length > 1
    && !isSameRowDrag

  console.log('[REORDER/move] srcRowItems:', sourceRow?.items.length, 'isSameRow:', isSameRowDrag, 'movingOut:', movingOutOfRow)

  if (movingOutOfRow) {
    console.log('[REORDER] → moveFieldOut(', sourceIndex, ',', adjustedTo, ')')
    return { kind: 'moveFieldOut', sourceIndex, targetIndex: adjustedTo }
  }

  if (adjustedTo !== sourceIndex) {
    console.log('[REORDER] → moveField(', sourceIndex, ',', adjustedTo, ')')
    return { kind: 'moveField', sourceIndex, targetIndex: adjustedTo }
  }

  console.log('[REORDER] → null (no move)')
  return null
}

// ── Helpers ─────────────────────────────────────────────

function findSourceRowIdx(rows: LayoutRow[], layout: LayoutItem[], sourceIndex: number): number {
  return rows.findIndex((r) =>
    r.items.some((item) => layout.indexOf(item) === sourceIndex),
  )
}

function ensureRowId(row: LayoutRow): string {
  return row.rowId || crypto.randomUUID()
}

function collectRowIdAssignments(row: LayoutRow): { itemId: string; rowId: string }[] {
  if (row.rowId) return []
  const rowId = crypto.randomUUID()
  return row.items.map((item) => ({ itemId: item.id, rowId }))
}
