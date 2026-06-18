import { describe, it, expect, beforeEach } from 'vitest'
import { buildPrintTask, previewPrint, directPrint } from '@designer/utils/printTaskBuilder'
import type { LayoutItem, PrintSettings } from '@designer/types'
import { defaultPrintSettings } from '@designer/types'

const mockLayout: LayoutItem[] = [
  { id: '1', type: 'text', props: { content: 'Test', fontSize: 14, color: '#000', align: 'left', bold: false, marginTop: 0, marginBottom: 0 }, visible: true },
]

const testSettings: PrintSettings = {
  ...defaultPrintSettings,
  printerName: 'HP Printer',
  paperWidth: 80,
  paperHeight: 200,
  orientation: 1,
  marginTop: 10,
  marginBottom: 10,
  marginLeft: 5,
  marginRight: 5,
  copies: 2,
  remotePreview: false,
}

describe('printTaskBuilder', () => {
  beforeEach(() => {
    delete (window as any).LODOP
  })

  it('returns false when CLODOP not available', () => {
    expect(buildPrintTask(mockLayout, testSettings, 80)).toBe(false)
    expect(previewPrint(mockLayout, testSettings, 80)).toBe(false)
    expect(directPrint(mockLayout, testSettings, 80)).toBe(false)
  })

  it('calls CLODOP API sequence correctly for buildPrintTask', () => {
    const calls: string[] = []
    ;(window as any).LODOP = {
      PRINT_INIT: (name: string) => { calls.push(`PRINT_INIT:${name}`) },
      SET_PRINT_PAGESIZE: (...args: any[]) => {
        calls.push(`SET_PRINT_PAGESIZE:${args.join(':')}`)
      },
      SET_PRINT_COPIES: (n: number) => { calls.push(`SET_PRINT_COPIES:${n}`) },
      SET_PRINTER_INDEX: (name: string) => { calls.push(`SET_PRINTER_INDEX:${name}`) },
      ADD_PRINT_HTM: (...args: any[]) => { calls.push(`ADD_PRINT_HTM`) },
      PREVIEW: () => { calls.push('PREVIEW') },
      PRINT: () => { calls.push('PRINT') },
    }

    const result = buildPrintTask(mockLayout, testSettings, 80)
    expect(result).toBe(true)
    expect(calls[0]).toBe('PRINT_INIT:receipt-designer-task')
    expect(calls[1]).toBe('SET_PRINTER_INDEX:HP Printer')
    expect(calls[2]).toBe('SET_PRINT_PAGESIZE:3:800:0:CreateCustomPage')
    expect(calls[3]).toBe('ADD_PRINT_HTM')
    expect(calls[4]).toBe('SET_PRINT_COPIES:2')
  })

  it('uses 0,0,name for system paper name (A4)', () => {
    const calls: string[] = []
    ;(window as any).LODOP = {
      PRINT_INIT: () => {},
      SET_PRINT_PAGESIZE: (...args: any[]) => { calls.push(`SET_PRINT_PAGESIZE:${args.join(':')}`) },
      SET_PRINT_COPIES: () => {},
      SET_PRINTER_INDEX: () => {},
      ADD_PRINT_HTM: () => {},
      PREVIEW: () => {},
      PRINT: () => {},
    }
    const a4Settings: PrintSettings = { ...testSettings, paperType: 'standard', lodopName: 'A4', paperWidth: 210, paperHeight: 297, orientation: 1 }
    buildPrintTask(mockLayout, a4Settings, 210)
    expect(calls[0]).toBe('SET_PRINT_PAGESIZE:1:0:0:A4')
  })

  it('calls PREVIEW() for standard preview', () => {
    const calls: string[] = []
    ;(window as any).LODOP = {
      PRINT_INIT: () => {},
      SET_PRINT_PAGESIZE: () => {},
      SET_PRINT_COPIES: () => {},
      SET_PRINTER_INDEX: () => {},
      ADD_PRINT_HTM: () => {},
      PREVIEW: (mode?: number) => { calls.push(`PREVIEW:${mode}`) },
    }

    previewPrint(mockLayout, { ...testSettings, remotePreview: false }, 80)
    expect(calls[0]).toBe('PREVIEW:undefined')
  })

  it('calls PREVIEW(1) for remote preview', () => {
    const calls: string[] = []
    ;(window as any).LODOP = {
      PRINT_INIT: () => {},
      SET_PRINT_PAGESIZE: () => {},
      SET_PRINT_COPIES: () => {},
      SET_PRINTER_INDEX: () => {},
      ADD_PRINT_HTM: () => {},
      PREVIEW: (mode?: number) => { calls.push(`PREVIEW:${mode}`) },
    }

    previewPrint(mockLayout, { ...testSettings, remotePreview: true }, 80)
    expect(calls[0]).toBe('PREVIEW:1')
  })

  it('calls PRINT() for direct print', () => {
    const calls: string[] = []
    ;(window as any).LODOP = {
      PRINT_INIT: () => {},
      SET_PRINT_PAGESIZE: () => {},
      SET_PRINT_COPIES: () => {},
      SET_PRINTER_INDEX: () => {},
      ADD_PRINT_HTM: () => {},
      PRINT: () => { calls.push('PRINT') },
    }

    directPrint(mockLayout, testSettings, 80)
    expect(calls[0]).toBe('PRINT')
  })

  it('passes correct margins to ADD_PRINT_HTM', () => {
    let receivedArgs: any[] = []
    ;(window as any).LODOP = {
      PRINT_INIT: () => {},
      SET_PRINT_PAGESIZE: () => {},
      SET_PRINT_COPIES: () => {},
      SET_PRINTER_INDEX: () => {},
      ADD_PRINT_HTM: (...args: any[]) => { receivedArgs = args },
    }

    buildPrintTask(mockLayout, testSettings, 80)
    // Margins handled by HTML padding, ADD_PRINT_HTM uses full paper size
    expect(receivedArgs[0]).toBe(0)        // top: 0 (margin in HTML padding)
    expect(receivedArgs[1]).toBe(0)        // left: 0
    expect(receivedArgs[2]).toBe('80mm')   // full paper width
    expect(receivedArgs[3]).toBe('100%')   // receipt: continuous height
  })
})
