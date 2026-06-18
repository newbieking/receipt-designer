import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useTemplateStore } from '../../src/stores/templateStore'

describe('Integration: Print Settings Persistence', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  it('saves print settings with template', () => {
    const store = useTemplateStore()
    store.updatePrintSettings({ paperWidth: 58, paperHeight: 50, copies: 3 })

    const raw = localStorage.getItem('receipt-designer-data')
    expect(raw).toBeTruthy()
    const data = JSON.parse(raw!)
    const template = data.templates[0]
    expect(template.printSettings.paperWidth).toBe(58)
    expect(template.printSettings.paperHeight).toBe(50)
    expect(template.printSettings.copies).toBe(3)
  })

  it('restores print settings after reload', () => {
    const store = useTemplateStore()
    store.updatePrintSettings({ paperWidth: 210, orientation: 1, marginTop: 15 })

    setActivePinia(createPinia())
    const store2 = useTemplateStore()

    expect(store2.activeTemplate?.printSettings.paperWidth).toBe(210)
    expect(store2.activeTemplate?.printSettings.orientation).toBe(1)
    expect(store2.activeTemplate?.printSettings.marginTop).toBe(15)
  })

  it('print settings are independent per template', () => {
    const store = useTemplateStore()
    store.updatePrintSettings({ paperWidth: 58 })
    const t2 = store.createTemplate('模板2')
    store.updatePrintSettings({ paperWidth: 210 })

    store.switchTemplate(store.templates[0].id)
    expect(store.activeTemplate?.printSettings.paperWidth).toBe(58)

    store.switchTemplate(t2.id)
    expect(store.activeTemplate?.printSettings.paperWidth).toBe(210)
  })

  it('default template has default print settings', () => {
    const store = useTemplateStore()
    const ps = store.activeTemplate?.printSettings
    expect(ps).toBeTruthy()
    expect(ps?.paperWidth).toBe(80)
    expect(ps?.paperHeight).toBe(200)
    expect(ps?.orientation).toBe(1)
    expect(ps?.copies).toBe(1)
    expect(ps?.marginTop).toBe(5)
    expect(ps?.remotePreview).toBe(false)
  })
})
