import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useTemplateStore } from '@designer/stores/templateStore'

describe('Integration: Multi-Template CRUD', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  it('creates multiple templates', () => {
    const store = useTemplateStore()
    store.createTemplate('堂食小票')
    store.createTemplate('外卖小票')
    expect(store.templates).toHaveLength(3) // default + 2 new
  })

  it('switches between templates', () => {
    const store = useTemplateStore()
    const t1 = store.createTemplate('堂食小票')
    const t2 = store.createTemplate('外卖小票')
    store.addField('text')
    store.switchTemplate(t1.id)
    expect(store.activeTemplate?.name).toBe('堂食小票')
    expect(store.activeLayout).toHaveLength(0)
    store.switchTemplate(t2.id)
    expect(store.activeLayout).toHaveLength(1)
  })

  it('renames a template', () => {
    const store = useTemplateStore()
    const t = store.createTemplate('原名')
    store.renameTemplate(t.id, '新名')
    expect(store.templates.find(tmpl => tmpl.id === t.id)?.name).toBe('新名')
  })

  it('deletes a template and switches to next', () => {
    const store = useTemplateStore()
    store.createTemplate('模板1')
    const t2 = store.createTemplate('模板2')
    store.deleteTemplate(store.templates[0].id) // delete default
    expect(store.templates).toHaveLength(2)
  })

  it('deletes last custom template, default remains', () => {
    const store = useTemplateStore()
    const t = store.createTemplate('唯一模板')
    store.deleteTemplate(t.id)
    expect(store.templates).toHaveLength(1) // default remains
    expect(store.activeTemplate?.name).toBe('默认小票模板')
  })
})
