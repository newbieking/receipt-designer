import { createApp } from 'vue'
import { createPinia } from 'pinia'
import 'virtual:uno.css'
import App from './App.vue'
import { setupDesigner } from '@ql/receipt-designer'
import { diningScenario } from './scenarios/dining/index'

const app = createApp(App)
app.use(createPinia())
setupDesigner({ app, scenario: diningScenario })
app.mount('#app')
