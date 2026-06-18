import type { ScenarioFieldRegistration } from '@ql/receipt-designer'
import type { FieldValueData } from '@ql/receipt-designer'
import { defaultMockItems } from './mock-data'

function escapeHTML(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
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
          const indent = (c.key === 'name' && row.isExtra) ? 'padding-left:16px;' : ''
          return `<td style="text-align:${align};padding:2px 4px;${indent}">${escapeHTML(display)}</td>`
        })
        .join('')
      return `<tr>${cells}</tr>`
    })
    .join('')

  return `<table style="width:100%;border-collapse:collapse;font-size:12px;">${header}<tbody>${bodyRows}</tbody></table>`
}

export const dishTableFieldType: ScenarioFieldRegistration = {
  type: 'dishTable',
  label: '菜品表格',
  defaultProps: {
    columns: [
      { key: 'name', label: '品项', visible: true },
      { key: 'price', label: '单价', visible: true },
      { key: 'quantity', label: '数量', visible: true },
      { key: 'subtotal', label: '小计', visible: true },
      { key: 'discountPrice', label: '优惠价', visible: true },
      { key: 'memberPrice', label: '会员价', visible: true },
    ],
    showHeader: true,
  },
  configSchema: [
    { key: 'showHeader', label: '显示表头', type: 'toggle', default: true },
  ],
  toInlineHTML: dishTableToHTML as (props: Record<string, any>, data?: FieldValueData) => string,
}
