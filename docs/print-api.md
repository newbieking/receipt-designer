# 打印模板 API 接口文档

> 基于三表架构：模板主表 + 打印机绑定子表 + 布局子表，支持多 MAC 地址绑定同一模板。

---

## 1. 核心概念

### 1.1 模板生命周期

```
系统预设模板 (is_default=1, seller_id=null)
    │
    ├─ 租户"编辑"预设 → POST /fork → 新建租户模板 (source_template_id=预设ID)
    │                                   租户可自由修改
    │
    ├─ 租户"新增"模板 → POST /save (id=null) → 新建空白模板 (source_template_id=null)
    │
    └─ 租户"重置"模板 → POST /reset → 用预设数据覆盖当前模板，保留 id/seller_id/绑定
```

### 1.2 模板分类

- **大类 (category)**: 场景类别 — `pos`（餐饮）、`accom`（住宿）
- **子类 (subCategory)**: 具体场景 — `receipt`（收银小票）、`kitchen`（后厨小票）、`label`（标签）、`checkout`（结账单）

### 1.3 多 MAC 绑定

同一个模板可以绑定多个 MAC 地址的打印机，每个绑定可独立配置：
- 打印机名称 (`printerName`)
- 打印份数 (`copies`)
- 偏移量 (`offsetTop`, `offsetLeft`)
- 远程预览 (`remotePreview`)

### 1.4 存储与持久化

- **前端 store** = 本地草稿（localStorage），设计器内的所有编辑操作仅修改本地状态
- **底部固定坞"保存"按钮** = 调用后端 API 持久化

### 1.5 API 规范

- **所有接口统一使用 POST 方法**
- **参数格式**: JSON 请求体 (`@RequestBody`) 或路由参数 (`@PathVariable`)
- **sellerId**: 通过 `AuthUtils.getSellerId()` 从登录态获取，前端无需传递
- **权限**: 配置类接口需要 `setting:accom:print-setting` 权限
- **幂等**: 写操作（save/delete/fork/reset/binding）使用 `@RepeatSubmit` 防重提交

---

## 2. 数据库表设计

### 2.1 打印模板表 `seller_print_template`

| 字段 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| id | BIGINT | PK | AUTO_INCREMENT | 主键 |
| template_name | VARCHAR(100) | Y | | 模板名称 |
| template_code | VARCHAR(50) | Y | | 模板业务代码 (FK01, DJ01 等) |
| module | VARCHAR(50) | Y | | 所属模块 (pos, accom) |
| **category** | VARCHAR(30) | Y | '' | **大类**: pos, accom |
| **sub_category** | VARCHAR(30) | Y | '' | **子类**: receipt, kitchen, label, checkout |
| page_spec | VARCHAR(20) | Y | 'mm80' | 纸张规格: mm58, mm80, A4, A5, ONE_THIRD |
| paper_width | INT | Y | 80 | 纸张宽度 (mm) |
| paper_height | INT | N | 0 | 纸张高度 (mm, 0=自动/小票) |
| paper_type | VARCHAR(20) | Y | 'receipt' | 纸张类型: receipt, standard |
| orientation | TINYINT | Y | 3 | 方向: 1=纵向, 2=横向, 3=小票横向 |
| **seller_id** | BIGINT | N | NULL | **租户标识** (NULL=系统预设) |
| **is_default** | TINYINT | Y | 0 | **是否系统预设**: 0=否, 1=是 |
| **source_template_id** | BIGINT | N | NULL | **引用的原始预设模板 ID** (用于重置) |
| remark | VARCHAR(500) | N | | 备注 |
| status | TINYINT | Y | 1 | 状态: 0=禁用, 1=启用 |
| created_at | DATETIME | Y | NOW() | 创建时间 |
| updated_at | DATETIME | Y | NOW() | 更新时间 |
| created_by | BIGINT | N | | 创建人 |
| updated_by | BIGINT | N | | 更新人 |

**索引:**
- `idx_seller_category` (seller_id, category, sub_category) — 租户按分类查询
- `idx_default` (is_default, category, sub_category, status) — 查询系统预设
- `idx_source` (source_template_id) — 重置时查找来源模板
- `idx_module` (module, status) — 按模块查询

### 2.2 打印机绑定表 `seller_print_template_printer_binding`

| 字段 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| id | BIGINT | PK | AUTO_INCREMENT | 主键 |
| template_id | BIGINT | Y | | 关联 seller_print_template.id |
| seller_id | BIGINT | Y | | 租户标识 |
| mac_address | VARCHAR(50) | Y | | 设备 MAC 地址 |
| printer_name | VARCHAR(200) | N | | 打印机名称 |
| copies | INT | Y | 1 | 打印份数 |
| offset_top | DECIMAL(5,1) | Y | 0 | 上偏移 (mm) |
| offset_left | DECIMAL(5,1) | Y | 0 | 左偏移 (mm) |
| remote_preview | TINYINT | Y | 0 | 是否远程预览: 0=否, 1=是 |
| status | TINYINT | Y | 1 | 状态: 0=禁用, 1=启用 |
| created_at | DATETIME | Y | NOW() | 创建时间 |
| updated_at | DATETIME | Y | NOW() | 更新时间 |

**索引:**
- `uk_seller_mac_template` (seller_id, mac_address, template_id) — 唯一约束
- `idx_template_id` (template_id) — 按模板查询所有绑定
- `idx_seller_mac` (seller_id, mac_address) — 按 MAC 查询绑定

### 2.3 模板布局项表 `seller_print_template_layout`

| 字段 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| id | BIGINT | PK | AUTO_INCREMENT | 主键 |
| template_id | BIGINT | Y | | 关联 seller_print_template.id |
| field_id | VARCHAR(50) | Y | | 字段唯一 ID (UUID) |
| field_type | VARCHAR(30) | Y | | 字段类型 |
| field_props | JSON | Y | | 字段属性 (完整 JSON) |
| visible | TINYINT | Y | 1 | 是否可见 |
| row_id | VARCHAR(50) | N | | 行分组 ID |
| width_ratio | INT | N | | 行内宽度比例 |
| sort_order | INT | Y | 0 | 排序序号 |
| created_at | DATETIME | Y | NOW() | 创建时间 |
| updated_at | DATETIME | Y | NOW() | 更新时间 |

**索引:**
- `idx_template_id` (template_id, sort_order)

### 2.4 ER 关系

```
seller_print_template 1 ──── N seller_print_template_printer_binding
     (template_id → seller_print_template.id)

seller_print_template 1 ──── N seller_print_template_layout
     (template_id → seller_print_template.id)

seller_print_template (source_template_id → seller_print_template.id)  -- 自引用，租户模板→预设模板
```

---

## 3. API 接口

### 3.1 模板列表查询

```
POST /print/template/list
```

**请求体:**
```json
{
  "category": "accom",
  "subCategory": "receipt",
  "macAddress": "AA:BB:CC:DD:EE"
}
```

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| category | STRING | N | 大类筛选 (pos/accom) |
| subCategory | STRING | N | 子类筛选 (receipt/kitchen/label) |
| macAddress | STRING | N | MAC 地址（用于查询该设备的绑定配置） |

**权限**: `setting:accom:print-setting`

**逻辑**: 返回该租户的自定义模板 + 系统预设模板（is_default=1）。租户模板优先。如有 macAddress，同时返回该设备的绑定信息。

**响应:**
```json
{
  "code": 0,
  "data": [
    {
      "id": 1,
      "templateName": "收银小票（默认）",
      "templateCode": "FK01",
      "category": "accom",
      "subCategory": "receipt",
      "isDefault": true,
      "sellerId": null,
      "printerName": "",
      "copies": 1,
      "pageSpec": "A4",
      "bindingId": null
    },
    {
      "id": 101,
      "templateName": "我的收银小票",
      "templateCode": "FK01",
      "category": "accom",
      "subCategory": "receipt",
      "isDefault": false,
      "sellerId": 5001,
      "printerName": "POS-80",
      "copies": 2,
      "pageSpec": "mm80",
      "bindingId": 201
    }
  ]
}
```

### 3.2 模板详情查询

```
POST /print/template/detail/{id}
```

**路由参数:**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | BIGINT | Y | 模板 ID |

**权限**: `setting:accom:print-setting`

**响应:**
```json
{
  "code": 0,
  "data": {
    "id": 101,
    "templateName": "我的收银小票",
    "templateCode": "FK01",
    "module": "accom",
    "category": "accom",
    "subCategory": "receipt",
    "sellerId": 5001,
    "isDefault": false,
    "sourceTemplateId": 1,
    "pageSpec": "mm80",
    "paperWidth": 80,
    "paperHeight": 0,
    "paperType": "receipt",
    "orientation": 3,
    "remark": "",
    "layout": [
      {
        "fieldId": "uuid-1",
        "fieldType": "text",
        "fieldProps": { "content": "结账单", "fontSize": 20, "bold": true, "align": "center" },
        "visible": true,
        "rowId": null,
        "widthRatio": null,
        "sortOrder": 0
      }
    ],
    "bindings": [
      {
        "id": 201,
        "macAddress": "AA:BB:CC:DD:EE",
        "printerName": "POS-80",
        "copies": 2,
        "offsetTop": 0,
        "offsetLeft": 0,
        "remotePreview": false
      }
    ]
  }
}
```

### 3.3 保存模板（创建/更新）

```
POST /print/template/save
```

**权限**: `setting:accom:print-setting` | **幂等**: `@RepeatSubmit`

**请求体:**
```json
{
  "id": null,
  "templateName": "我的收银小票",
  "templateCode": "FK01",
  "module": "accom",
  "category": "accom",
  "subCategory": "receipt",
  "pageSpec": "mm80",
  "paperWidth": 80,
  "paperHeight": 0,
  "paperType": "receipt",
  "orientation": 3,
  "remark": "",
  "layout": [
    {
      "fieldId": "uuid-1",
      "fieldType": "text",
      "fieldProps": { "content": "结账单", "fontSize": 20 },
      "visible": true,
      "rowId": null,
      "widthRatio": null,
      "sortOrder": 0
    }
  ]
}
```

**逻辑:**
- `id` 为空 → 创建新模板
- `id` 存在且 `seller_id` 匹配当前租户 → 更新自有模板
- `id` 存在但 `is_default=1` → **不允许直接修改预设**，应走 `/fork` 流程

**响应:**
```json
{ "code": 0, "data": 101, "msg": "success" }
```

### 3.4 删除模板

```
POST /print/template/delete/{id}
```

**路由参数:**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | BIGINT | Y | 模板 ID |

**权限**: `setting:accom:print-setting` | **幂等**: `@RepeatSubmit`

**逻辑:**
- 仅允许删除自有模板（`seller_id` 匹配），不允许删除系统预设
- 级联删除布局 (`seller_print_template_layout`) 和绑定 (`seller_print_template_printer_binding`)

**响应:**
```json
{ "code": 0, "msg": "success" }
```

### 3.5 Fork 预设模板（基于预设创建租户副本）

```
POST /print/template/fork
```

**权限**: `setting:accom:print-setting` | **幂等**: `@RepeatSubmit`

**请求体:**
```json
{
  "sourceTemplateId": 1,
  "templateName": "我的收银小票"
}
```

**逻辑:**
1. 查询 `sourceTemplateId` 对应的预设模板（`is_default=1`）
2. 复制完整模板数据（含 layout）
3. 设置 `seller_id`、`is_default=0`、`source_template_id=源ID`
4. 如已 fork 过，直接返回已有模板 ID

**响应:**
```json
{ "code": 0, "data": 101, "msg": "success" }
```

### 3.6 重置模板（恢复为预设）

```
POST /print/template/reset
```

**权限**: `setting:accom:print-setting` | **幂等**: `@RepeatSubmit`

**请求体:**
```json
{
  "templateId": 101
}
```

**逻辑:**
1. 查询模板，校验 `seller_id` 匹配
2. 获取 `source_template_id` 对应的预设模板（如无则按 `templateCode` 查找系统预设）
3. 用预设数据覆盖当前模板（name、layout、打印设置等）
4. 保留当前模板的 `id`、`seller_id`
5. 保留关联的打印机绑定数据
6. 清空 `source_template_id`（已重置）

**响应:**
```json
{ "code": 0, "msg": "success" }
```

### 3.7 保存打印机绑定

```
POST /print/template/binding/save
```

**权限**: `setting:accom:print-setting` | **幂等**: `@RepeatSubmit`

**请求体:**
```json
{
  "id": null,
  "templateId": 101,
  "macAddress": "AA:BB:CC:DD:EE",
  "printerName": "POS-80",
  "copies": 2,
  "offsetTop": 0,
  "offsetLeft": 0,
  "remotePreview": false
}
```

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | BIGINT | N | 绑定 ID（null=新建，有值=更新） |
| templateId | BIGINT | Y | 模板 ID |
| macAddress | STRING | Y | 设备 MAC 地址 |
| printerName | STRING | N | 打印机名称 |
| copies | INT | Y | 打印份数 |
| offsetTop | DECIMAL | N | 上偏移 (mm) |
| offsetLeft | DECIMAL | N | 左偏移 (mm) |
| remotePreview | BOOLEAN | N | 是否远程预览 |

**逻辑:**
- `id` 为空 + 该 MAC+template 组合不存在 → 新建绑定
- `id` 为空 + 该 MAC+template 组合已存在 → 更新已有绑定
- `id` 有值 → 更新指定绑定

**响应:**
```json
{ "code": 0, "data": 201, "msg": "success" }
```

### 3.8 删除打印机绑定

```
POST /print/template/binding/delete/{id}
```

**路由参数:**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | BIGINT | Y | 绑定 ID |

**权限**: `setting:accom:print-setting` | **幂等**: `@RepeatSubmit`

**响应:**
```json
{ "code": 0, "msg": "success" }
```

### 3.9 查询绑定列表

```
POST /print/template/binding/list
```

**权限**: `setting:accom:print-setting`

**请求体:**
```json
{
  "templateId": 101,
  "macAddress": "AA:BB"
}
```

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| templateId | BIGINT | N | 模板 ID（按模板筛选） |
| macAddress | STRING | N | MAC 地址（按 MAC 筛选） |

**响应:**
```json
{
  "code": 0,
  "data": [
    {
      "id": 201,
      "macAddress": "AA:BB:CC:DD:EE",
      "printerName": "POS-80",
      "copies": 2,
      "offsetTop": 0,
      "offsetLeft": 0,
      "remotePreview": false
    }
  ]
}
```

### 3.10 获取打印数据（运行时）

```
POST /print/template/print-data
```

**请求体:**
```json
{
  "templateCode": "FK01",
  "macAddress": "AA:BB:CC:DD:EE"
}
```

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| templateCode | STRING | Y | 模板业务代码 |
| macAddress | STRING | Y | 设备 MAC 地址 |

**逻辑**: 查询租户模板（如无则 fallback 系统预设），结合 MAC 绑定的打印配置返回完整打印数据。

**响应:**
```json
{
  "code": 0,
  "data": {
    "templateCode": "FK01",
    "templateName": "付款/退款",
    "printerName": "POS-80",
    "pageSpec": "mm80",
    "copies": 2,
    "offsetTop": 0,
    "offsetLeft": 0,
    "remotePreview": false,
    "layout": [
      {
        "fieldId": "uuid-1",
        "fieldType": "text",
        "fieldProps": { "content": "结账单", "fontSize": 20, "bold": true, "align": "center" },
        "visible": true,
        "rowId": null,
        "widthRatio": null,
        "sortOrder": 0
      }
    ]
  }
}
```

### 3.11 获取模板代码枚举

```
POST /print/template/code
```

**响应:**
```json
{
  "code": 0,
  "data": ["FK01", "FK02", "HF01", "XZ01", "DJ01", "MX01", "MX02"]
}
```

### 3.12 获取模板组件

```
POST /print/template/widgets
```

**请求体:**
```json
{
  "templateCode": "FK01",
  "templateId": null
}
```

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| templateCode | STRING | Y | 模板业务代码 |
| templateId | BIGINT | N | 模板 ID（有值返回该模板组件，否则返回默认组件） |

**响应:**
```json
{
  "code": 0,
  "data": [
    {
      "boolShow": true,
      "widgetLabel": "操作员：",
      "widgetParamName": "operator",
      "boolTable": false,
      "tableChildren": null
    }
  ]
}
```

---

## 4. 前端序列化映射

前端 PrintTemplate ↔ 后端 JSON 字段映射:

| 前端字段 | 后端字段 | 说明 |
|----------|----------|------|
| `id` | `id` | string ↔ number |
| `name` | `templateName` | |
| `templateCode` | `templateCode` | |
| `module` | `module` | |
| `category` | `category` | |
| `subCategory` | `subCategory` | |
| `sellerId` | `sellerId` | 驼峰 ↔ 下划线（数据库存储） |
| `isDefault` | `isDefault` | |
| `sourceTemplateId` | `sourceTemplateId` | |
| `layout[].id` | `layout[].fieldId` | |
| `layout[].type` | `layout[].fieldType` | |
| `layout[].props` | `layout[].fieldProps` | |
| `printerName` | 从 binding 获取 | 打印机名称按 MAC 独立存储 |
| `copies` | 从 binding 获取 | 打印份数按 MAC 独立存储 |
| `offsetTop` | `bindings[].offsetTop` | |
| `offsetLeft` | `bindings[].offsetLeft` | |

---

## 5. fieldProps JSON Schema

### 5.1 text 类型
```json
{
  "content": "文本内容",
  "fontSize": 12,
  "color": "#000000",
  "align": "left",
  "bold": false,
  "inverseColor": false,
  "marginTop": 0,
  "marginBottom": 0
}
```

### 5.2 kv 类型
```json
{
  "label": "桌号",
  "valueKey": "tableNo",
  "fontSize": 12,
  "color": "#000000",
  "align": "left",
  "bold": false,
  "inverseColor": false,
  "marginTop": 0,
  "marginBottom": 0
}
```

### 5.3 maskedKv 类型
```json
{
  "label": "手机号",
  "valueKey": "phone",
  "maskType": "phone",
  "fontSize": 12,
  "color": "#000000",
  "align": "left",
  "bold": false
}
```

### 5.4 divider 类型
```json
{
  "style": "solid"
}
```
style 可选: `solid`, `dashed`, `dotted`

### 5.5 image 类型
```json
{
  "src": "data:image/png;base64,...",
  "width": 200,
  "height": 100,
  "align": "center"
}
```

### 5.6 qrcode 类型
```json
{
  "valueKey": "orderDetailUrl",
  "size": 120,
  "align": "center"
}
```

### 5.7 table 类型
```json
{
  "columns": [
    { "key": "name", "label": "品项", "visible": true },
    { "key": "price", "label": "单价", "visible": true },
    { "key": "quantity", "label": "数量", "visible": true },
    { "key": "subtotal", "label": "小计", "visible": true }
  ],
  "showHeader": true
}
```

### 5.8 kvList 类型
```json
{
  "items": [
    { "label": "优惠", "valueKey": "discount" },
    { "label": "服务费", "valueKey": "serviceFee" }
  ],
  "fontSize": 12
}
```
