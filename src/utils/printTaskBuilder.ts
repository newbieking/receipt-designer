import type { LayoutItem, PrintSettings } from '@/types'
import { generatePrintHTML } from './generatePrintHTML'
import { useCLODOP } from '@/composables/useCLODOP'

export function buildPrintTask(
  layout: LayoutItem[],
  printSettings: PrintSettings,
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

  const orient = ps.paperType === 'receipt' ? 3 : (ps.orientation || 1)
  const w = ps.paperWidth * 10
  const h = ps.paperType === 'receipt' ? 0 : ps.paperHeight * 10

  if (lodopName && lodopName !== 'CreateCustomPage') {
    LODOP.SET_PRINT_PAGESIZE(orient, 0, 0, lodopName)
  } else {
    LODOP.SET_PRINT_PAGESIZE(orient, w, h, 'CreateCustomPage')
  }

  const PRINTABLE_MARGIN = 4 // mm — printer non-printable area (2mm each side)
  const contentW = ps.paperWidth - PRINTABLE_MARGIN

  const html = generatePrintHTML(layout, contentW)

  if (ps.paperType === 'receipt') {
    LODOP.ADD_PRINT_HTM(ps.offsetTop + 'mm', ps.offsetLeft + 'mm', contentW + 'mm', '100%', html)
  } else {
    LODOP.ADD_PRINT_HTM(ps.offsetTop + 'mm', ps.offsetLeft + 'mm', contentW + 'mm', ps.paperHeight + 'mm', html)
  }

  if (ps.copies > 1) {
    LODOP.SET_PRINT_COPIES(ps.copies)
  }

  return true
}

export function previewPrint(
  layout: LayoutItem[],
  printSettings: PrintSettings,
): boolean {
  const success = buildPrintTask(layout, printSettings)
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
): boolean {
  const success = buildPrintTask(layout, printSettings)
  if (!success) return false
  const { getLODOP } = useCLODOP()
  const LODOP = getLODOP()
  if (!LODOP) return false
  LODOP.PRINT()
  return true
}
