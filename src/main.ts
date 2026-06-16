import { createApp } from 'vue'
import { createPinia } from 'pinia'
import 'virtual:uno.css'
import App from './App.vue'
import { registerScenario } from './scenarios'
import { diningScenario } from './scenarios/dining'
import { registerField } from './utils/fieldRegistry'

// Register scenario (sets singleton + mock data for resolveFieldValue)
registerScenario(diningScenario)

// Register scenario field types with the global field registry
for (const ft of diningScenario.fieldTypes) {
  registerField({
    type: ft.type,
    label: ft.label,
    defaultProps: ft.defaultProps,
    configSchema: ft.configSchema,
    toInlineHTML: ft.toInlineHTML,
  })
}

const app = createApp(App)
app.use(createPinia())
app.mount('#app')
