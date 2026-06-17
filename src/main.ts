import { createApp } from 'vue'
import { createPinia } from 'pinia'
import 'virtual:uno.css'
import App from './App.vue'
import { setupDesigner } from './setup'
import { diningScenario } from './scenarios/dining'

const app = createApp(App)
app.use(createPinia())

setupDesigner({ app, scenario: diningScenario })

app.mount('#app')
