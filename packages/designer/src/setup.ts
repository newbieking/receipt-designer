/**
 * Designer 初始化入口
 *
 * 嵌入到宿主项目时，调用 setupDesigner() 注册场景和字段类型。
 * DesignerLayout 组件内部会自动 provideScenario。
 *
 * @example
 * ```ts
 * // 宿主项目中
 * import { setupDesigner } from '@ql/receipt-designer'
 * import { posScenario } from './scenarios/pos-dining'
 *
 * setupDesigner({ app, scenario: posScenario })
 * ```
 *
 * 业务场景由宿主项目定义，实现 ScenarioProvider 接口即可。
 * 参考: examples/dining-scenario/
 */
import type { App } from 'vue'
import type { ScenarioProvider } from './typings/scenario'
import { registerScenario } from './scenarios'
import { registerField } from './utils/fieldRegistry'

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
