import type { LayoutItem, PrintSettings } from '@/types'
import { generatePrintHTML } from './generatePrintHTML'
import { useCLODOP } from '@/composables/useCLODOP'

export function buildPrintTask(
  layout: LayoutItem[],
  printSettings: PrintSettings,
  receiptWidth: number,
): boolean {
  const { getLODOP } = useCLODOP()
  const LODOP = getLODOP()
  if (!LODOP) return false

  LODOP.PRINT_INIT('receipt-designer-task')

  if (printSettings.printerName) {
    LODOP.SET_PRINTER_INDEX(printSettings.printerName)
  }

  const orient = printSettings.orientation
  const w = printSettings.paperWidth * 10
  const h = printSettings.paperHeight * 10
  const pageName = printSettings.lodopName || ''
  console.log('[Print] SET_PRINT_PAGESIZE:', { orient, w, h, pageName, rawW: printSettings.paperWidth, rawH: printSettings.paperHeight })
  LODOP.SET_PRINT_PAGESIZE(orient, w, h, pageName)

  const html = generatePrintHTML(layout, receiptWidth)
  const contentWidth = printSettings.paperWidth - printSettings.marginLeft - printSettings.marginRight

  LODOP.ADD_PRINT_HTM(
    printSettings.marginTop + 'mm',
    printSettings.marginLeft + 'mm',
    contentWidth + 'mm',
    'BottomMargin:' + printSettings.marginBottom + 'mm',
    html,
  )

  if (printSettings.copies > 1) {
    LODOP.SET_PRINT_COPIES(printSettings.copies)
  }

  return true
}

export function previewPrint(
  layout: LayoutItem[],
  printSettings: PrintSettings,
  receiptWidth: number,
): boolean {
  const success = buildPrintTask(layout, printSettings, receiptWidth)
  if (!success) return false

  const { getLODOP } = useCLODOP()
  const LODOP = getLODOP()
  if (!LODOP) return false

  if (printSettings.remotePreview) {
    LODOP.PREVIEW(1)
  } else {
    LODOP.PREVIEW()
  }
  return true
}

export function directPrint(
  layout: LayoutItem[],
  printSettings: PrintSettings,
  receiptWidth: number,
): boolean {
  const success = buildPrintTask(layout, printSettings, receiptWidth)
  if (!success) return false

  const { getLODOP } = useCLODOP()
  const LODOP = getLODOP()
  if (!LODOP) return false

  LODOP.PRINT()
  return true
}
