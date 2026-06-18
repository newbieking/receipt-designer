/**
 * Designer 初始化入口
 *
 * 嵌入到宿主项目时，调用 setupDesigner() 注册场景和字段类型。
 * DesignerLayout 组件内部会自动 provideScenario。
 *
 * @example
 * ```ts
 * // 宿主项目 main.ts
 * import { createApp } from 'vue'
 * import { createPinia } from 'pinia'
 * import { setupDesigner, DesignerLayout } from 'receipt-designer'
 * import { diningScenario } from '@designer/business/dining'
 *
 * const app = createApp(App)
 * app.use(createPinia())
 * setupDesigner({ app, scenario: diningScenario })
 * app.mount('#app')
 * ```
 */
import type { App } from 'vue'
import type { ScenarioProvider } from '@designer/types/scenario'
import { registerScenario } from '@designer/scenarios'
import { registerField } from '@designer/utils/fieldRegistry'

export interface DesignerSetupOptions {
  app: App
  scenario: ScenarioProvider
}

/**
 * 注册场景和字段类型。
 * provideScenario 由 DesignerLayout 内部自动调用。
 */
export function setupDesigner(options: DesignerSetupOptions): void {
  const { scenario } = options

  // 注册场景单例（供 store/utils 使用）
  registerScenario(scenario)

  // 注册场景字段类型到全局 fieldRegistry
  for (const ft of scenario.fieldTypes) {
    registerField({
      type: ft.type,
      label: ft.label,
      defaultProps: ft.defaultProps,
      configSchema: ft.configSchema,
      toInlineHTML: ft.toInlineHTML,
    })
  }
}
