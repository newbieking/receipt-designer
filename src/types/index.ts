export type FieldType = 'text' | 'kv' | 'maskedKv' | 'divider' | 'image' | 'qrcode' | 'table' | 'kvList' | 'dishTable'

export type FieldValueData = Record<string, string | number>

export interface LayoutItem {
  id: string
  type: FieldType
  props: Record<string, any>
  visible: boolean
  rowId?: string
  widthRatio?: number
}

export interface LayoutRow {
  rowId: string | null
  items: LayoutItem[]
}

export type PaperType = 'receipt' | 'standard'

export interface PrintSettings {
  printerName: string
  paperType: PaperType
  paperWidth: number
  paperHeight: number
  lodopName: string
  orientation: 1 | 2
  marginTop: number
  marginBottom: number
  marginLeft: number
  marginRight: number
  copies: number
  remotePreview: boolean
}

export const defaultPrintSettings: PrintSettings = {
  printerName: '',
  paperType: 'receipt',
  paperWidth: 80,
  paperHeight: 200,
  lodopName: '',
  orientation: 1,
  marginTop: 5,
  marginBottom: 10,
  marginLeft: 5,
  marginRight: 5,
  copies: 1,
  remotePreview: false,
}

export interface ReceiptTemplate {
  id: string
  name: string
  layout: LayoutItem[]
  receiptWidth: number
  printSettings: PrintSettings
  version: number
  createdAt: string
  updatedAt: string
}

export interface StorageData {
  version: number
  templates: ReceiptTemplate[]
  activeTemplateId: string | null
}

export interface MockItem {
  name: string
  price?: number
  quantity?: number
  subtotal?: number
  isExtraInfo?: boolean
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
  type: FieldType
  label: string
  icon?: string
  defaultProps: Record<string, any>
  configSchema: ConfigField[]
  toInlineHTML: (props: Record<string, any>, data?: FieldValueData) => string
}
