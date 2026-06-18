import type { LayoutItem, PrintSettings, FieldValueData } from '@designer/types'
import { groupIntoRows } from './layoutUtils'
import { toInlineHTML } from './fieldRegistry'

export function generatePrintHTML(
  layout: LayoutItem[],
  contentWidth: number,
  data?: FieldValueData,
): string {
  const visibleLayout = layout.filter((item) => item.visible !== false)
  const rows = groupIntoRows(visibleLayout)

  const rowsHTML = rows.map((row) => {
    if (row.items.length === 1) {
      return toInlineHTML(row.items[0], data)
    }
    const cellsHTML = row.items.map((item) => {
      const ratio = item.widthRatio || 1
      return `<div style="flex:${ratio};min-width:0;">${toInlineHTML(item, data)}</div>`
    }).join('\n')
    return `<div style="display:flex;">\n${cellsHTML}\n</div>`
  }).join('\n')

  return `<div style="width:${contentWidth}mm;box-sizing:border-box;font-family:SimSun,serif;">\n${rowsHTML}\n</div>`
}
