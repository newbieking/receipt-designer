/**
 * CLODOP 适配层
 *
 * 统一的 CLODOP 打印服务入口。
 * 独立运行时委托 useCLODOP (script 标签加载)。
 * 迁移到 ql-pms-pc 时，替换内部实现为 @/utils/lodop/index 即可。
 *
 * 参考项目接口 (ql-pms-pc/src/utils/lodop/index.tsx):
 *   getPrinterList() → LodopPrinter[]
 *   previewHtml(pageSpec, top, left, printNum, template, printerName, strHtm)
 *   printHtml(pageSpec, top, left, printNum, template, printerName, boolPreview, strHtm)
 */

import type { PrintSettings } from '@/types'
import { useCLODOP } from '@/composables/useCLODOP'

// ── 外部 LODOP 注入 ──────────────────────────────────
// 宿主项目可通过 setExternalLODOP() 注入已有的 LODOP 实例

let externalLODOP: any = null

/**
 * 注入宿主项目的 LODOP 实例
 * 调用后 getLODOP() 将优先返回此实例
 */
export function setExternalLODOP(lodop: any) {
  externalLODOP = lodop
}

// ── 纸张规格映射 ──────────────────────────────────────

export enum PageSpecEnum {
  ONE_THIRD = 'ONE_THIRD',
  A4 = 'A4',
  A5 = 'A5',
  mm80 = 'mm80',
  mm58 = 'mm58',
}

export interface PaperConfig {
  pageSpec: PageSpecEnum
  paperWidth: number   // mm
  paperHeight: number  // mm (0 = auto/receipt)
  orientation: 1 | 3   // 1=portrait, 3=landscape(receipt)
  printWidth: number   // mm — HTML 内容宽度
  printHeight: number  // mm — HTML 内容高度 (0=100%)
}

export function resolvePageSpec(paperWidth: number, paperType: 'receipt' | 'standard'): PageSpecEnum {
  if (paperType === 'receipt') {
    return paperWidth <= 60 ? PageSpecEnum.mm58 : PageSpecEnum.mm80
  }
  return PageSpecEnum.A4
}

export const PAGE_SPEC_CONFIG: Record<PageSpecEnum, PaperConfig> = {
  [PageSpecEnum.A4]:         { pageSpec: PageSpecEnum.A4,         paperWidth: 210, paperHeight: 297, orientation: 1, printWidth: 190, printHeight: 270 },
  [PageSpecEnum.A5]:         { pageSpec: PageSpecEnum.A5,         paperWidth: 210, paperHeight: 297, orientation: 1, printWidth: 190, printHeight: 130 },
  [PageSpecEnum.ONE_THIRD]:  { pageSpec: PageSpecEnum.ONE_THIRD,  paperWidth: 210, paperHeight: 297, orientation: 1, printWidth: 190, printHeight: 85 },
  [PageSpecEnum.mm80]:       { pageSpec: PageSpecEnum.mm80,       paperWidth: 85,  paperHeight: 0,   orientation: 3, printWidth: 72,  printHeight: 0 },
  [PageSpecEnum.mm58]:       { pageSpec: PageSpecEnum.mm58,       paperWidth: 58,  paperHeight: 0,   orientation: 3, printWidth: 48,  printHeight: 0 },
}

// ── 打印机 ────────────────────────────────────────────

export interface LodopPrinter {
  value: number
  printerName: string
}

export async function getPrinterList(): Promise<LodopPrinter[]> {
  const { initCLODOP, loadPrinters } = useCLODOP()
  await initCLODOP()
  const names = await loadPrinters()
  return names.map((name, i) => ({ value: i, printerName: name }))
}

export async function getMacAddress(): Promise<string> {
  const { initCLODOP, getLODOP } = useCLODOP()
  await initCLODOP()
  const LODOP = getLODOP()
  if (!LODOP) return ''
  try {
    return LODOP.GET_SYSTEM_INFO('NetworkAdapter.1.PhysicalAddress') || ''
  } catch {
    return ''
  }
}

// ── LODOP 初始化 ──────────────────────────────────────

export async function initCLODOP(): Promise<boolean> {
  if (externalLODOP) return true
  const { initCLODOP: init } = useCLODOP()
  return init()
}

export function getLODOP() {
  if (externalLODOP) return externalLODOP
  const { getLODOP: get } = useCLODOP()
  return get()
}

// ── 打印任务构建 ──────────────────────────────────────

interface LodopTaskOptions {
  pageSpec: PageSpecEnum
  top: number       // mm — CLODOP offsetTop
  left: number      // mm — CLODOP offsetLeft
  printNum: number
  templateName: string
  printerName?: string
  html: string
}

/**
 * 构建 CLODOP 打印任务
 * 参考项目 createLodop() 的等价实现
 */
export function createPrintTask(options: LodopTaskOptions): boolean {
  const LODOP = getLODOP()
  if (!LODOP) return false

  const { pageSpec, top, left, printNum, templateName, printerName, html } = options
  const config = PAGE_SPEC_CONFIG[pageSpec]

  LODOP.PRINT_INITA(0, 0, 555, 555, templateName)

  if (printerName) {
    LODOP.SET_PRINTER_INDEXA(printerName)
  }

  if (config.orientation === 1) {
    // 标准纸张
    LODOP.ADD_PRINT_HTM(`${top}mm`, `${left}mm`, `${config.printWidth}mm`, `${config.printHeight}mm`, html)
    LODOP.SET_PRINT_PAGESIZE(config.orientation, `${config.paperWidth}mm`, `${config.paperHeight}mm`, '')
  } else {
    // 小票纸张
    LODOP.ADD_PRINT_HTM(`${top}mm`, `${left}mm`, `${config.printWidth}mm`, '100%', html)
    LODOP.SET_PRINT_PAGESIZE(3, `${config.paperWidth}mm`, 45, '')
  }

  if (printNum > 1) {
    LODOP.SET_PRINT_COPIES(printNum)
  }

  return true
}

/**
 * 预览打印
 * 参考项目 previewHtml() 的等价实现
 */
export function previewPrint(options: LodopTaskOptions): boolean {
  const success = createPrintTask(options)
  if (!success) return false
  const LODOP = getLODOP()
  if (!LODOP) return false
  const flag = LODOP.PREVIEW()
  return flag !== 0
}

/**
 * 直接打印
 * 参考项目 printHtml() 的等价实现
 */
export function directPrint(options: LodopTaskOptions): boolean {
  const success = createPrintTask(options)
  if (!success) return false
  const LODOP = getLODOP()
  if (!LODOP) return false
  const flag = LODOP.PRINT()
  return flag !== 0
}

// ── PrintSettings → LodopTaskOptions 转换 ─────────────

const PRINTABLE_MARGIN = 4 // mm

export function buildTaskOptions(
  settings: PrintSettings,
  html: string,
  templateName = 'receipt-designer',
): LodopTaskOptions {
  const pageSpec = resolvePageSpec(settings.paperWidth, settings.paperType)
  const contentW = settings.paperWidth - PRINTABLE_MARGIN
  return {
    pageSpec,
    top: settings.offsetTop,
    left: settings.offsetLeft,
    printNum: settings.copies,
    templateName,
    printerName: settings.printerName || undefined,
    html: `<div style="width:${contentW}mm">${html}</div>`,
  }
}
