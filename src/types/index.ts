export type FieldType = 'text' | 'divider' | 'toggle' | 'image' | 'itemList'

export interface LayoutItem {
  id: string
  type: FieldType
  props: Record<string, any>
  visible: boolean
}

export interface PrintSettings {
  printerName: string
  paperWidth: number
  paperHeight: number
  orientation: 0 | 1
  marginTop: number
  marginBottom: number
  marginLeft: number
  marginRight: number
  copies: number
  remotePreview: boolean
}

export const defaultPrintSettings: PrintSettings = {
  printerName: '',
  paperWidth: 80,
  paperHeight: 150,
  orientation: 0,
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
  price: number
  quantity: number
  subtotal: number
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

export interface FieldRegistration {
  type: FieldType
  label: string
  icon?: string
  defaultProps: Record<string, any>
  configSchema: ConfigField[]
  toInlineHTML: (props: Record<string, any>) => string
}
