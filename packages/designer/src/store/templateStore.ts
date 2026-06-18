import type { LayoutItem, PrinterBinding, PrintSettings, PrintTemplate } from '../typings';
import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { loadFromStorage, saveToStorage } from '../composables/useLocalStorage';
import { getActiveScenario } from '../scenarios';
import { createDefaultPrintTemplate, defaultPrintSettings, deserializeTemplate, extractPrintSettings } from '../typings';
import { getDefaultProps } from '../utils/fieldRegistry';
import { getFlatIndex, groupIntoRows } from '../utils/layoutUtils';

export const useTemplateStore = defineStore('template', () => {
  const storage = loadFromStorage();
  const templates = ref<PrintTemplate[]>(storage.templates);
  const activeTemplateId = ref<string | null>(storage.activeTemplateId);
  const selectedFieldId = ref<string | null>(null);
  const stagedItem = ref<{ item: LayoutItem; index: number; originalRowId: string | undefined; originalWidthRatio: number | undefined } | null>(null);
  const activeMacAddress = ref<string>('');

  // Auto-create default template on first load
  if (templates.value.length === 0) {
    const defaultTemplate = createDefaultTemplate();
    templates.value.push(defaultTemplate);
    activeTemplateId.value = defaultTemplate.id;
    syncStorage();
  }

  const activeTemplate = computed(() =>
    templates.value.find(t => t.id === activeTemplateId.value) ?? null
  );

  const activeLayout = computed(() => activeTemplate.value?.layout ?? []);

  /** 派生 PrintSettings 供组件 props 使用 */
  const activeBinding = computed<PrinterBinding | undefined>(() => {
    if (!activeTemplate.value || !activeMacAddress.value) {
      return undefined;
    }
    return activeTemplate.value.bindings.find(b => b.macAddress === activeMacAddress.value);
  });

  const printSettings = computed<PrintSettings>(() =>
    activeTemplate.value
      ? extractPrintSettings(activeTemplate.value, activeBinding.value)
      : { ...defaultPrintSettings }
  );

  const selectedField = computed((): LayoutItem | null => {
    if (!selectedFieldId.value || !activeTemplate.value) {
      return null;
    }
    return activeTemplate.value.layout.find(f => f.id === selectedFieldId.value) ?? null;
  });

  function syncStorage() {
    saveToStorage({
      version: 1,
      templates: templates.value,
      activeTemplateId: activeTemplateId.value
    });
  }

  function createDefaultTemplate(): PrintTemplate {
    const scenario = getActiveScenario();
    const layout = scenario ? scenario.createDefaultLayout() : [];
    return {
      ...createDefaultPrintTemplate(),
      name: '默认小票模板',
      layout
    };
  }

  function createTemplate(name = '新模板'): PrintTemplate {
    const template: PrintTemplate = {
      ...createDefaultPrintTemplate(),
      name
    };
    templates.value.push(template);
    activeTemplateId.value = template.id;
    syncStorage();
    return template;
  }

  function deleteTemplate(id: string) {
    const idx = templates.value.findIndex(t => t.id === id);
    if (idx === -1) {
      return;
    }
    templates.value.splice(idx, 1);
    if (activeTemplateId.value === id) {
      activeTemplateId.value = templates.value[0]?.id ?? null;
    }
    syncStorage();
  }

  function renameTemplate(id: string, newName: string) {
    const template = templates.value.find(t => t.id === id);
    if (!template) {
      return;
    }
    template.name = newName;
    template.updatedAt = new Date().toISOString();
    syncStorage();
  }

  function switchTemplate(id: string) {
    if (templates.value.some(t => t.id === id)) {
      activeTemplateId.value = id;
      syncStorage();
    }
  }

  function addField(type: string, index?: number, rowId?: string) {
    if (!activeTemplate.value) {
      return;
    }
    const item: LayoutItem = {
      id: crypto.randomUUID(),
      type,
      props: getDefaultProps(type),
      visible: true,
      ...(rowId ? { rowId, widthRatio: 1 } : {})
    };
    if (index !== undefined && index >= 0) {
      activeTemplate.value.layout.splice(index, 0, item);
    } else {
      activeTemplate.value.layout.push(item);
    }
    activeTemplate.value.updatedAt = new Date().toISOString();
    syncStorage();
    return item;
  }

  function addBusinessField(type: string, props: Record<string, any>, index?: number, rowId?: string) {
    if (!activeTemplate.value) {
      return;
    }
    const item: LayoutItem = {
      id: crypto.randomUUID(),
      type,
      props: { ...props },
      visible: true,
      ...(rowId ? { rowId, widthRatio: 1 } : {})
    };
    if (index !== undefined && index >= 0) {
      activeTemplate.value.layout.splice(index, 0, item);
    } else {
      activeTemplate.value.layout.push(item);
    }
    activeTemplate.value.updatedAt = new Date().toISOString();
    syncStorage();
    return item;
  }

  function removeField(fieldId: string) {
    if (!activeTemplate.value) {
      return;
    }
    const idx = activeTemplate.value.layout.findIndex(f => f.id === fieldId);
    if (idx === -1) {
      return;
    }
    activeTemplate.value.layout.splice(idx, 1);
    activeTemplate.value.updatedAt = new Date().toISOString();
    syncStorage();
  }

  function updateFieldProps(fieldId: string, props: Record<string, any>, rowId?: string) {
    if (!activeTemplate.value) {
      return;
    }
    const field = activeTemplate.value.layout.find(f => f.id === fieldId);
    if (!field) {
      return;
    }
    field.props = { ...field.props, ...props };
    if (rowId !== undefined) {
      field.rowId = rowId || undefined;
      if (rowId && !field.widthRatio) {
        field.widthRatio = 1;
      }
    }
    activeTemplate.value.updatedAt = new Date().toISOString();
    syncStorage();
  }

  function removeToStaging(itemId: string) {
    if (!activeTemplate.value) {
      return;
    }
    const layout = activeTemplate.value.layout;
    const idx = layout.findIndex(i => i.id === itemId);
    if (idx === -1) {
      return;
    }
    const [item] = layout.splice(idx, 1);
    stagedItem.value = {
      item,
      index: idx,
      originalRowId: item.rowId,
      originalWidthRatio: item.widthRatio
    };
    // Clear row association to prevent accidental merging with old row
    item.rowId = undefined;
    item.widthRatio = undefined;
    activeTemplate.value.updatedAt = new Date().toISOString();
    syncStorage();
  }

  function restoreStaged() {
    if (!activeTemplate.value || !stagedItem.value) {
      return;
    }
    const layout = activeTemplate.value.layout;
    const { item, index, originalRowId, originalWidthRatio } = stagedItem.value;
    // Restore original row association
    item.rowId = originalRowId;
    item.widthRatio = originalWidthRatio;
    const insertAt = Math.min(index, layout.length);
    layout.splice(insertAt, 0, item);
    stagedItem.value = null;
    activeTemplate.value.updatedAt = new Date().toISOString();
    syncStorage();
  }

  function applyStaged(targetRow: number, targetCol: number, joinRowFlag: boolean) {
    if (!activeTemplate.value || !stagedItem.value) {
      return;
    }
    const item = stagedItem.value.item;
    stagedItem.value = null;
    insertAtPosition(item, targetRow, targetCol, joinRowFlag);
  }

  function insertAtPosition(
    item: LayoutItem,
    targetRow: number,
    targetCol: number,
    joinRowFlag: boolean
  ) {
    if (!activeTemplate.value) {
      return;
    }
    const layout = activeTemplate.value.layout;
    const rows = groupIntoRows(layout);
    const row = rows[targetRow];

    if (joinRowFlag && row) {
      const rowId = row.rowId || crypto.randomUUID();
      if (!row.rowId) {
        for (const ri of row.items) {
          ri.rowId = rowId;
          if (!ri.widthRatio) {
            ri.widthRatio = 1;
          }
        }
      }
      item.rowId = rowId;
      if (!item.widthRatio) {
        item.widthRatio = 1;
      }
    }

    const flatIdx = row
      ? getFlatIndex(layout, targetRow, Math.min(targetCol, row.items.length))
      : layout.length;
    layout.splice(flatIdx, 0, item);
    activeTemplate.value.updatedAt = new Date().toISOString();
    syncStorage();
  }

  function selectField(id: string) {
    selectedFieldId.value = id;
  }

  function clearSelection() {
    selectedFieldId.value = null;
  }

  function updatePrintSettings(settings: Partial<PrintSettings>) {
    if (!activeTemplate.value) {
      return;
    }
    const t = activeTemplate.value;
    // 纸张设置 → 模板
    if (settings.paperType !== undefined) {
      t.paperType = settings.paperType;
    }
    if (settings.paperWidth !== undefined) {
      t.paperWidth = settings.paperWidth;
    }
    if (settings.paperHeight !== undefined) {
      t.paperHeight = settings.paperHeight;
    }
    if (settings.lodopName !== undefined) {
      t.lodopName = settings.lodopName;
    }
    if (settings.orientation !== undefined) {
      t.orientation = settings.orientation;
    }
    // 打印机设置 → 活跃 binding
    const binding = activeBinding.value;
    if (binding) {
      if (settings.printerName !== undefined) {
        binding.printerName = settings.printerName;
      }
      if (settings.copies !== undefined) {
        binding.copies = settings.copies;
      }
      if (settings.offsetTop !== undefined) {
        binding.offsetTop = settings.offsetTop;
      }
      if (settings.offsetLeft !== undefined) {
        binding.offsetLeft = settings.offsetLeft;
      }
      if (settings.remotePreview !== undefined) {
        binding.remotePreview = settings.remotePreview;
      }
    }
    t.updatedAt = new Date().toISOString();
    syncStorage();
  }

  /** 设置当前活跃的 MAC 地址（决定使用哪个 binding 的打印机配置） */
  function setActiveMacAddress(mac: string) {
    activeMacAddress.value = mac;
  }

  /** 添加或更新打印机绑定 */
  function upsertBinding(binding: PrinterBinding) {
    if (!activeTemplate.value) {
      return;
    }
    const bindings = activeTemplate.value.bindings;
    const idx = bindings.findIndex(b => b.id === binding.id || (b.macAddress === binding.macAddress && b.templateId === binding.templateId));
    if (idx >= 0) {
      bindings.splice(idx, 1, binding);
    } else {
      bindings.push(binding);
    }
    activeTemplate.value.updatedAt = new Date().toISOString();
    syncStorage();
  }

  /** 删除打印机绑定 */
  function removeBinding(bindingId: string) {
    if (!activeTemplate.value) {
      return;
    }
    const idx = activeTemplate.value.bindings.findIndex(b => b.id === bindingId);
    if (idx >= 0) {
      activeTemplate.value.bindings.splice(idx, 1);
      activeTemplate.value.updatedAt = new Date().toISOString();
      syncStorage();
    }
  }

  /** 从后端 JSON 加载模板并设为活动模板 */
  function loadTemplate(json: any): PrintTemplate {
    const template = deserializeTemplate(json);
    const existing = templates.value.find(t => t.id === template.id);
    if (existing) {
      Object.assign(existing, template);
    } else {
      templates.value.push(template);
    }
    activeTemplateId.value = template.id;
    syncStorage();
    return template;
  }

  type TemplateMetaFields = 'name' | 'templateCode' | 'module' | 'category' | 'subCategory' | 'sellerId' | 'isDefault' | 'sourceTemplateId' | 'remark';

  /** 更新模板元数据字段 */
  function updateTemplateMeta(meta: Partial<Pick<PrintTemplate, TemplateMetaFields>>) {
    if (!activeTemplate.value) {
      return;
    }
    const t = activeTemplate.value;
    if (meta.name !== undefined) {
      t.name = meta.name;
    }
    if (meta.templateCode !== undefined) {
      t.templateCode = meta.templateCode;
    }
    if (meta.module !== undefined) {
      t.module = meta.module;
    }
    if (meta.category !== undefined) {
      t.category = meta.category;
    }
    if (meta.subCategory !== undefined) {
      t.subCategory = meta.subCategory;
    }
    if (meta.sellerId !== undefined) {
      t.sellerId = meta.sellerId;
    }
    if (meta.isDefault !== undefined) {
      t.isDefault = meta.isDefault;
    }
    if (meta.sourceTemplateId !== undefined) {
      t.sourceTemplateId = meta.sourceTemplateId;
    }
    if (meta.remark !== undefined) {
      t.remark = meta.remark;
    }
    t.updatedAt = new Date().toISOString();
    syncStorage();
  }

  return {
    templates,
    activeTemplateId,
    activeTemplate,
    activeLayout,
    printSettings,
    activeBinding,
    activeMacAddress,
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
    removeToStaging,
    restoreStaged,
    applyStaged,
    insertAtPosition,
    selectField,
    clearSelection,
    updatePrintSettings,
    setActiveMacAddress,
    upsertBinding,
    removeBinding,
    loadTemplate,
    updateTemplateMeta
  };
});
