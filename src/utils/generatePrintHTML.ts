import type { LayoutItem, PrintSettings, FieldValueData } from '@/types'
import { groupIntoRows } from './layoutUtils'
import { toInlineHTML } from './fieldRegistry'

export function generatePrintHTML(layout: LayoutItem[], printSettings?: PrintSettings, data?: FieldValueData): string {
  const paperWidth = printSettings?.paperWidth ?? 80
  const mt = printSettings?.marginTop ?? 0
  const mb = printSettings?.marginBottom ?? 0
  const ml = printSettings?.marginLeft ?? 0
  const mr = printSettings?.marginRight ?? 0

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

  return `<div style="width:${paperWidth}mm;padding:${mt}mm ${mr}mm ${mb}mm ${ml}mm;box-sizing:border-box;font-family:SimSun,serif;">\n${rowsHTML}\n</div>`
}
