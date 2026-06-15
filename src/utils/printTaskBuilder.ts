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

  // SET_PRINT_PAGESIZE MUST be called BEFORE ADD_PRINT_HTM (per official samples)
  if (isReceipt) {
    // Receipt: orient=3 (width fixed, height auto), 0.1mm units
    const w = printSettings.paperWidth * 10
    console.log('[Print] receipt SET_PRINT_PAGESIZE:', { orient: 3, w, h: 0 })
    LODOP.SET_PRINT_PAGESIZE(3, w, 0, '')
  } else {
    // Standard: orient from settings, use paper name for fallback
    const orient = printSettings.orientation || 1
    const w = printSettings.paperWidth * 10
    const h = printSettings.paperHeight * 10
    const name = printSettings.lodopName
    console.log('[Print] standard SET_PRINT_PAGESIZE:', { orient, w, h, name })
    LODOP.SET_PRINT_PAGESIZE(orient, w, h, name)
  }

  const html = generatePrintHTML(layout, receiptWidth)
  const contentWidth = printSettings.paperWidth - printSettings.marginLeft - printSettings.marginRight

  if (isReceipt) {
    LODOP.ADD_PRINT_HTM(
      printSettings.marginTop + 'mm',
      printSettings.marginLeft + 'mm',
      contentWidth + 'mm',
      '100%',
      html,
    )
  } else {
    const contentHeight = printSettings.paperHeight - printSettings.marginTop - printSettings.marginBottom
    LODOP.ADD_PRINT_HTM(
      printSettings.marginTop + 'mm',
      printSettings.marginLeft + 'mm',
      contentWidth + 'mm',
      contentHeight + 'mm',
      html,
    )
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
