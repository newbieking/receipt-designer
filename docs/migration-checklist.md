# 迁移清单：receipt-designer → ql-pms-pc

## 1. 复制文件

```bash
xcopy D:\repo\receipt-designer\packages\designer D:\code\ql-pms-pc\packages\receipt-designer\ /E /I
```

包含：`package.json`、`tsconfig.json`、`src/`、`tests/`

## 2. 宿主配置

**package.json** — 添加依赖：
```json
"@ql/receipt-designer": "workspace:^"
```

**vite.config.ts** — 无需修改（workspace 符号链接自动解析）

**main.ts** — 无需修改（DesignerLayout 通过 props 自初始化）

执行 `pnpm install`。

## 3. 创建业务场景文件

```
ql-pms-pc/src/views/setting/general/print-setting/
├── pos/
│   ├── index.vue                    ← 使用 DesignerLayout
│   └── scenarios/
│       └── dining.ts                ← POS 餐饮场景定义
└── accom/
    ├── index.vue
    └── scenarios/
        └── accom.ts                 ← 住宿场景定义
```

参考实现：`apps/playground/src/scenarios/dining/`

## 4. POS 页面集成示例

```vue
<!-- pos/index.vue -->
<script setup lang="ts">
import { ref } from 'vue'
import { NDrawer, NDrawerContent, NSpace } from 'naive-ui'
import { DesignerLayout, setExternalLODOP } from '@ql/receipt-designer'
import { diningScenario } from './scenarios/dining'
import { getLodop } from '@/utils/lodop'

const designerRef = ref()
const drawerVisible = ref(false)
const currentMac = ref('')

async function initCLODOP() {
  const LODOP = await getLodop()
  setExternalLODOP(LODOP)
  currentMac.value = await getMacAddress()
}

// 模板列表 → "设置"按钮
async function handleEdit(templateId: string) {
  await initCLODOP()
  drawerVisible.value = true
  // 从后端加载模板详情（含 bindings）
  // const data = await postTemplateDetail(templateId)
  // designerRef.value?.loadTemplate(data)
  // designerRef.value?.setActiveMacAddress(currentMac.value)
  designerRef.value?.open(templateId)
}

// 模板列表 → "新增模板"按钮
function handleCreate() {
  drawerVisible.value = true
  designerRef.value?.open()
}

// DesignerLayout @save 事件 — payload 已由 serializeTemplate 序列化
async function handleSave(payload: Record<string, any>) {
  // POST /print/template/save
  // await postTemplateSave(payload)
  console.log('Save payload:', payload)
  drawerVisible.value = false
}
</script>

<template>
  <n-drawer :show="drawerVisible" width="90vw"
    @update:show="(v: boolean) => { if (!v) drawerVisible = false }">
    <n-drawer-content :native-scrollbar="false" closable>
      <template #header>
        <n-space align="center">
          <span>打印模板设计</span>
        </n-space>
      </template>
      <DesignerLayout
        ref="designerRef"
        :scenario="diningScenario"
        @save="handleSave"
      />
    </n-drawer-content>
  </n-drawer>
</template>
```

## 5. API 对接清单

> 所有接口统一 POST 方法，sellerId 从登录态获取无需传递。

### 模板 CRUD

| 接口 | 说明 | 前端对接方式 |
|------|------|-------------|
| `POST /print/template/list` | 模板列表 | 宿主自行实现 |
| `POST /print/template/detail/{id}` | 模板详情（含 bindings） | 响应传入 `store.loadTemplate(json)` |
| `POST /print/template/save` | 保存模板（仅模板字段，不含打印机） | `@save` 事件 payload 直接 POST |
| `POST /print/template/delete/{id}` | 删除模板 | `store.deleteTemplate(id)` + POST |
| `POST /print/template/fork` | 基于预设创建副本 | 宿主自行实现 |
| `POST /print/template/reset` | 重置为预设 | 宿主自行实现 |

### 打印机绑定

| 接口 | 说明 | 前端对接方式 |
|------|------|-------------|
| `POST /print/template/binding/save` | 保存绑定 | `serializeBinding(binding)` + POST |
| `POST /print/template/binding/delete/{id}` | 删除绑定 | `store.removeBinding(id)` + POST |
| `POST /print/template/binding/list` | 绑定列表 | 响应传入 `deserializeBinding()` |

### 运行时

| 接口 | 说明 |
|------|------|
| `POST /print/template/print-data` | 获取打印数据（模板+绑定合并） |
| `POST /print/template/code` | 获取模板代码枚举 |
| `POST /print/template/widgets` | 获取模板组件 |

## 6. 数据模型

### 三表架构

```
print_template 1 ──── N print_template_layout
print_template 1 ──── N print_template_printer_binding (按 MAC 独立)
```

### 前端类型

| 类型 | 说明 |
|------|------|
| `PrintTemplate` | 模板数据（含 `bindings[]`） |
| `PrinterBinding` | 单个 MAC 的打印机配置 |
| `PrintSettings` | 合并：纸张(模板) + 打印机(活跃 binding) |

### PrintSettings 派生逻辑

```
PrintSettings = extractPrintSettings(template, activeBinding)
  ├─ paperType, paperWidth, paperHeight, lodopName, orientation ← 来自模板
  └─ printerName, copies, offsetTop, offsetLeft, remotePreview ← 来自 activeBinding
```

`activeBinding` 由 `store.activeMacAddress` 决定，宿主需在打开模板后调用：
```ts
store.setActiveMacAddress(currentMacAddress)
```

## 7. Store API 速查

| 方法 | 说明 |
|------|------|
| `open(templateId?, templateCode?)` | 打开设计器（DesignerLayout exposed） |
| `loadTemplate(json)` | 从后端 JSON 加载模板+bindings |
| `setActiveMacAddress(mac)` | 设置当前 MAC（决定 activeBinding） |
| `updatePrintSettings(settings)` | 纸张→模板，打印机→activeBinding |
| `updateTemplateMeta(meta)` | 更新 category/subCategory/sellerId 等 |
| `upsertBinding(binding)` | 添加或更新打印机绑定 |
| `removeBinding(id)` | 删除打印机绑定 |
| `deleteTemplate(id)` | 删除模板（本地） |

## 8. 验证步骤

1. `pnpm install` — workspace 链接成功
2. `pnpm dev` — playground 正常启动
3. 点击"新增模板" — DesignerLayout 打开，可拖拽编辑
4. 点击"保存模板" — `@save` payload 包含 `templateName`、`layout[]`、`category` 等
5. 点击"打印预览" — CLODOP 预览正常
6. 切换 MAC 地址 — 打印机设置自动切换到对应 binding
