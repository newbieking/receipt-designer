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

  const isReceipt = !printSettings.lodopName

  LODOP.PRINT_INIT('receipt-designer-task')

  if (printSettings.printerName) {
    LODOP.SET_PRINTER_INDEX(printSettings.printerName)
  }

  const html = generatePrintHTML(layout, receiptWidth)
  const contentWidth = printSettings.paperWidth - printSettings.marginLeft - printSettings.marginRight

  if (isReceipt) {
    // Receipt: continuous paper, height = 100%, orient = 3
    LODOP.ADD_PRINT_HTM(
      printSettings.marginTop + 'mm',
      printSettings.marginLeft + 'mm',
      contentWidth + 'mm',
      '100%',
      html,
    )
    console.log('[Print] SET_PRINT_PAGESIZE receipt:', { w: printSettings.paperWidth + 'mm', h: 45 })
    LODOP.SET_PRINT_PAGESIZE(3, printSettings.paperWidth + 'mm', 45, '')
  } else {
    // Standard: fixed size paper (A4/A5/third)
    LODOP.ADD_PRINT_HTM(
      printSettings.marginTop + 'mm',
      printSettings.marginLeft + 'mm',
      contentWidth + 'mm',
      (printSettings.paperHeight - printSettings.marginTop - printSettings.marginBottom) + 'mm',
      html,
    )
    const orient = printSettings.orientation
    const w = printSettings.paperWidth + 'mm'
    const h = printSettings.paperHeight + 'mm'
    console.log('[Print] SET_PRINT_PAGESIZE standard:', { orient, w, h, name: printSettings.lodopName })
    LODOP.SET_PRINT_PAGESIZE(orient, w, h, printSettings.lodopName)
  }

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
