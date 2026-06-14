import type { FieldRegistration, FieldType, LayoutItem } from '@/types'
import { fieldDefaults, fieldSchemas } from '@/types/field-config'
import { defaultMockItems } from '@/types/mock-data'

const registrations = new Map<FieldType, FieldRegistration>()

const fieldLabels: Record<FieldType, string> = {
  text: '文本',
  divider: '分割线',
  toggle: '开关字段',
  image: '图片',
  itemList: '商品列表',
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

export function toInlineHTML(item: LayoutItem): string {
  const reg = registrations.get(item.type)
  if (!reg) return ''
  return reg.toInlineHTML(item.props)
}

// Inline HTML generators per field type
function textToHTML(props: Record<string, any>): string {
  const fontWeight = props.bold ? 'bold' : 'normal'
  return `<div style="font-size:${props.fontSize}px;color:${props.color};text-align:${props.align};font-weight:${fontWeight};margin-top:${props.marginTop}px;margin-bottom:${props.marginBottom}px;">${escapeHTML(props.content)}</div>`
}

function dividerToHTML(props: Record<string, any>): string {
  return `<div style="margin-top:${props.marginTop}px;margin-bottom:${props.marginBottom}px;"><hr style="border-top-width:${props.lineWidth}px;border-top-color:${props.lineColor};border-top-style:${props.lineStyle};margin:0;" /></div>`
}

function toggleToHTML(props: Record<string, any>): string {
  return `<div style="font-size:12px;color:#000000;">${escapeHTML(props.label || '字段')}: ***</div>`
}

function imageToHTML(props: Record<string, any>): string {
  if (!props.src) return ''
  return `<img src="${escapeHTML(props.src)}" style="width:${props.width}px;height:${props.height}px;" />`
}

function itemListToHTML(props: Record<string, any>): string {
  const subFields = Array.isArray(props.subFields) && props.subFields.length > 0
    ? props.subFields
    : [
        { key: 'name', label: '品名', visible: true },
        { key: 'price', label: '单价', visible: true },
        { key: 'quantity', label: '数量', visible: true },
        { key: 'subtotal', label: '小计', visible: true },
      ]

  const visibleFields = subFields.filter((sf: any) => sf.visible !== false)
  const rows = Array.isArray(props.mockData) && props.mockData.length > 0
    ? props.mockData
    : defaultMockItems

  const headerCells = visibleFields
    .map((sf: any) => `<th style="text-align:left;border-bottom:1px solid #000;padding:2px 4px;">${escapeHTML(sf.label)}</th>`)
    .join('')
  const header = props.showHeader !== false ? `<thead><tr>${headerCells}</tr></thead>` : ''

  const bodyRows = rows
    .map((row: any) => {
      const cells = visibleFields
        .map((sf: any) => {
          const val = row[sf.key]
          const display = typeof val === 'number' ? val.toFixed(2) : String(val ?? '')
          const align = sf.key === 'name' ? 'left' : 'right'
          return `<td style="text-align:${align};padding:2px 4px;">${escapeHTML(display)}</td>`
        })
        .join('')
      return `<tr>${cells}</tr>`
    })
    .join('')

  return `<table style="width:100%;border-collapse:collapse;font-size:12px;">${header}<tbody>${bodyRows}</tbody></table>`
}

function escapeHTML(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

// Register all built-in field types
registerField({ type: 'text', label: '文本', defaultProps: fieldDefaults.text, configSchema: fieldSchemas.text, toInlineHTML: textToHTML })
registerField({ type: 'divider', label: '分割线', defaultProps: fieldDefaults.divider, configSchema: fieldSchemas.divider, toInlineHTML: dividerToHTML })
registerField({ type: 'toggle', label: '开关字段', defaultProps: fieldDefaults.toggle, configSchema: fieldSchemas.toggle, toInlineHTML: toggleToHTML })
registerField({ type: 'image', label: '图片', defaultProps: fieldDefaults.image, configSchema: fieldSchemas.image, toInlineHTML: imageToHTML })
registerField({ type: 'itemList', label: '商品列表', defaultProps: fieldDefaults.itemList, configSchema: fieldSchemas.itemList, toInlineHTML: itemListToHTML })
