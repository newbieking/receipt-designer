import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useTemplateStore } from '@designer/stores/templateStore'
import { generatePrintHTML } from '@designer/utils/generatePrintHTML'

describe('Integration: Print Export', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  it('generates valid HTML for a complete receipt', () => {
    const store = useTemplateStore()
    store.createTemplate('完整小票')
    store.addField('text')
    store.addField('divider')
    store.addField('kv')
    store.addField('image')
    store.addField('table')

    const html = generatePrintHTML(store.activeLayout, 80)

    // Contract: single div container
    expect(html).toMatch(/^<div/)
    expect(html).toMatch(/<\/div>$/)

    // Contract: no style tags
    expect(html).not.toContain('<style')

    // Contract: no class attributes
    expect(html).not.toContain('class=')

    // Contract: no link tags
    expect(html).not.toContain('<link')

    // Contract: no script tags
    expect(html).not.toContain('<script')

    // Contract: uses px units
    expect(html).toContain('px')

    // Contract: contains receipt width
    expect(html).toContain('width:80mm')
  })

  it('excludes hidden fields from export', () => {
    const store = useTemplateStore()
    store.createTemplate()
    store.addField('text')
    store.addField('kv')
    store.updateFieldProps(store.activeLayout[1].id, { label: '隐藏字段' })

    // KV field should be visible by default
    let html = generatePrintHTML(store.activeLayout)
    expect(html).toContain('隐藏字段')

    // Hide the field - simulate by setting visible to false
    store.activeLayout[1].visible = false
    html = generatePrintHTML(store.activeLayout)
    expect(html).not.toContain('隐藏字段')
  })
})
