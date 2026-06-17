/**
 * Receipt Designer — 统一入口
 *
 * 推荐集成方式: 组件化（非侵入式）
 *   <DesignerLayout :scenario="diningScenario" ref="ref" />
 *   ref.value.open(templateId, templateCode)
 *
 * 可选: setupDesigner() 用于需要全局注册的场景
 */

// ── 组合组件 ──────────────────────────────────────────
export { default as DesignerLayout } from '@/components/layout/DesignerLayout.vue'

// ── 单独面板组件 ──────────────────────────────────────
export { default as PreviewPanel } from '@/components/layout/PreviewPanel.vue'
export { default as PropertyPanel } from '@/components/layout/PropertyPanel.vue'
export { default as FieldLibrary } from '@/components/layout/FieldLibrary.vue'
export { default as BottomDock } from '@/components/common/BottomDock.vue'

// ── 打印设置组件 ──────────────────────────────────────
export { default as PrintSettingsPanel } from '@/components/print/PrintSettingsPanel.vue'
export { default as PrinterSelector } from '@/components/print/PrinterSelector.vue'
export { default as PaperSettings } from '@/components/print/PaperSettings.vue'
export { default as PrintActions } from '@/components/print/PrintActions.vue'

// ── Store ─────────────────────────────────────────────
export { useTemplateStore } from '@/stores/templateStore'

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
} from '@/types'

export {
  BASE_FIELD_TYPES,
  defaultPrintSettings,
  createDefaultPrintTemplate,
  extractPrintSettings,
  serializeTemplate,
  deserializeTemplate,
} from '@/types'

// ── 场景系统 ──────────────────────────────────────────
export type { ScenarioProvider, BusinessFieldDef, BusinessFieldGroup } from '@/types/scenario'
export { registerScenario, provideScenario, useScenario, resolveFieldValue, SCENARIO_KEY } from '@/scenarios'

// ── 字段注册 ──────────────────────────────────────────
export { registerField, getDefaultProps } from '@/utils/fieldRegistry'

// ── 工具函数 ──────────────────────────────────────────
export { generatePrintHTML } from '@/utils/generatePrintHTML'
export { previewPrint, directPrint } from '@/utils/printTaskBuilder'
export { groupIntoRows, getFlatIndex } from '@/utils/layoutUtils'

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
} from '@/adapters/clodop'
export type { LodopPrinter, PaperConfig } from '@/adapters/clodop'

// ── 主题适配 ──────────────────────────────────────────
export { COLOR_MAP, themeColor } from '@/adapters/theme'

// ── 初始化 ────────────────────────────────────────────
export { setupDesigner } from '@/setup'
export type { DesignerSetupOptions } from '@/setup'
