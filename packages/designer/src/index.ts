/**
 * Receipt Designer — 通用框架入口
 *
 * 业务场景（如餐饮、住宿）由宿主项目定义，通过 scenario prop 注入。
 *
 * 使用方式:
 *   <DesignerLayout :scenario="myScenario" ref="ref" />
 *   ref.value.open(templateId, templateCode)
 */

// ── CLODOP 适配 ──────────────────────────────────────
export {
  buildTaskOptions,
  getMacAddress,
  getPrinterList,
  initCLODOP,
  PAGE_SPEC_CONFIG,
  PageSpecEnum,
  resolvePageSpec,
  setExternalLODOP
} from './adapters/clodop';

export type { LodopPrinter, PaperConfig } from './adapters/clodop';
// ── 主题适配 ──────────────────────────────────────────
export { COLOR_MAP, themeColor } from './adapters/theme';
export { default as BottomDock } from './components/common/BottomDock.vue';
// ── 组合组件 ──────────────────────────────────────────
export { default as DesignerLayout } from './components/layout/DesignerLayout.vue';

export { default as FieldLibrary } from './components/layout/FieldLibrary.vue';
// ── 单独面板组件 ──────────────────────────────────────
export { default as PreviewPanel } from './components/layout/PreviewPanel.vue';
export { default as PropertyPanel } from './components/layout/PropertyPanel.vue';

export { default as PaperSettings } from './components/print/PaperSettings.vue';

export { default as PrintActions } from './components/print/PrintActions.vue';

// ── 打印设置组件 ──────────────────────────────────────
export { default as PrinterSelector } from './components/print/PrinterSelector.vue';

export { provideScenario, registerScenario, resolveFieldValue, SCENARIO_KEY, useScenario } from './scenarios';
// ── Store ─────────────────────────────────────────────
export { useTemplateStore } from './store/templateStore';

// ── 类型 ──────────────────────────────────────────────
export type {
  BaseFieldType,
  ConfigField,
  FieldRegistration,
  FieldType,
  FieldValueData,
  KvListItem,
  LayoutItem,
  LayoutRow,
  PaperType,
  PrinterBinding,
  PrintSettings,
  PrintTemplate,
  StorageData,
  TableColumn
} from './typings';

export {
  BASE_FIELD_TYPES,
  createDefaultPrintTemplate,
  defaultPrintSettings,
  deserializeBinding,
  deserializeTemplate,
  extractPrintSettings,
  serializeBinding,
  serializeTemplate
} from './typings';
// ── 场景系统 ──────────────────────────────────────────
export type { BusinessFieldDef, BusinessFieldGroup, ScenarioFieldRegistration, ScenarioProvider } from './typings/scenario';
export { PRINTABLE_MARGIN } from './utils/constants';
// ── 字段注册 ──────────────────────────────────────────
export { getDefaultProps, registerField } from './utils/fieldRegistry';

// ── 工具函数 ──────────────────────────────────────────
export { generatePrintHTML } from './utils/generatePrintHTML';
export { getFlatIndex, groupIntoRows } from './utils/layoutUtils';

export { directPrint, previewPrint } from './utils/printTaskBuilder';
