import { describe, it, expect, beforeEach } from 'vitest'
import { useCLODOP } from '@designer/composables/useCLODOP'

describe('useCLODOP', () => {
  beforeEach(() => {
    delete (window as any).LODOP
    delete (window as any).CLODOP
    delete (window as any).getLodop
    // Remove any dynamically added scripts
    document.querySelectorAll('script[src*="CLodop"]').forEach(el => el.remove())
  })

  it('detects CLODOP not available', () => {
    const { checkAvailability, isAvailable } = useCLODOP()
    const result = checkAvailability()
    expect(result).toBe(false)
    expect(isAvailable.value).toBe(false)
  })

  it('detects CLODOP available as LODOP', () => {
    (window as any).LODOP = {
      GET_PRINTER_COUNT: () => 0,
    }
    const { checkAvailability, isAvailable } = useCLODOP()
    const result = checkAvailability()
    expect(result).toBe(true)
    expect(isAvailable.value).toBe(true)
  })

  it('detects CLODOP available via CLODOP global', () => {
    const mockLODOP = { GET_PRINTER_COUNT: () => 0 }
    ;(window as any).CLODOP = mockLODOP
    const { checkAvailability, isAvailable } = useCLODOP()
    checkAvailability()
    expect(isAvailable.value).toBe(true)
    expect((window as any).LODOP).toBe(mockLODOP)
  })

  it('detects CLODOP available via getLodop()', () => {
    const mockLODOP = { GET_PRINTER_COUNT: () => 0 }
    ;(window as any).getLodop = () => mockLODOP
    const { checkAvailability, isAvailable } = useCLODOP()
    checkAvailability()
    expect(isAvailable.value).toBe(true)
    expect((window as any).LODOP).toBe(mockLODOP)
  })

  it('loads printer list when CLODOP available', async () => {
    (window as any).LODOP = {
      GET_PRINTER_COUNT: () => 3,
      GET_PRINTER_NAME: (i: number) => ['HP', 'Canon', 'Epson'][i],
    }
    const { loadPrinters, printers } = useCLODOP()
    const list = await loadPrinters()
    expect(list).toEqual(['HP', 'Canon', 'Epson'])
    expect(printers.value).toEqual(['HP', 'Canon', 'Epson'])
  })

  it('returns empty list when CLODOP not available', async () => {
    const { loadPrinters, printers } = useCLODOP()
    const list = await loadPrinters()
    expect(list).toEqual([])
    expect(printers.value).toEqual([])
  })

  it('handles printer load errors gracefully', async () => {
    (window as any).LODOP = {
      GET_PRINTER_COUNT: () => { throw new Error('CLODOP error') },
    }
    const { loadPrinters, printers } = useCLODOP()
    const list = await loadPrinters()
    expect(list).toEqual([])
    expect(printers.value).toEqual([])
  })

  it('getLODOP returns null when not available', () => {
    const { getLODOP } = useCLODOP()
    expect(getLODOP()).toBeNull()
  })

  it('getLODOP returns LODOP when available', () => {
    const mockLODOP = { PRINT_INIT: () => {} }
    ;(window as any).LODOP = mockLODOP
    const { getLODOP } = useCLODOP()
    expect(getLODOP()).toBe(mockLODOP)
  })

  it('initCLODOP attempts script loading when not available', async () => {
    const { initCLODOP, isLoadingScript } = useCLODOP()
    // This will try to load scripts and fail (no CLODOP service in test env)
    const result = await initCLODOP()
    expect(result).toBe(false)
    expect(isLoadingScript.value).toBe(false)
  })
})
