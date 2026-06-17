/**
 * Receipt Designer — 统一入口
 *
 * 提供两种集成方式:
 * 1. 使用 DesignerLayout 组合组件（推荐）
 * 2. 单独使用各面板组件自定义布局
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
} from '@/adapters/clodop'
export type { LodopPrinter, PaperConfig } from '@/adapters/clodop'

// ── 主题适配 ──────────────────────────────────────────
export { COLOR_MAP, themeColor } from '@/adapters/theme'

// ── 初始化 ────────────────────────────────────────────
export { setupDesigner } from '@/setup'
export type { DesignerSetupOptions } from '@/setup'
