<!--
  POS 打印模板管理页面 — 集成示例
  
  展示宿主项目 (ql-pms-pc) 如何以非侵入方式集成 Receipt Designer。
  
  使用方式:
    1. 将此文件复制到 ql-pms-pc/src/views/setting/general/print-setting/pos/index.vue
    2. 根据实际 API 和 LODOP 工具路径调整 import
    3. 替换 mock 数据为实际 API 调用
-->
<script setup lang="ts">
import { ref, onMounted, nextTick, h } from 'vue'
import { NButton, NCard, NDataTable, NSpace, NDrawer, NPopconfirm } from 'naive-ui'
import type { DataTableColumns } from 'naive-ui'

// ── Receipt Designer 组件 ────────────────────────────
// 实际集成时从 @ql/receipt-designer 导入:
//   import { DesignerLayout } from '@ql/receipt-designer'
import DesignerLayout from '@/components/layout/DesignerLayout.vue'

// ── 业务场景（由宿主项目定义） ──────────────────────
// 实际集成时从宿主的业务目录导入:
//   import { diningScenario } from './scenarios/dining'
import { diningScenario } from '@/business/dining'

// ── 宿主项目依赖（根据实际路径调整） ────────────────
// import { getLodop } from '@/utils/lodop'
// import { listTemplates, deleteTemplate } from '@/service/api/resource/print/print-template'

// ── 模拟数据（实际集成时替换为 API 调用） ────────────
interface TemplateRow {
  id: string
  templateName: string
  templateCode: string
  printerName: string
  copies: number
  updatedAt: string
}

const templates = ref<TemplateRow[]>([
  { id: '1', templateName: '餐饮小票模板', templateCode: 'POS01', printerName: 'POS-80 Printer', copies: 1, updatedAt: '2026-06-17' },
  { id: '2', templateName: '厨房小票模板', templateCode: 'POS02', printerName: 'Kitchen Printer', copies: 2, updatedAt: '2026-06-16' },
])

const loading = ref(false)
const drawerVisible = ref(false)
const designerRef = ref<InstanceType<typeof DesignerLayout>>()

// ── 表格列定义 ───────────────────────────────────────
const columns: DataTableColumns<TemplateRow> = [
  { title: '模板名称', key: 'templateName', ellipsis: { tooltip: true } },
  { title: '模板代码', key: 'templateCode', width: 120 },
  { title: '打印机', key: 'printerName', ellipsis: { tooltip: true } },
  { title: '份数', key: 'copies', width: 80 },
  { title: '更新时间', key: 'updatedAt', width: 160 },
  {
    title: '操作',
    key: 'actions',
    width: 160,
    render(row) {
      return h(NSpace, { size: 'small' }, {
        default: () => [
          h(NButton, { size: 'small', type: 'primary', onClick: () => handleEdit(row) }, { default: () => '设置' }),
          h(NPopconfirm, { onPositiveClick: () => handleDelete(row.id) }, {
            trigger: () => h(NButton, { size: 'small', type: 'error' }, { default: () => '删除' }),
            default: () => '确认删除该模板？',
          }),
        ],
      })
    },
  },
]

// ── 操作方法 ──────────────────────────────────────────

function handleCreate() {
  drawerVisible.value = true
  nextTick(() => {
    designerRef.value?.open() // 新建模板
  })
}

function handleEdit(row: TemplateRow) {
  drawerVisible.value = true
  nextTick(() => {
    designerRef.value?.open(row.id, row.templateCode) // 编辑已有模板
  })
}

async function handleDelete(id: string) {
  // 实际集成: await deleteTemplate(id, macAddress)
  templates.value = templates.value.filter((t) => t.id !== id)
}

function handleSave() {
  const template = designerRef.value?.getTemplate()
  if (!template) return
  // 实际集成: await editTemplate(serializeTemplate(template))
  console.log('[POS] 保存模板:', template)
  drawerVisible.value = false
  // refreshList()
}

function handleDrawerClose() {
  drawerVisible.value = false
}

// ── 加载列表 ──────────────────────────────────────────
async function loadTemplates() {
  loading.value = true
  try {
    // 实际集成:
    // const macAddress = await getMacAddress()
    // templates.value = await listTemplates(macAddress)
  } finally {
    loading.value = false
  }
}

onMounted(loadTemplates)
</script>

<template>
  <n-card title="POS 打印模板管理">
    <template #header-extra>
      <n-button type="primary" @click="handleCreate">新增模板</n-button>
    </template>

    <n-data-table
      :columns="columns"
      :data="templates"
      :loading="loading"
      :bordered="false"
      striped
    />
  </n-card>

  <!-- 设计器 Drawer（90% 宽度） -->
  <n-drawer
    :show="drawerVisible"
    :width="'90vw'"
    :close-on-esc="false"
    :mask-closable="false"
    @update:show="(v: boolean) => { if (!v) handleDrawerClose() }"
  >
    <n-drawer-content :native-scrollbar="false" closable>
      <template #header>
        <n-space align="center">
          <span>打印模板设计</span>
          <n-button type="primary" size="small" @click="handleSave">保存模板</n-button>
        </n-space>
      </template>

      <!--
        DesignerLayout 自初始化:
        - scenario: 传入业务场景（字段类型、mock 数据等）
        - lodop: 传入宿主 LODOP 实例（可选，不传则自行加载）
        - pinia: 不传（宿主已全局安装）
      -->
      <DesignerLayout
        ref="designerRef"
        :scenario="diningScenario"
      />
    </n-drawer-content>
  </n-drawer>
</template>
