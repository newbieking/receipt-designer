# 打印模板 API 接口文档

> 数据模型基于前端 `PrintTemplate` 类型，存储分为模板主表 + 布局子表。

---

## 1. 核心概念

### 1.1 模板生命周期

```
系统预设模板 (is_default=true, seller_id=null)
    │
    ├─ 租户"编辑"预设 → 新建租户模板 (source_template_id=预设ID)
    │                      租户可自由修改
    │
    ├─ 租户"新增"模板 → 新建空白模板 (source_template_id=null)
    │
    └─ 租户"重置"模板 → 删除租户模板，恢复引用预设
```

### 1.2 模板分类

- **大类 (category)**: 场景类别 — `pos`（餐饮）、`accom`（住宿）
- **子类 (sub_category)**: 具体场景 — `receipt`（收银小票）、`kitchen`（后厨小票）、`label`（标签）、`checkout`（结账单）

### 1.3 存储与持久化

- **前端 store** = 本地草稿（localStorage），设计器内的所有编辑操作仅修改本地状态
- **底部固定坞"保存"按钮** = 调用后端 API 持久化

---

## 2. 数据库表设计

### 2.1 打印模板表 `print_template`

| 字段 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| id | BIGINT | PK | AUTO_INCREMENT | 主键 |
| template_name | VARCHAR(100) | Y | | 模板名称 |
| template_code | VARCHAR(50) | Y | | 模板业务代码 (POS01, ACCOM_FK01 等) |
| module | VARCHAR(50) | Y | | 所属模块 (pos, accom) |
| **category** | VARCHAR(30) | Y | '' | **大类**: pos, accom |
| **sub_category** | VARCHAR(30) | Y | '' | **子类**: receipt, kitchen, label, checkout |
| page_spec | VARCHAR(20) | Y | 'mm80' | 纸张规格: mm58, mm80, A4, A5, ONE_THIRD |
| paper_width | INT | Y | 80 | 纸张宽度 (mm) |
| paper_height | INT | N | 0 | 纸张高度 (mm, 0=自动/小票) |
| paper_type | VARCHAR(20) | Y | 'receipt' | 纸张类型: receipt, standard |
| orientation | TINYINT | Y | 3 | 方向: 1=纵向, 2=横向, 3=小票横向 |
| offset_top | DECIMAL(5,1) | Y | 0 | 上偏移 (mm) |
| offset_left | DECIMAL(5,1) | Y | 0 | 左偏移 (mm) |
| printer_name | VARCHAR(200) | N | | 打印机名称 |
| copies | INT | Y | 1 | 打印份数 |
| **seller_id** | BIGINT | N | NULL | **租户标识** (NULL=系统预设) |
| **is_default** | TINYINT | Y | 0 | **是否系统预设**: 0=否, 1=是 |
| **source_template_id** | BIGINT | N | NULL | **引用的原始预设模板 ID** (用于重置) |
| remark | VARCHAR(500) | N | | 备注 |
| mac_address | VARCHAR(50) | N | | 绑定的本机 MAC 地址 |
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

### 2.2 模板布局项表 `print_template_layout`

| 字段 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| id | BIGINT | PK | AUTO_INCREMENT | 主键 |
| template_id | BIGINT | Y | | 关联 print_template.id |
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

### 2.3 ER 关系

```
print_template 1 ──── N print_template_layout
     (template_id → print_template.id)

print_template (source_template_id → print_template.id)  -- 自引用，租户模板→预设模板
```

---

## 3. API 接口

### 3.1 模板列表查询

```
GET /api/print-template/list
```

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| sellerId | BIGINT | Y | 租户标识 |
| category | STRING | N | 大类筛选 (pos/accom) |
| subCategory | STRING | N | 子类筛选 (receipt/kitchen/label) |
| macAddress | STRING | N | MAC 地址 |

**逻辑**: 返回该租户的自定义模板 + 系统预设模板（is_default=1）。租户模板优先。

**响应:**
```json
{
  "code": 0,
  "data": [
    {
      "id": 1,
      "templateName": "收银小票（默认）",
      "templateCode": "POS01",
      "category": "pos",
      "subCategory": "receipt",
      "isDefault": true,
      "sellerId": null,
      "printerName": "",
      "copies": 1
    },
    {
      "id": 101,
      "templateName": "我的收银小票",
      "templateCode": "POS01",
      "category": "pos",
      "subCategory": "receipt",
      "isDefault": false,
      "sellerId": 5001,
      "sourceTemplateId": 1,
      "printerName": "POS-80",
      "copies": 2
    }
  ]
}
```

### 3.2 模板详情查询

```
GET /api/print-template/:id
```

**响应:**
```json
{
  "code": 0,
  "data": {
    "id": 101,
    "templateName": "我的收银小票",
    "templateCode": "POS01",
    "module": "pos",
    "category": "pos",
    "subCategory": "receipt",
    "sellerId": 5001,
    "isDefault": false,
    "sourceTemplateId": 1,
    "pageSpec": "mm80",
    "paperWidth": 80,
    "paperHeight": 0,
    "paperType": "receipt",
    "orientation": 3,
    "offsetTop": 0,
    "offsetLeft": 0,
    "printerName": "POS-80",
    "copies": 2,
    "remark": "",
    "macAddress": "AA:BB:CC:DD:EE:FF",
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

### 3.3 保存模板（创建/更新）

```
POST /api/print-template/save
```

**请求体:**
```json
{
  "id": null,
  "templateName": "我的收银小票",
  "templateCode": "POS01",
  "module": "pos",
  "category": "pos",
  "subCategory": "receipt",
  "sellerId": 5001,
  "isDefault": false,
  "sourceTemplateId": 1,
  "pageSpec": "mm80",
  "paperWidth": 80,
  "paperHeight": 0,
  "paperType": "receipt",
  "orientation": 3,
  "offsetTop": 0,
  "offsetLeft": 0,
  "printerName": "POS-80",
  "copies": 2,
  "remark": "",
  "macAddress": "AA:BB:CC:DD:EE:FF",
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
- `id` 存在但 `is_default=1` → **不允许直接修改预设**，应走"编辑预设"流程（创建新模板并记录 sourceTemplateId）

**响应:**
```json
{ "code": 0, "data": 101, "msg": "success" }
```

### 3.4 编辑预设模板（基于预设创建租户副本）

```
POST /api/print-template/fork
```

**请求体:**
```json
{
  "sourceTemplateId": 1,
  "sellerId": 5001,
  "templateName": "我的收银小票"
}
```

**逻辑:**
1. 查询 sourceTemplateId 对应的预设模板
2. 复制完整模板数据（含 layout）
3. 设置 `seller_id`、`is_default=0`、`source_template_id=源ID`
4. 返回新模板 ID

**响应:**
```json
{ "code": 0, "data": 101, "msg": "success" }
```

### 3.5 重置模板（恢复为预设）

```
POST /api/print-template/reset
```

**请求体:**
```json
{
  "templateId": 101,
  "sellerId": 5001
}
```

**逻辑:**
1. 查询模板，校验 `seller_id` 匹配
2. 获取 `source_template_id` 对应的预设模板
3. 用预设数据覆盖当前模板（name、layout、打印设置等）
4. 保留当前模板的 id、seller_id、printer_name、mac_address
5. 清空 `source_template_id`（已重置，不再是"编辑预设"状态）

**响应:**
```json
{ "code": 0, "msg": "success" }
```

### 3.6 删除模板

```
DELETE /api/print-template/:id
Query: sellerId
```

**逻辑:** 仅允许删除自有模板（`seller_id` 匹配），不允许删除系统预设。

**响应:**
```json
{ "code": 0, "msg": "success" }
```

### 3.7 打印数据查询（运行时）

```
POST /api/print-template/print-data
```

**请求体:**
```json
{
  "templateCode": "POS01",
  "orderId": "12345"
}
```

**响应:**
```json
{
  "code": 0,
  "data": {
    "tableNo": "A08",
    "storeName": "川味小馆",
    "cashier": "张三",
    "orderNo": "#0058",
    "totalAmount": "¥135.00",
    "items": [
      { "name": "宫保鸡丁", "price": 38, "quantity": 1, "subtotal": 38 }
    ]
  }
}
```

---

## 4. 前端序列化映射

前端 `PrintTemplate` ↔ 后端 JSON 字段映射:

| 前端字段 | 后端字段 | 说明 |
|----------|----------|------|
| `id` | `id` | string ↔ number |
| `name` | `templateName` | |
| `templateCode` | `templateCode` | |
| `module` | `module` | |
| `category` | `category` | 新增 |
| `subCategory` | `subCategory` | 新增 |
| `sellerId` | `seller_id` | 新增，驼峰 ↔ 下划线 |
| `isDefault` | `is_default` | 新增 |
| `sourceTemplateId` | `source_template_id` | 新增 |
| `layout[].id` | `layout[].fieldId` | |
| `layout[].type` | `layout[].fieldType` | |
| `layout[].props` | `layout[].fieldProps` | |
| `offsetTop` | `offsetTop` / `top` | 兼容旧字段名 |
| `copies` | `copies` / `printNum` | 兼容旧字段名 |
| `remotePreview` | `remotePreview` / `boolPreview` | 兼容旧字段名 |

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
