import type { ScenarioProvider } from '@designer/types/scenario'
import { dishTableFieldType } from './field-types'
import { getBusinessFieldGroups } from './business-fields'
import { defaultMockItems, mockDataSources } from './mock-data'
import { createDiningDefaultLayout } from './default-template'
import DishTableFieldRenderer from './components/DishTableFieldRenderer.vue'
import DishTablePropertyEditor from './components/DishTablePropertyEditor.vue'

export const diningScenario: ScenarioProvider = {
  name: 'dining',
  fieldTypes: [dishTableFieldType],
  businessFieldGroups: getBusinessFieldGroups(),
  mockDataSources,
  defaultMockItems,
  rendererMap: {
    dishTable: DishTableFieldRenderer,
  },
  editorMap: {
    dishTable: DishTablePropertyEditor,
  },
  createDefaultLayout: createDiningDefaultLayout,
}
