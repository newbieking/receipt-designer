export const BASE_FIELD_TYPES = ['text', 'kv', 'maskedKv', 'divider', 'image', 'qrcode', 'table', 'kvList'] as const;
export type BaseFieldType = typeof BASE_FIELD_TYPES[number];

export type FieldType = string;

export type FieldValueData = Record<string, string | number>;

export interface LayoutItem {
  id: string;
  type: FieldType;
  props: Record<string, any>;
  visible: boolean;
  rowId?: string;
  widthRatio?: number;
  businessKey?: string;
}

export interface LayoutRow {
  rowId: string | null;
  items: LayoutItem[];
}

export type PaperType = 'receipt' | 'standard';

// ── 打印机绑定 ────────────────────────────────────────

/**
 * PrinterBinding — 单个 MAC 地址的打印机配置
 * 存储于 print_template_printer_binding 表
 */
export interface PrinterBinding {
  id: string;
  templateId: string;
  macAddress: string;
  printerName: string;
  copies: number;
  offsetTop: number;
  offsetLeft: number;
  remotePreview: boolean;
}

// ── 打印模板模型 ──────────────────────────────────────

/**
 * PrintTemplate — 模板数据模型
 *
 * 对应数据库: print_template + print_template_layout
 * 打印机配置独立存储于 print_template_printer_binding（通过 bindings 字段内联）
 */
export interface PrintTemplate {
  id: string;
  name: string;
  templateCode: string;
  module: string;
  layout: LayoutItem[];

  // 纸张设置（属于模板，不属于 binding）
  paperType: PaperType;
  paperWidth: number;
  paperHeight: number;
  lodopName: string;
  orientation: 1 | 2 | 3;

  // 模板分类
  category: string; // 大类: pos, accom
  subCategory: string; // 子类: receipt, kitchen, label, checkout 等

  // 多租户 & 模板管理
  sellerId: string;
  isDefault: boolean;
  sourceTemplateId: string;

  // 打印机绑定（按 MAC 独立配置）
  bindings: PrinterBinding[];

  // 元数据
  remark: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}

/**
 * PrintSettings — 打印/预览用的合并配置
 * 纸张设置来自模板，打印机配置来自当前激活的 binding
 */
export interface PrintSettings {
  // 来自模板
  paperType: PaperType;
  paperWidth: number;
  paperHeight: number;
  lodopName: string;
  orientation: 1 | 2 | 3;
  // 来自 binding
  printerName: string;
  copies: number;
  offsetTop: number;
  offsetLeft: number;
  remotePreview: boolean;
}

/**
 * 从模板 + 活跃 binding 提取 PrintSettings
 * binding 可选，无 binding 时使用默认值
 */
export function extractPrintSettings(t: PrintTemplate, binding?: PrinterBinding): PrintSettings {
  return {
    paperType: t.paperType,
    paperWidth: t.paperWidth,
    paperHeight: t.paperHeight,
    lodopName: t.lodopName,
    orientation: t.orientation,
    printerName: binding?.printerName ?? '',
    copies: binding?.copies ?? 1,
    offsetTop: binding?.offsetTop ?? 0,
    offsetLeft: binding?.offsetLeft ?? 0,
    remotePreview: binding?.remotePreview ?? false
  };
}

export const defaultPrintSettings: PrintSettings = {
  printerName: '',
  paperType: 'receipt',
  paperWidth: 80,
  paperHeight: 200,
  lodopName: '',
  orientation: 1,
  offsetTop: 0,
  offsetLeft: 0,
  copies: 1,
  remotePreview: false
};

export function createDefaultPrintTemplate(): PrintTemplate {
  return {
    id: crypto.randomUUID(),
    name: '新模板',
    templateCode: '',
    module: '',
    layout: [],
    paperType: 'receipt',
    paperWidth: 80,
    paperHeight: 200,
    lodopName: '',
    orientation: 1,
    category: '',
    subCategory: '',
    sellerId: '',
    isDefault: false,
    sourceTemplateId: '',
    bindings: [],
    remark: '',
    version: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
}

// ── 序列化/反序列化 ──────────────────────────────────

/**
 * 序列化：PrintTemplate → API/JSON 格式
 * 处理 id 类型差异 (string → number|null) 和字段命名
 */
export function serializeTemplate(t: PrintTemplate): Record<string, any> {
  return {
    id: Number(t.id) || null,
    templateName: t.name,
    templateCode: t.templateCode,
    module: t.module,
    pageSpec: resolvePageSpec(t.paperWidth, t.paperType),
    paperWidth: t.paperWidth,
    paperHeight: t.paperHeight,
    paperType: t.paperType,
    orientation: t.orientation,
    category: t.category,
    subCategory: t.subCategory,
    sellerId: t.sellerId,
    isDefault: t.isDefault,
    sourceTemplateId: t.sourceTemplateId || null,
    remark: t.remark,
    layout: t.layout.map((item, i) => ({
      fieldId: item.id,
      fieldType: item.type,
      fieldProps: item.props,
      visible: item.visible,
      rowId: item.rowId ?? null,
      widthRatio: item.widthRatio ?? null,
      sortOrder: i
    }))
  };
}

/**
 * 序列化打印机绑定 → API 格式
 */
export function serializeBinding(b: PrinterBinding): Record<string, any> {
  return {
    id: Number(b.id) || null,
    templateId: Number(b.templateId) || null,
    macAddress: b.macAddress,
    printerName: b.printerName,
    copies: b.copies,
    offsetTop: b.offsetTop,
    offsetLeft: b.offsetLeft,
    remotePreview: b.remotePreview
  };
}

/**
 * 反序列化：API JSON → PrintTemplate
 */
export function deserializeTemplate(json: any): PrintTemplate {
  const layout: LayoutItem[] = (json.layout || []).map((li: any) => ({
    id: li.fieldId || crypto.randomUUID(),
    type: li.fieldType,
    props: li.fieldProps || {},
    visible: li.visible !== false,
    rowId: li.rowId || undefined,
    widthRatio: li.widthRatio || undefined
  }));

  const bindings: PrinterBinding[] = (json.bindings || []).map((b: any) => ({
    id: String(b.id ?? crypto.randomUUID()),
    templateId: String(json.id ?? ''),
    macAddress: b.macAddress || '',
    printerName: b.printerName || '',
    copies: b.copies ?? 1,
    offsetTop: b.offsetTop ?? 0,
    offsetLeft: b.offsetLeft ?? 0,
    remotePreview: b.remotePreview ?? false
  }));

  return {
    id: String(json.id ?? crypto.randomUUID()),
    name: json.templateName || json.template || '',
    templateCode: json.templateCode || '',
    module: json.module || '',
    layout,
    paperType: json.paperType || 'receipt',
    paperWidth: json.paperWidth || 80,
    paperHeight: json.paperHeight || 0,
    lodopName: json.lodopName || '',
    orientation: json.orientation || 3,
    category: json.category || '',
    subCategory: json.subCategory || '',
    sellerId: json.sellerId ?? json.seller_id ?? '',
    isDefault: json.isDefault ?? json.is_default ?? false,
    sourceTemplateId: json.sourceTemplateId ?? json.source_template_id ?? '',
    bindings,
    remark: json.remark || '',
    version: json.version || 1,
    createdAt: json.createdAt || new Date().toISOString(),
    updatedAt: json.updatedAt || new Date().toISOString()
  };
}

/**
 * 反序列化打印机绑定
 */
export function deserializeBinding(json: any): PrinterBinding {
  return {
    id: String(json.id ?? crypto.randomUUID()),
    templateId: String(json.templateId ?? json.template_id ?? ''),
    macAddress: json.macAddress || json.mac_address || '',
    printerName: json.printerName || json.printer_name || '',
    copies: json.copies ?? 1,
    offsetTop: json.offsetTop ?? json.offset_top ?? 0,
    offsetLeft: json.offsetLeft ?? json.offset_left ?? 0,
    remotePreview: json.remotePreview ?? json.remote_preview ?? false
  };
}

// ── 辅助 ─────────────────────────────────────────────

type PageSpec = 'ONE_THIRD' | 'A4' | 'A5' | 'mm80' | 'mm58';

function resolvePageSpec(paperWidth: number, paperType: PaperType): PageSpec {
  if (paperType === 'receipt') {
    return paperWidth <= 60 ? 'mm58' : 'mm80';
  }
  return 'A4';
}

export interface StorageData {
  version: number;
  templates: PrintTemplate[];
  activeTemplateId: string | null;
}

export interface ConfigField {
  key: string;
  label: string;
  type: 'text' | 'number' | 'color' | 'select' | 'toggle' | 'image-upload';
  min?: number;
  max?: number;
  options?: string[];
  default: any;
}

export interface TableColumn {
  key: string;
  label: string;
  visible: boolean;
}

export interface KvListItem {
  label: string;
  valueKey: string;
}

export interface FieldRegistration {
  type: string;
  label: string;
  icon?: string;
  defaultProps: Record<string, any>;
  configSchema: ConfigField[];
  toInlineHTML: (props: Record<string, any>, data?: FieldValueData) => string;
}
