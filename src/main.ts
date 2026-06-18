import { createApp } from 'vue'
import { createPinia } from 'pinia'
import 'virtual:uno.css'
import App from './App.vue'
import { setupDesigner } from './setup'
import type { ScenarioProvider } from './types/scenario'

/**
 * Dev 用最小场景 — 仅使用通用字段类型
 * 实际业务场景由宿主项目定义（参考 examples/dining-scenario/）
 */
const devScenario: ScenarioProvider = {
  name: 'dev',
  fieldTypes: [],
  businessFieldGroups: [
    {
      label: '基础信息',
      fields: [
        { key: 'storeName', label: '店铺名称', type: 'text', group: '基础信息', defaultProps: { content: '示例店铺', fontSize: 16, bold: true, align: 'center' } },
        { key: 'divider1', label: '分割线', type: 'divider', group: '基础信息', defaultProps: {} },
        { key: 'orderNo', label: '订单号', type: 'kv', group: '基础信息', defaultProps: { label: '订单号', valueKey: 'orderNo' } },
        { key: 'customText', label: '自定义文本', type: 'text', group: '基础信息', defaultProps: { content: '自定义文本' } },
      ],
    },
  ],
  defaultMockItems: [],
  mockDataSources: { storeName: '示例店铺', orderNo: '#0001' },
  rendererMap: {},
  editorMap: {},
  createDefaultLayout: () => [
    { id: crypto.randomUUID(), type: 'text', props: { content: '示例店铺', fontSize: 16, bold: true, align: 'center' }, visible: true },
    { id: crypto.randomUUID(), type: 'divider', props: { style: 'dashed' }, visible: true },
    { id: crypto.randomUUID(), type: 'kv', props: { label: '订单号', valueKey: 'orderNo' }, visible: true },
  ],
}

const app = createApp(App)
app.use(createPinia())

setupDesigner({ app, scenario: devScenario })

app.mount('#app')
