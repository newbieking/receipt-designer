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
  if (lodopName === 'CreateCustomPage') {
    // Custom fixed size: use CreateCustomPage to register in Windows
    const orient = ps.orientation || 1
    const w = ps.paperWidth * 10
    const h = ps.paperHeight * 10
    LODOP.SET_PRINT_PAGESIZE(orient, w, h, 'CreateCustomPage')
  } else if (lodopName) {
    // Standard paper (A4/A5): width=0, height=0, system resolves via name
    const orient = ps.orientation || 1
    LODOP.SET_PRINT_PAGESIZE(orient, 0, 0, lodopName)
  } else {
    // Receipt: orient=3 (width fixed, height auto)
    const w = ps.paperWidth * 10
    LODOP.SET_PRINT_PAGESIZE(3, w, 0, '')
  }

  // ADD_PRINT_HTM
  const html = generatePrintHTML(layout, receiptWidth)
  const contentWidth = ps.paperWidth - ps.marginLeft - ps.marginRight

  if (!lodopName) {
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
