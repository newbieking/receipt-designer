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

  const ps = printSettings
  const lodopName = ps.lodopName

  // SET_PRINT_PAGESIZE BEFORE ADD_PRINT_HTM
  const orient = ps.paperType === 'receipt' ? 3 : (ps.orientation || 1)
  const w = ps.paperWidth * 10
  const h = ps.paperType === 'receipt' ? 0 : ps.paperHeight * 10

  if (lodopName && lodopName !== 'CreateCustomPage') {
    // System paper name: width=0, height=0, system resolves
    LODOP.SET_PRINT_PAGESIZE(orient, 0, 0, lodopName)
  } else {
    // Fixed preset (CreateCustomPage) or receipt
    LODOP.SET_PRINT_PAGESIZE(orient, w, h, 'CreateCustomPage')
  }

  // ADD_PRINT_HTM
  const html = generatePrintHTML(layout, ps.paperWidth)
  const contentWidth = ps.paperWidth - ps.marginLeft - ps.marginRight

  if (ps.paperType === 'receipt') {
    // Receipt: height 100% (continuous paper)
    LODOP.ADD_PRINT_HTM(
      ps.marginTop + 'mm',
      ps.marginLeft + 'mm',
      contentWidth + 'mm',
      '100%',
      html,
    )
  } else {
    // Standard: fixed content area
    const contentHeight = ps.paperHeight - ps.marginTop - ps.marginBottom
    LODOP.ADD_PRINT_HTM(
      ps.marginTop + 'mm',
      ps.marginLeft + 'mm',
      contentWidth + 'mm',
      contentHeight + 'mm',
      html,
    )
  }

  if (ps.copies > 1) {
    LODOP.SET_PRINT_COPIES(ps.copies)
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
