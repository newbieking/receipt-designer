# Receipt Designer (小票设计器)

面向餐饮商家的可视化小票模板设计器。

## 技术栈

- **Vue 3** + **TypeScript** (strict mode)
- **Pinia** — 状态管理
- **UnoCSS** — 开发工具样式（不出现在打印 HTML 中）
- **Vitest** + **@vue/test-utils** — 单元测试

## 快速开始

```bash
npm install
npm run dev        # 启动开发服务器
npm run test       # 运行所有测试
npm run build      # 生产构建
npx vue-tsc --noEmit  # 类型检查
```

## 项目结构

```
src/
├── components/
│   ├── layout/     # 三栏布局 (FieldLibrary, PreviewPanel, PropertyPanel)
│   ├── fields/     # 预览区渲染器 (Text, Divider, Toggle, Image, ItemList)
│   ├── editors/    # 属性编辑器
│   └── common/     # DragOverlay, TemplateSelector
├── composables/    # useDragAndDrop, useLocalStorage
├── stores/         # Pinia templateStore
├── types/          # TypeScript 类型定义
└── utils/          # generatePrintHTML, fieldRegistry
```

## 核心约束（宪法 §II）

所有用户设计的票据最终输出为 **纯原生 HTML 字符串 + 行内样式**：
- 无 `<style>` 标签
- 无 `class` 属性
- 无外部依赖
- 可直接传给 CLODOP `ADD_PRINT_HTML` 方法

## 测试

```bash
npm run test          # 运行 67 个测试
npm run test:watch    # 监听模式
```

测试覆盖：
- 每个 FieldRenderer 的行内样式输出
- generatePrintHTML 输出纯度检查
- 拖拽行为（useDragAndDrop）
- Pinia store CRUD + localStorage 同步
- 集成测试（保存/加载、多模板、打印导出）

## 规格文档

- [Spec](specs/001-receipt-designer/spec.md) — 功能规格
- [Plan](specs/001-receipt-designer/plan.md) — 实现计划
- [Data Model](specs/001-receipt-designer/data-model.md) — 数据模型
- [Contracts](specs/001-receipt-designer/contracts/) — 接口契约
- [Constitution](.specify/memory/constitution.md) — 项目宪法
