import type { LayoutItem } from '@/types'
import { toInlineHTML } from './fieldRegistry'

export function generatePrintHTML(layout: LayoutItem[], receiptWidth = 80): string {
  const fieldsHTML = layout
    .filter((item) => item.visible !== false)
    .map((item) => toInlineHTML(item))
    .join('\n')

  return `<div style="width:${receiptWidth}mm;font-family:SimSun,serif;">\n${fieldsHTML}\n</div>`
}
