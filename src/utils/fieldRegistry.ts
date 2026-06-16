import type { FieldRegistration, FieldType, LayoutItem, FieldValueData } from '@/types'
import { fieldDefaults, fieldSchemas } from '@/types/field-config'
import { defaultMockItems, mockDataSources } from '@/types/mock-data'
import { maskValue } from './maskUtils'

const registrations = new Map<FieldType, FieldRegistration>()

const fieldLabels: Record<FieldType, string> = {
  text: '文本',
  kv: 'KV字段',
  maskedKv: '脱敏KV',
  divider: '分割线',
  image: '图片',
  qrcode: '二维码',
  table: '表格',
  kvList: 'KV列表',
}

export function registerField(registration: FieldRegistration): void {
  registrations.set(registration.type, registration)
}

export function getFieldRegistration(type: FieldType): FieldRegistration | undefined {
  return registrations.get(type)
}

export function getAllFieldTypes(): FieldRegistration[] {
  return Array.from(registrations.values())
}

export function getDefaultProps(type: FieldType): Record<string, any> {
  return { ...fieldDefaults[type] }
}

export function getConfigSchema(type: FieldType) {
  return fieldSchemas[type] || []
}

export function getFieldLabel(type: FieldType): string {
  return fieldLabels[type] || type
}

export function resolveFieldValue(valueKey: string, data?: FieldValueData): string {
  if (data && data[valueKey] !== undefined) return String(data[valueKey])
  if (mockDataSources[valueKey]) return mockDataSources[valueKey]
  return valueKey || '***'
}

export function toInlineHTML(item: LayoutItem, data?: FieldValueData): string {
  const reg = registrations.get(item.type)
  if (!reg) return ''
  return reg.toInlineHTML(item.props, data)
}

// Inline HTML generators per field type
function escapeHTML(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function baseTextStyle(props: Record<string, any>): string {
  const fontWeight = props.bold ? 'bold' : 'normal'
  const bg = props.inverseColor ? props.color : 'transparent'
  const fg = props.inverseColor ? '#ffffff' : props.color
  return `font-size:${props.fontSize}px;color:${fg};background-color:${bg};text-align:${props.align};font-weight:${fontWeight};margin-top:${props.marginTop}px;margin-bottom:${props.marginBottom}px;padding:${props.inverseColor ? '2px 4px' : '0'};`
}

function textToHTML(props: Record<string, any>): string {
  return `<div style="${baseTextStyle(props)}">${escapeHTML(props.content)}</div>`
}

function kvToHTML(props: Record<string, any>, data?: FieldValueData): string {
  const value = resolveFieldValue(props.valueKey, data)
  return `<div style="${baseTextStyle(props)}">${escapeHTML(props.label || '字段')}: ${escapeHTML(value)}</div>`
}

function maskedKvToHTML(props: Record<string, any>, data?: FieldValueData): string {
  let value = resolveFieldValue(props.valueKey, data)
  if (props.masked) {
    value = maskValue(value)
  }
  return `<div style="${baseTextStyle(props)}">${escapeHTML(props.label || '字段')}: ${escapeHTML(value)}</div>`
}

function dividerToHTML(props: Record<string, any>): string {
  return `<div style="margin-top:${props.marginTop}px;margin-bottom:${props.marginBottom}px;"><hr style="border-top-width:${props.lineWidth}px;border-top-color:${props.lineColor};border-top-style:${props.lineStyle};margin:0;" /></div>`
}

function imageToHTML(props: Record<string, any>): string {
  if (!props.src) return ''
  const widthStyle = props.stretch ? 'width:100%;' : `width:${props.width}px;height:${props.height}px;`
  return `<div style="text-align:center;"><img src="${escapeHTML(props.src)}" style="${widthStyle}" /></div>`
}

function qrcodeToHTML(props: Record<string, any>, data?: FieldValueData): string {
  const content = resolveFieldValue(props.contentKey, data)
  const size = props.size || 40
  return `<div style="text-align:center;"><div style="display:inline-flex;width:${size}px;height:${size}px;border:1px solid #000;align-items:center;justify-content:center;font-size:8px;overflow:hidden;">${escapeHTML(content)}</div></div>`
}

function tableToHTML(props: Record<string, any>): string {
  const columns = Array.isArray(props.columns) && props.columns.length > 0
    ? props.columns
    : [
        { key: 'name', label: '品名', visible: true },
        { key: 'price', label: '单价', visible: true },
        { key: 'quantity', label: '数量', visible: true },
        { key: 'subtotal', label: '小计', visible: true },
      ]

  const visibleCols = columns.filter((c: any) => c.visible !== false)
  const rows = defaultMockItems

  const headerCells = visibleCols
    .map((c: any) => `<th style="text-align:left;border-bottom:1px solid #000;padding:2px 4px;">${escapeHTML(c.label)}</th>`)
    .join('')
  const header = props.showHeader !== false ? `<thead><tr>${headerCells}</tr></thead>` : ''

  const bodyRows = rows
    .map((row: any) => {
      const cells = visibleCols
        .map((c: any) => {
          const val = row[c.key]
          const display = typeof val === 'number' ? val.toFixed(2) : String(val ?? '')
          const align = c.key === 'name' ? 'left' : 'right'
          return `<td style="text-align:${align};padding:2px 4px;">${escapeHTML(display)}</td>`
        })
        .join('')
      return `<tr>${cells}</tr>`
    })
    .join('')

  return `<table style="width:100%;border-collapse:collapse;font-size:12px;">${header}<tbody>${bodyRows}</tbody></table>`
}

function kvListToHTML(props: Record<string, any>, data?: FieldValueData): string {
  const items = Array.isArray(props.items) ? props.items : []
  if (items.length === 0) return ''
  const rows = items
    .map((item: any) => {
      const value = resolveFieldValue(item.valueKey, data)
      return `<div style="font-size:12px;color:#000000;display:flex;justify-content:space-between;">${escapeHTML(item.label || '')}: ${escapeHTML(value)}</div>`
    })
    .join('')
  return rows
}

function dishTableToHTML(props: Record<string, any>): string {
  const columns = Array.isArray(props.columns) && props.columns.length > 0
    ? props.columns
    : [
        { key: 'name', label: '品项', visible: true },
        { key: 'price', label: '单价', visible: true },
        { key: 'quantity', label: '数量', visible: true },
        { key: 'subtotal', label: '小计', visible: true },
        { key: 'discountPrice', label: '优惠价', visible: true },
        { key: 'memberPrice', label: '会员价', visible: true },
      ]

  const visibleCols = columns.filter((c: any) => c.visible !== false)
  const rows = defaultMockItems
  const isExtra = props.isExtraInfo === true

  const headerCells = visibleCols
    .map((c: any) => `<th style="text-align:left;border-bottom:1px solid #000;padding:2px 4px;">${escapeHTML(c.label)}</th>`)
    .join('')
  const header = props.showHeader !== false ? `<thead><tr>${headerCells}</tr></thead>` : ''

  const bodyRows = rows
    .map((row: any) => {
      const cells = visibleCols
        .map((c: any) => {
          const val = row[c.key]
          const display = typeof val === 'number' ? val.toFixed(2) : String(val ?? '')
          const align = c.key === 'name' ? 'left' : 'right'
          const indent = (c.key === 'name' && isExtra) ? 'padding-left:16px;' : ''
          return `<td style="text-align:${align};padding:2px 4px;${indent}">${escapeHTML(display)}</td>`
        })
        .join('')
      return `<tr>${cells}</tr>`
    })
    .join('')

  return `<table style="width:100%;border-collapse:collapse;font-size:12px;">${header}<tbody>${bodyRows}</tbody></table>`
}

// Register all built-in field types
registerField({ type: 'text', label: '文本', defaultProps: fieldDefaults.text, configSchema: fieldSchemas.text, toInlineHTML: textToHTML })
registerField({ type: 'kv', label: 'KV字段', defaultProps: fieldDefaults.kv, configSchema: fieldSchemas.kv, toInlineHTML: kvToHTML })
registerField({ type: 'maskedKv', label: '脱敏KV', defaultProps: fieldDefaults.maskedKv, configSchema: fieldSchemas.maskedKv, toInlineHTML: maskedKvToHTML })
registerField({ type: 'divider', label: '分割线', defaultProps: fieldDefaults.divider, configSchema: fieldSchemas.divider, toInlineHTML: dividerToHTML })
registerField({ type: 'image', label: '图片', defaultProps: fieldDefaults.image, configSchema: fieldSchemas.image, toInlineHTML: imageToHTML })
registerField({ type: 'qrcode', label: '二维码', defaultProps: fieldDefaults.qrcode, configSchema: fieldSchemas.qrcode, toInlineHTML: qrcodeToHTML })
registerField({ type: 'table', label: '表格', defaultProps: fieldDefaults.table, configSchema: fieldSchemas.table, toInlineHTML: tableToHTML })
registerField({ type: 'kvList', label: 'KV列表', defaultProps: fieldDefaults.kvList, configSchema: fieldSchemas.kvList, toInlineHTML: kvListToHTML })
registerField({ type: 'dishTable', label: '菜品表格', defaultProps: fieldDefaults.dishTable, configSchema: fieldSchemas.dishTable, toInlineHTML: dishTableToHTML })
