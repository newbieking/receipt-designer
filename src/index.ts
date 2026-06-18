/**
 * Receipt Designer — 通用框架入口
 *
 * 业务场景（如餐饮、住宿）由宿主项目定义，通过 scenario prop 注入。
 *
 * 使用方式:
 *   <DesignerLayout :scenario="myScenario" ref="ref" />
 *   ref.value.open(templateId, templateCode)
 */

// ── 组合组件 ──────────────────────────────────────────
export { default as DesignerLayout } from '@designer/components/layout/DesignerLayout.vue'

// ── 单独面板组件 ──────────────────────────────────────
export { default as PreviewPanel } from '@designer/components/layout/PreviewPanel.vue'
export { default as PropertyPanel } from '@designer/components/layout/PropertyPanel.vue'
export { default as FieldLibrary } from '@designer/components/layout/FieldLibrary.vue'
export { default as BottomDock } from '@designer/components/common/BottomDock.vue'

// ── 打印设置组件 ──────────────────────────────────────
export { default as PrinterSelector } from '@designer/components/print/PrinterSelector.vue'
export { default as PaperSettings } from '@designer/components/print/PaperSettings.vue'
export { default as PrintActions } from '@designer/components/print/PrintActions.vue'

// ── Store ─────────────────────────────────────────────
export { useTemplateStore } from '@designer/stores/templateStore'

// ── 类型 ──────────────────────────────────────────────
export type {
  PrintTemplate,
  PrintSettings,
  LayoutItem,
  LayoutRow,
  FieldType,
  BaseFieldType,
  PaperType,
  FieldValueData,
  ConfigField,
  TableColumn,
  KvListItem,
  FieldRegistration,
  StorageData,
} from '@designer/types'

export {
  BASE_FIELD_TYPES,
  defaultPrintSettings,
  createDefaultPrintTemplate,
  extractPrintSettings,
  serializeTemplate,
  deserializeTemplate,
} from '@designer/types'

// ── 场景系统 ──────────────────────────────────────────
export type { ScenarioProvider, BusinessFieldDef, BusinessFieldGroup } from '@designer/types/scenario'
export { registerScenario, provideScenario, useScenario, resolveFieldValue, SCENARIO_KEY } from '@designer/scenarios'

// ── 字段注册 ──────────────────────────────────────────
export { registerField, getDefaultProps } from '@designer/utils/fieldRegistry'

// ── 工具函数 ──────────────────────────────────────────
export { generatePrintHTML } from '@designer/utils/generatePrintHTML'
export { previewPrint, directPrint } from '@designer/utils/printTaskBuilder'
export { groupIntoRows, getFlatIndex } from '@designer/utils/layoutUtils'
export { PRINTABLE_MARGIN } from '@designer/utils/constants'

// ── CLODOP 适配 ──────────────────────────────────────
export {
  PageSpecEnum,
  PAGE_SPEC_CONFIG,
  resolvePageSpec,
  initCLODOP,
  getPrinterList,
  getMacAddress,
  buildTaskOptions,
  setExternalLODOP,
} from '@designer/adapters/clodop'
export type { LodopPrinter, PaperConfig } from '@designer/adapters/clodop'

// ── 主题适配 ──────────────────────────────────────────
export { COLOR_MAP, themeColor } from '@designer/adapters/theme'

// ── 初始化 ────────────────────────────────────────────
export { setupDesigner } from '@designer/setup'
export type { DesignerSetupOptions } from '@designer/setup'
