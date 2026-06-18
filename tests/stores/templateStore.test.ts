import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useTemplateStore } from '@designer/stores/templateStore'

describe('templateStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  it('starts with default template', () => {
    const store = useTemplateStore()
    expect(store.templates).toHaveLength(1)
    expect(store.activeTemplate?.name).toBe('默认小票模板')
    expect(store.activeLayout.length).toBeGreaterThan(0)
  })

  it('creates a template', () => {
    const store = useTemplateStore()
    const template = store.createTemplate('测试模板')
    expect(template.name).toBe('测试模板')
    expect(store.templates).toHaveLength(2)
    expect(store.activeTemplateId).toBe(template.id)
  })

  it('switches template', () => {
    const store = useTemplateStore()
    const t1 = store.createTemplate('模板1')
    const t2 = store.createTemplate('模板2')
    store.switchTemplate(t1.id)
    expect(store.activeTemplateId).toBe(t1.id)
  })

  it('renames template', () => {
    const store = useTemplateStore()
    const t = store.createTemplate('原名')
    store.renameTemplate(t.id, '新名')
    expect(store.templates.find(tmpl => tmpl.id === t.id)?.name).toBe('新名')
  })

  it('deletes template', () => {
    const store = useTemplateStore()
    store.createTemplate('模板1')
    store.createTemplate('模板2')
    const id = store.templates[1].id
    store.deleteTemplate(id)
    expect(store.templates).toHaveLength(2)
  })

  it('adds field to active template', () => {
    const store = useTemplateStore()
    const initialLen = store.activeLayout.length
    store.addField('text')
    expect(store.activeLayout).toHaveLength(initialLen + 1)
    expect(store.activeLayout[store.activeLayout.length - 1].type).toBe('text')
  })

  it('adds field at specific index', () => {
    const store = useTemplateStore()
    store.addField('divider', 0)
    expect(store.activeLayout[0].type).toBe('divider')
  })

  it('removes field', () => {
    const store = useTemplateStore()
    const fieldId = store.activeLayout[0].id
    const initialLen = store.activeLayout.length
    store.removeField(fieldId)
    expect(store.activeLayout).toHaveLength(initialLen - 1)
  })

  it('updates field props', () => {
    const store = useTemplateStore()
    const fieldId = store.activeLayout[0].id
    store.updateFieldProps(fieldId, { content: '新内容' })
    expect(store.activeLayout[0].props.content).toBe('新内容')
  })

  it('moves field', () => {
    const store = useTemplateStore()
    const firstType = store.activeLayout[0].type
    const secondType = store.activeLayout[1].type
    store.moveField(1, 0)
    expect(store.activeLayout[0].type).toBe(secondType)
    expect(store.activeLayout[1].type).toBe(firstType)
  })

  it('persists to localStorage', () => {
    const store = useTemplateStore()
    store.createTemplate('持久化测试')
    const raw = localStorage.getItem('receipt-designer-data')
    expect(raw).toBeTruthy()
    const data = JSON.parse(raw!)
    expect(data.templates.find((t: any) => t.name === '持久化测试')).toBeTruthy()
  })

  it('selects and clears field', () => {
    const store = useTemplateStore()
    const fieldId = store.activeLayout[0].id
    store.selectField(fieldId)
    expect(store.selectedFieldId).toBe(fieldId)
    expect(store.selectedField?.id).toBe(fieldId)
    store.clearSelection()
    expect(store.selectedFieldId).toBeNull()
  })
})
