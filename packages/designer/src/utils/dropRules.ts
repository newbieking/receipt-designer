import type { DragResult } from '../composables/useDragAndDrop';
import type { LayoutItem, LayoutRow } from '../typings';
import { groupIntoRows } from './layoutUtils';

// ── Action descriptors ──────────────────────────────────

export interface InsertAtAction {
  kind: 'insertAt';
  fieldType: string;
  props?: Record<string, any>;
  targetRow: number;
  targetCol: number;
  joinRow: boolean;
}

export type DropAction = InsertAtAction;

// ── Context ─────────────────────────────────────────────

export interface DropContext {
  layout: LayoutItem[];
  rows: LayoutRow[];
  result: DragResult;
  businessProps?: Record<string, any>;
}

export function buildDropContext(
  layout: LayoutItem[],
  result: DragResult,
  businessPropsJson?: string
): DropContext {
  let businessProps: Record<string, any> | undefined;
  if (businessPropsJson) {
    try {
      businessProps = JSON.parse(businessPropsJson);
    } catch { /* ignore */ }
  }
  return {
    layout,
    rows: groupIntoRows(layout),
    result,
    businessProps
  };
}

// ── Entry point — library drops only ────────────────────

export function resolveDropAction(ctx: DropContext): DropAction | null {
  if (!ctx.result.isFromLibrary || !ctx.result.fieldType) {
    return null;
  }

  const { rows, result, businessProps } = ctx;
  const targetRow = result.insertRow ?? 0;
  const targetCol = Math.min(result.insertCol ?? 0, rows[targetRow]?.items.length ?? 0);

  return {
    kind: 'insertAt',
    fieldType: result.fieldType ?? '',
    props: businessProps,
    targetRow,
    targetCol,
    joinRow: !!result.isVertical && !!rows[targetRow]
  };
}
