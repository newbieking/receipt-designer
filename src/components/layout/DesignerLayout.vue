<script setup lang="ts">
import { ref, provide, onMounted, type App } from 'vue'
import FieldLibrary from './FieldLibrary.vue'
import PreviewPanel from './PreviewPanel.vue'
import PropertyPanel from './PropertyPanel.vue'
import TemplateSelector from '@designer/components/common/TemplateSelector.vue'
import BottomDock from '@designer/components/common/BottomDock.vue'
import { registerScenario, provideScenario, getActiveScenario, SCENARIO_KEY } from '@designer/scenarios'
import { registerField } from '@designer/utils/fieldRegistry'
import { useTemplateStore } from '@designer/stores/templateStore'
import { setExternalLODOP } from '@designer/adapters/clodop'
import type { ScenarioProvider } from '@designer/types/scenario'
import type { PrintTemplate } from '@designer/types'

const props = withDefaults(defineProps<{
  /** 宿主 Pinia 实例（如已安装可不传） */
  pinia?: App['config']['globalProperties']['$pinia']
  /** 业务场景提供者 */
  scenario?: ScenarioProvider
  /** 宿主 LODOP 对象（如已加载可不传） */
  lodop?: any
}>(), {
  pinia: undefined,
  scenario: undefined,
  lodop: undefined,
})

const emit = defineEmits<{
  save: [template: PrintTemplate]
  close: []
}>()

const dockExpanded = ref(false)

// ── 自初始化 ──────────────────────────────────────────

// 1. 注册场景
const activeScenario = props.scenario || getActiveScenario()
if (activeScenario) {
  registerScenario(activeScenario)
  // 注册字段类型
  for (const ft of activeScenario.fieldTypes) {
    registerField({
      type: ft.type,
      label: ft.label,
      defaultProps: ft.defaultProps,
      configSchema: ft.configSchema,
      toInlineHTML: ft.toInlineHTML,
    })
  }
}

// 2. 注入 CLODOP
if (props.lodop) {
  setExternalLODOP(props.lodop)
}

// 3. provide scenario（供子组件 inject）
if (activeScenario) {
  provide(SCENARIO_KEY, activeScenario)
}

// ── Store（需在 Pinia 安装后访问） ────────────────────
const store = useTemplateStore()

// ── 暴露方法 ──────────────────────────────────────────

/**
 * 打开设计器
 * @param templateId 已有模板 ID（编辑模式）。不传则创建新模板。
 * @param templateCode 模板业务代码
 */
function open(templateId?: string, templateCode?: string) {
  if (templateId) {
    store.switchTemplate(templateId)
  } else {
    store.createTemplate()
  }
  if (templateCode && store.activeTemplate) {
    store.activeTemplate.templateCode = templateCode
  }
}

function getTemplate(): PrintTemplate | null {
  return store.activeTemplate
}

defineExpose({ open, getTemplate })
</script>

<template>
  <div class="designer-layout">
    <aside class="panel-left">
      <TemplateSelector />
      <FieldLibrary />
    </aside>
    <main class="panel-center">
      <div class="center-content">
        <PreviewPanel />
      </div>
    </main>
    <aside class="panel-right">
      <PropertyPanel />
    </aside>
    <BottomDock :expanded="dockExpanded" @toggle="dockExpanded = !dockExpanded" />
  </div>
</template>

<style scoped>
.designer-layout {
  display: grid;
  grid-template-columns: 240px 1fr 280px;
  grid-template-rows: 1fr auto;
  height: 100vh;
  width: 100%;
  background: #f5f5f5;
}

.panel-left {
  background: #fff;
  border-right: 1px solid #e0e0e0;
  overflow-y: auto;
  grid-column: 1;
  grid-row: 1;
}

.panel-center {
  background: #f0f0f0;
  overflow: hidden;
  display: flex;
  justify-content: center;
  grid-column: 2;
  grid-row: 1;
  position: relative;
}

.center-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin: 0 auto;
  align-items: center;
  width: 100%;
}

.panel-right {
  background: #fff;
  border-left: 1px solid #e0e0e0;
  overflow-y: auto;
  grid-column: 3;
  grid-row: 1;
}
</style>
