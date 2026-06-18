# 迁移清单：receipt-designer → ql-pms-pc

## 1. 复制文件

将 `packages/designer/src/` 复制到 `ql-pms-pc/packages/receipt-designer/src/`。

```bash
xcopy D:\repo\receipt-designer\packages\designer D:\code\ql-pms-pc\packages\receipt-designer\ /E /I
```

需同步复制的文件：
- `packages/designer/package.json`
- `packages/designer/tsconfig.json`

## 2. 宿主 package.json 添加依赖

```json
// ql-pms-pc/package.json dependencies
"@ql/receipt-designer": "workspace:^"
```

然后执行 `pnpm install`。

## 3. 宿主 vite.config.ts

**无需修改**。`@ql/receipt-designer` 通过 pnpm workspace 符号链接自动解析。

## 4. 宿主 main.ts

**无需修改**。DesignerLayout 通过 props 自初始化。

## 5. 创建业务场景文件

在宿主 print-setting 目录下创建场景定义：

```
ql-pms-pc/src/views/setting/general/print-setting/
├── pos/
│   ├── index.vue                    ← 替换为使用 DesignerLayout
│   └── scenarios/
│       └── dining.ts                ← POS 餐饮场景定义
└── accom/
    ├── index.vue                    ← 未来住宿场景
    └── scenarios/
        └── accom.ts                 ← 住宿场景定义
```

场景文件参考：`D:\repo\receipt-designer\apps\playground\src\scenarios\dining\`

## 6. POS 页面集成示例

```vue
<!-- pos/index.vue -->
<script setup lang="ts">
import { ref } from 'vue'
import { NDrawer, NDrawerContent, NButton, NSpace } from 'naive-ui'
import { DesignerLayout, setExternalLODOP, serializeTemplate } from '@ql/receipt-designer'
import { diningScenario } from './scenarios/dining'
import { getLodop } from '@/utils/lodop'
// import { editTemplate, getTemplateById } from '@/service/api/resource/print/print-template'

const designerRef = ref()
const drawerVisible = ref(false)

async function handleEdit(templateId: string, templateCode: string) {
  drawerVisible.value = true
  // 注入宿主 CLODOP
  const LODOP = await getLodop()
  setExternalLODOP(LODOP)
  // 加载模板数据
  // const data = await getTemplateById(templateId, templateCode, macAddress, pageSpec)
  // designerRef.value?.loadTemplate(data)
  designerRef.value?.open(templateId, templateCode)
}

function handleCreate() {
  drawerVisible.value = true
  designerRef.value?.open()
}

async function handleSave(payload: Record<string, any>) {
  // payload 已由 serializeTemplate 序列化，直接 POST
  // await editTemplate(payload)
  console.log('Save payload:', payload)
  drawerVisible.value = false
}
</script>

<template>
  <n-drawer :show="drawerVisible" width="90vw" @update:show="(v) => { if (!v) drawerVisible = false }">
    <n-drawer-content :native-scrollbar="false" closable>
      <template #header>
        <n-space>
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

## 7. API 对接清单

| 接口 | 对应 store 方法 | 说明 |
|------|----------------|------|
| `GET /print-template/:id` | `store.loadTemplate(json)` | 加载后端模板到 store |
| `POST /print-template/save` | `@save` 事件 payload | serializeTemplate 输出直接 POST |
| `POST /print-template/fork` | 宿主自行实现 | 基于预设创建副本 |
| `POST /print-template/reset` | 宿主自行实现 | 重置为预设 |
| `GET /print-template/list` | 宿主自行实现 | 模板列表（含预设） |
| `DELETE /print-template/:id` | `store.deleteTemplate(id)` | 仅删除本地，需同步调 API |

## 8. 验证步骤

1. `pnpm install` — 确认 workspace 链接成功
2. `pnpm dev` — 确认 playground 正常启动
3. 在宿主 POS 页面点击"新增模板" — DesignerLayout 打开
4. 拖拽字段编辑布局 — 预览面板实时更新
5. 点击"保存模板" — 确认 emit 的 payload 包含所有 API 字段
6. 点击"打印预览" — CLODOP 预览正常（需安装 CLODOP）
