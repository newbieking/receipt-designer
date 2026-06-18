import type { ScenarioProvider } from '@ql/receipt-designer';
import { getBusinessFieldGroups } from './business-fields';
import DishTableFieldRenderer from './components/DishTableFieldRenderer.vue';
import DishTablePropertyEditor from './components/DishTablePropertyEditor.vue';
import { createDiningDefaultLayout } from './default-template';
import { dishTableFieldType } from './field-types';
import { defaultMockItems, mockDataSources } from './mock-data';

export const diningScenario: ScenarioProvider = {
  name: 'dining',
  fieldTypes: [dishTableFieldType],
  businessFieldGroups: getBusinessFieldGroups(),
  mockDataSources,
  defaultMockItems,
  rendererMap: {
    dishTable: DishTableFieldRenderer
  },
  editorMap: {
    dishTable: DishTablePropertyEditor
  },
  createDefaultLayout: createDiningDefaultLayout
};
