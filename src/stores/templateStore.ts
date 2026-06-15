import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { ReceiptTemplate, LayoutItem, FieldType, PrintSettings } from '@/types'
import { defaultPrintSettings } from '@/types'
import { loadFromStorage, saveToStorage } from '@/composables/useLocalStorage'
import { getDefaultProps } from '@/utils/fieldRegistry'

export const useTemplateStore = defineStore('template', () => {
  const storage = loadFromStorage()
  const templates = ref<ReceiptTemplate[]>(storage.templates)
  const activeTemplateId = ref<string | null>(storage.activeTemplateId)
  const selectedFieldId = ref<string | null>(null)

  // Auto-create default template on first load
  if (templates.value.length === 0) {
    const defaultTemplate = createDefaultTemplate()
    templates.value.push(defaultTemplate)
    activeTemplateId.value = defaultTemplate.id
    syncStorage()
  }

  const activeTemplate = computed(() =>
    templates.value.find((t) => t.id === activeTemplateId.value) ?? null,
  )

  const activeLayout = computed(() => activeTemplate.value?.layout ?? [])

  const selectedField = computed((): LayoutItem | null => {
    if (!selectedFieldId.value || !activeTemplate.value) return null
    return activeTemplate.value.layout.find((f) => f.id === selectedFieldId.value) ?? null
  })

  function syncStorage() {
    saveToStorage({
      version: 1,
      templates: templates.value,
      activeTemplateId: activeTemplateId.value,
    })
  }

  function createDefaultTemplate(): ReceiptTemplate {
    return {
      id: crypto.randomUUID(),
      name: '默认小票模板',
      layout: [
        { id: crypto.randomUUID(), type: 'image', props: { ...getDefaultProps('image'), src: '', width: 60, height: 60 }, visible: true },
        { id: crypto.randomUUID(), type: 'kv', props: { ...getDefaultProps('kv'), label: '店铺名称', valueKey: 'storeName', fontSize: 20, bold: true, align: 'center' }, visible: true },
        { id: crypto.randomUUID(), type: 'text', props: { ...getDefaultProps('text'), content: 'TEL: 010-12345678', fontSize: 12, align: 'center', color: '#000000' }, visible: true },
        { id: crypto.randomUUID(), type: 'divider', props: { ...getDefaultProps('divider'), lineStyle: 'dashed' }, visible: true },
        { id: crypto.randomUUID(), type: 'kv', props: { ...getDefaultProps('kv'), label: '流水号', valueKey: 'transactionNo' }, visible: true },
        { id: crypto.randomUUID(), type: 'kv', props: { ...getDefaultProps('kv'), label: '下单时间', valueKey: 'orderTime' }, visible: true },
        { id: crypto.randomUUID(), type: 'divider', props: { ...getDefaultProps('divider') }, visible: true },
        { id: crypto.randomUUID(), type: 'table', props: { ...getDefaultProps('table') }, visible: true },
        { id: crypto.randomUUID(), type: 'divider', props: { ...getDefaultProps('divider'), lineStyle: 'dashed' }, visible: true },
        { id: crypto.randomUUID(), type: 'kv', props: { ...getDefaultProps('kv'), label: '支付金额', valueKey: 'totalAmount' }, visible: true },
        { id: crypto.randomUUID(), type: 'maskedKv', props: { ...getDefaultProps('maskedKv'), label: '手机号', valueKey: 'phone', masked: true }, visible: true },
        { id: crypto.randomUUID(), type: 'text', props: { ...getDefaultProps('text'), content: '谢谢惠顾，欢迎再来！', fontSize: 12, align: 'center', marginTop: 10 }, visible: true },
      ],
      receiptWidth: 80,
      printSettings: { ...defaultPrintSettings },
      version: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  }

  function createTemplate(name = '新模板'): ReceiptTemplate {
    const template: ReceiptTemplate = {
      id: crypto.randomUUID(),
      name,
      layout: [],
      receiptWidth: 80,
      printSettings: { ...defaultPrintSettings },
      version: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    templates.value.push(template)
    activeTemplateId.value = template.id
    syncStorage()
    return template
  }

  function deleteTemplate(id: string) {
    const idx = templates.value.findIndex((t) => t.id === id)
    if (idx === -1) return
    templates.value.splice(idx, 1)
    if (activeTemplateId.value === id) {
      activeTemplateId.value = templates.value[0]?.id ?? null
    }
    syncStorage()
  }

  function renameTemplate(id: string, newName: string) {
    const template = templates.value.find((t) => t.id === id)
    if (!template) return
    template.name = newName
    template.updatedAt = new Date().toISOString()
    syncStorage()
  }

  function switchTemplate(id: string) {
    if (templates.value.some((t) => t.id === id)) {
      activeTemplateId.value = id
      syncStorage()
    }
  }

  function addField(type: FieldType, index?: number, rowId?: string) {
    if (!activeTemplate.value) return
    const item: LayoutItem = {
      id: crypto.randomUUID(),
      type,
      props: getDefaultProps(type),
      visible: true,
      ...(rowId ? { rowId, widthRatio: 1 } : {}),
    }
    if (index !== undefined && index >= 0) {
      activeTemplate.value.layout.splice(index, 0, item)
    } else {
      activeTemplate.value.layout.push(item)
    }
    activeTemplate.value.updatedAt = new Date().toISOString()
    syncStorage()
    return item
  }

  function addBusinessField(type: FieldType, props: Record<string, any>, index?: number, rowId?: string) {
    if (!activeTemplate.value) return
    const item: LayoutItem = {
      id: crypto.randomUUID(),
      type,
      props: { ...props },
      visible: true,
      ...(rowId ? { rowId, widthRatio: 1 } : {}),
    }
    if (index !== undefined && index >= 0) {
      activeTemplate.value.layout.splice(index, 0, item)
    } else {
      activeTemplate.value.layout.push(item)
    }
    activeTemplate.value.updatedAt = new Date().toISOString()
    syncStorage()
    return item
  }

  function removeField(fieldId: string) {
    if (!activeTemplate.value) return
    const idx = activeTemplate.value.layout.findIndex((f) => f.id === fieldId)
    if (idx === -1) return
    activeTemplate.value.layout.splice(idx, 1)
    activeTemplate.value.updatedAt = new Date().toISOString()
    syncStorage()
  }

  function updateFieldProps(fieldId: string, props: Record<string, any>, rowId?: string) {
    if (!activeTemplate.value) return
    const field = activeTemplate.value.layout.find((f) => f.id === fieldId)
    if (!field) return
    field.props = { ...field.props, ...props }
    if (rowId !== undefined) {
      field.rowId = rowId || undefined
      if (rowId && !field.widthRatio) field.widthRatio = 1
    }
    activeTemplate.value.updatedAt = new Date().toISOString()
    syncStorage()
  }

  function moveField(fromIndex: number, toIndex: number, rowId?: string) {
    if (!activeTemplate.value) return
    const layout = activeTemplate.value.layout
    if (fromIndex < 0 || fromIndex >= layout.length) return
    if (toIndex < 0 || toIndex >= layout.length) return
    if (fromIndex === toIndex) return
    const [item] = layout.splice(fromIndex, 1)
    if (rowId) {
      item.rowId = rowId
      if (!item.widthRatio) item.widthRatio = 1
    } else {
      item.rowId = undefined
      item.widthRatio = undefined
    }
    layout.splice(toIndex, 0, item)
    activeTemplate.value.updatedAt = new Date().toISOString()
    syncStorage()
  }

  function joinRow(fromIndex: number, toIndex: number, rowId: string) {
    if (!activeTemplate.value) return
    const layout = activeTemplate.value.layout
    if (fromIndex < 0 || fromIndex >= layout.length) return
    const [item] = layout.splice(fromIndex, 1)
    const insertAt = Math.min(toIndex, layout.length)
    item.rowId = rowId
    if (!item.widthRatio) item.widthRatio = 1
    layout.splice(insertAt, 0, item)
    activeTemplate.value.updatedAt = new Date().toISOString()
    syncStorage()
  }

  function moveFieldOut(fromIndex: number, toIndex: number) {
    if (!activeTemplate.value) return
    const layout = activeTemplate.value.layout
    if (fromIndex < 0 || fromIndex >= layout.length) return
    const [item] = layout.splice(fromIndex, 1)
    const insertAt = Math.min(toIndex, layout.length)
    item.rowId = undefined
    item.widthRatio = undefined
    layout.splice(insertAt, 0, item)
    activeTemplate.value.updatedAt = new Date().toISOString()
    syncStorage()
  }

  function selectField(id: string) {
    selectedFieldId.value = id
  }

  function clearSelection() {
    selectedFieldId.value = null
  }

  function updatePrintSettings(settings: Partial<PrintSettings>) {
    if (!activeTemplate.value) return
    activeTemplate.value.printSettings = {
      ...activeTemplate.value.printSettings,
      ...settings,
    }
    const ps = activeTemplate.value.printSettings
    console.log('[Store] printSettings:', JSON.stringify({ paperType: ps.paperType, w: ps.paperWidth, h: ps.paperHeight, orient: ps.orientation }))
    activeTemplate.value.updatedAt = new Date().toISOString()
    syncStorage()
  }

  return {
    templates,
    activeTemplateId,
    activeTemplate,
    activeLayout,
    selectedFieldId,
    selectedField,
    createTemplate,
    deleteTemplate,
    renameTemplate,
    switchTemplate,
    addField,
    addBusinessField,
    removeField,
    updateFieldProps,
    moveField,
    joinRow,
    moveFieldOut,
    selectField,
    clearSelection,
    updatePrintSettings,
  }
})
