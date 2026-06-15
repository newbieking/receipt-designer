import type { DropAction } from './dropRules'

interface DropStore {
  addField: (type: any, index?: number, rowId?: string) => void
  addBusinessField: (type: any, props: Record<string, any>, index?: number, rowId?: string) => void
  moveField: (from: number, to: number, rowId?: string) => void
  moveFieldOut: (from: number, to: number) => void
  joinRow: (from: number, to: number, rowId: string) => void
  updateFieldProps: (id: string, props: Record<string, any>, rowId?: string) => void
}

export function executeDropAction(action: DropAction, store: DropStore): void {
  console.log('[EXEC] kind:', action.kind, JSON.stringify(action))
  if ('ensureRowIds' in action) {
    for (const { itemId, rowId } of action.ensureRowIds) {
      store.updateFieldProps(itemId, {}, rowId)
    }
  }

  switch (action.kind) {
    case 'addField':
      if (action.props) {
        store.addBusinessField(action.fieldType, action.props, action.insertAt, action.rowId)
      } else {
        store.addField(action.fieldType, action.insertAt, action.rowId)
      }
      break

    case 'moveField':
      store.moveField(action.sourceIndex, action.targetIndex)
      break

    case 'moveFieldOut':
      store.moveFieldOut(action.sourceIndex, action.targetIndex)
      break

    case 'joinRow':
      store.joinRow(action.sourceIndex, action.targetIndex, action.rowId)
      break
  }
}
