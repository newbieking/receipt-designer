export const BASE_FIELD_TYPES = ['text', 'kv', 'maskedKv', 'divider', 'image', 'qrcode', 'table', 'kvList'] as const
export type BaseFieldType = typeof BASE_FIELD_TYPES[number]

export type FieldType = string

export type FieldValueData = Record<string, string | number>

export interface LayoutItem {
  id: string
  type: FieldType
  props: Record<string, any>
  visible: boolean
  rowId?: string
  widthRatio?: number
  businessKey?: string
}

export interface LayoutRow {
  rowId: string | null
  items: LayoutItem[]
}

export type PaperType = 'receipt' | 'standard'

// ── 统一打印模板模型 ──────────────────────────────────

/**
 * PrintTemplate — 统一数据模型
 *
 * 同时用于:
 * - 设计器内部状态 (templateStore)
 * - 后端 API 交互 (CRUD)
 * - 数据库存储 (print_template + print_template_layout)
 */
export interface PrintTemplate {
  id: string
  name: string
  templateCode: string
  module: string
  layout: LayoutItem[]

  // 纸张/打印设置
  paperType: PaperType
  paperWidth: number
  paperHeight: number
  lodopName: string
  orientation: 1 | 2 | 3
  offsetTop: number
  offsetLeft: number
  printerName: string
  copies: number
  remotePreview: boolean

  // 模板分类
  category: string       // 大类: pos, accom
  subCategory: string    // 子类: receipt, kitchen, label, checkout 等

  // 多租户 & 模板管理
  sellerId: string       // 租户标识
  isDefault: boolean     // 是否系统预设（默认模板）
  sourceTemplateId: string // 引用的原始默认模板 ID（租户编辑默认模板时记录来源，用于重置）

  // 元数据
  remark: string
  macAddress: string
  version: number
  createdAt: string
  updatedAt: string
}

/**
 * PrintSettings — 组件 props 用的子集类型
 * 从 PrintTemplate 中提取打印相关字段
 */
export type PrintSettings = Pick<PrintTemplate,
  | 'printerName'
  | 'paperType'
  | 'paperWidth'
  | 'paperHeight'
  | 'lodopName'
  | 'orientation'
  | 'offsetTop'
  | 'offsetLeft'
  | 'copies'
  | 'remotePreview'
>

export function extractPrintSettings(t: PrintTemplate): PrintSettings {
  return {
    printerName: t.printerName,
    paperType: t.paperType,
    paperWidth: t.paperWidth,
    paperHeight: t.paperHeight,
    lodopName: t.lodopName,
    orientation: t.orientation,
    offsetTop: t.offsetTop,
    offsetLeft: t.offsetLeft,
    copies: t.copies,
    remotePreview: t.remotePreview,
  }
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
  remotePreview: false,
}

export function createDefaultPrintTemplate(): PrintTemplate {
  return {
    id: crypto.randomUUID(),
    name: '新模板',
    templateCode: '',
    module: '',
    layout: [],
    ...defaultPrintSettings,
    category: '',
    subCategory: '',
    sellerId: '',
    isDefault: false,
    sourceTemplateId: '',
    remark: '',
    macAddress: '',
    version: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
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
    offsetTop: t.offsetTop,
    offsetLeft: t.offsetLeft,
    printerName: t.printerName,
    copies: t.copies,
    category: t.category,
    subCategory: t.subCategory,
    sellerId: t.sellerId,
    isDefault: t.isDefault,
    sourceTemplateId: t.sourceTemplateId || null,
    remark: t.remark,
    macAddress: t.macAddress,
    layout: t.layout.map((item, i) => ({
      fieldId: item.id,
      fieldType: item.type,
      fieldProps: item.props,
      visible: item.visible,
      rowId: item.rowId ?? null,
      widthRatio: item.widthRatio ?? null,
      sortOrder: i,
    })),
  }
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
    widthRatio: li.widthRatio || undefined,
  }))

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
    offsetTop: json.offsetTop ?? json.top ?? 0,
    offsetLeft: json.offsetLeft ?? json.left ?? 0,
    printerName: json.printerName || '',
    copies: json.copies ?? json.printNum ?? 1,
    remotePreview: json.remotePreview ?? json.boolPreview ?? false,
    category: json.category || '',
    subCategory: json.subCategory || '',
    sellerId: json.sellerId ?? json.seller_id ?? '',
    isDefault: json.isDefault ?? json.is_default ?? false,
    sourceTemplateId: json.sourceTemplateId ?? json.source_template_id ?? '',
    remark: json.remark || '',
    macAddress: json.macAddress || '',
    version: json.version || 1,
    createdAt: json.createdAt || new Date().toISOString(),
    updatedAt: json.updatedAt || new Date().toISOString(),
  }
}

// ── 辅助 ─────────────────────────────────────────────

type PageSpec = 'ONE_THIRD' | 'A4' | 'A5' | 'mm80' | 'mm58'

function resolvePageSpec(paperWidth: number, paperType: PaperType): PageSpec {
  if (paperType === 'receipt') {
    return paperWidth <= 60 ? 'mm58' : 'mm80'
  }
  return 'A4'
}

export interface StorageData {
  version: number
  templates: PrintTemplate[]
  activeTemplateId: string | null
}

export interface ConfigField {
  key: string
  label: string
  type: 'text' | 'number' | 'color' | 'select' | 'toggle' | 'image-upload'
  min?: number
  max?: number
  options?: string[]
  default: any
}

export interface TableColumn {
  key: string
  label: string
  visible: boolean
}

export interface KvListItem {
  label: string
  valueKey: string
}

export interface FieldRegistration {
  type: string
  label: string
  icon?: string
  defaultProps: Record<string, any>
  configSchema: ConfigField[]
  toInlineHTML: (props: Record<string, any>, data?: FieldValueData) => string
}
