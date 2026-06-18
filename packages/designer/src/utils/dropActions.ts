import type { LayoutItem } from '../typings';
import type { DropAction } from './dropRules';
import { getDefaultProps } from './fieldRegistry';

interface DropStore {
  insertAtPosition: (item: LayoutItem, targetRow: number, targetCol: number, joinRow: boolean) => void;
}

export function executeDropAction(action: DropAction, store: DropStore): void {
  if (action.kind === 'insertAt') {
    const item: LayoutItem = {
      id: crypto.randomUUID(),
      type: action.fieldType,
      props: action.props ? { ...action.props } : getDefaultProps(action.fieldType),
      visible: true
    };
    store.insertAtPosition(item, action.targetRow, action.targetCol, action.joinRow);
  }
}
