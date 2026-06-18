import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useTemplateStore } from '@designer/stores/templateStore'
import { loadFromStorage } from '@designer/composables/useLocalStorage'

describe('Integration: Save/Load', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  it('persists template data and restores after reload', () => {
    const store = useTemplateStore()
    store.createTemplate('集成测试模板')
    store.addField('text')
    store.addField('divider')
    store.updateFieldProps(store.activeLayout[0].id, { content: '测试内容' })

    // Simulate reload by creating a new Pinia instance
    setActivePinia(createPinia())
    const store2 = useTemplateStore()

    const target = store2.templates.find(t => t.name === '集成测试模板')
    expect(target).toBeTruthy()
    expect(target!.layout).toHaveLength(2)
    expect(target!.layout[0].type).toBe('text')
    expect(target!.layout[0].props.content).toBe('测试内容')
    expect(target!.layout[1].type).toBe('divider')
  })

  it('restores active template ID after reload', () => {
    const store = useTemplateStore()
    const t1 = store.createTemplate('模板1')
    store.createTemplate('模板2')
    store.switchTemplate(t1.id)

    setActivePinia(createPinia())
    const store2 = useTemplateStore()

    expect(store2.activeTemplateId).toBe(t1.id)
  })

  it('handles corrupted localStorage gracefully', () => {
    localStorage.setItem('receipt-designer-data', 'invalid json{{{')

    setActivePinia(createPinia())
    const store = useTemplateStore()

    // Should fall back to default template
    expect(store.templates).toHaveLength(1)
    expect(store.activeTemplate?.name).toBe('默认小票模板')
  })
})
