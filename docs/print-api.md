# 打印模板 API 接口文档

> DB-First 风格：先定义数据库表结构，再定义 API 接口。

---

## 1. 数据库表设计

### 1.1 打印模板表 `print_template`

| 字段 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| id | BIGINT | PK | AUTO_INCREMENT | 主键 |
| template_name | VARCHAR(100) | Y | | 模板名称 |
| template_code | VARCHAR(50) | Y | | 模板业务代码 (POS01, ACCOM_FK01 等) |
| module | VARCHAR(50) | Y | | 所属模块 (pos, accom) |
| page_spec | VARCHAR(20) | Y | 'mm80' | 纸张规格: mm58, mm80, A4, A5, ONE_THIRD |
| paper_width | INT | Y | 80 | 纸张宽度 (mm) |
| paper_height | INT | N | 0 | 纸张高度 (mm, 0=自动/小票) |
| paper_type | VARCHAR(20) | Y | 'receipt' | 纸张类型: receipt, standard |
| orientation | TINYINT | Y | 3 | 方向: 1=纵向, 3=横向 |
| offset_top | DECIMAL(5,1) | Y | 0 | 上偏移 (mm) |
| offset_left | DECIMAL(5,1) | Y | 0 | 左偏移 (mm) |
| printer_name | VARCHAR(200) | N | | 打印机名称 |
| copies | INT | Y | 1 | 打印份数 |
| remark | VARCHAR(500) | N | | 备注 |
| mac_address | VARCHAR(50) | N | | 绑定的本机 MAC 地址 |
| status | TINYINT | Y | 1 | 状态: 0=禁用, 1=启用 |
| created_at | DATETIME | Y | NOW() | 创建时间 |
| updated_at | DATETIME | Y | NOW() | 更新时间 |
| created_by | BIGINT | N | | 创建人 |
| updated_by | BIGINT | N | | 更新人 |

**索引:**
- `idx_template_code` (template_code, mac_address) — 查询某 MAC 下某模板
- `idx_module` (module, status) — 按模块查询启用模板

### 1.2 模板布局项表 `print_template_layout`

| 字段 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| id | BIGINT | PK | AUTO_INCREMENT | 主键 |
| template_id | BIGINT | Y | | 关联 print_template.id |
| field_id | VARCHAR(50) | Y | | 字段唯一 ID (UUID) |
| field_type | VARCHAR(30) | Y | | 字段类型: text, kv, maskedKv, divider, image, qrcode, table, kvList, dishTable 可前端自定义扩展 |
| field_props | JSON | Y | | 字段属性 (完整 JSON) |
| visible | TINYINT | Y | 1 | 是否可见 |
| row_id | VARCHAR(50) | N | | 行分组 ID (同 rowId 的项在同一行) |
| width_ratio | INT | N | | 行内宽度比例 |
| sort_order | INT | Y | 0 | 排序序号 |
| created_at | DATETIME | Y | NOW() | 创建时间 |
| updated_at | DATETIME | Y | NOW() | 更新时间 |

**索引:**
- `idx_template_id` (template_id, sort_order) — 按模板查询布局项

### 1.3 ER 关系

```
print_template 1 ──── N print_template_layout
     (template_id → print_template.id)
```

---

## 2. API 接口

### 2.1 模板列表查询

```
GET /api/print-template/list
Query: macAddress (必填), module (可选: pos/accom)
```

**响应:**
```json
{
  "code": 0,
  "data": [
    {
      "id": 1,
      "templateName": "餐饮小票模板",
      "templateCode": "POS01",
      "module": "pos",
      "pageSpec": "mm80",
      "printerName": "POS-80 Printer",
      "copies": 1,
      "offsetTop": 0,
      "offsetLeft": 0,
      "status": 1
    }
  ]
}
```

### 2.2 模板详情查询

```
GET /api/print-template/:id
```

**响应:**
```json
{
  "code": 0,
  "data": {
    "id": 1,
    "templateName": "餐饮小票模板",
    "templateCode": "POS01",
    "module": "pos",
    "pageSpec": "mm80",
    "paperWidth": 80,
    "paperHeight": 0,
    "paperType": "receipt",
    "orientation": 3,
    "offsetTop": 0,
    "offsetLeft": 0,
    "printerName": "POS-80 Printer",
    "copies": 1,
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
      },
      {
        "fieldId": "uuid-2",
        "fieldType": "kv",
        "fieldProps": { "label": "桌号", "valueKey": "tableNo", "fontSize": 12 },
        "visible": true,
        "rowId": null,
        "widthRatio": null,
        "sortOrder": 1
      }
    ]
  }
}
```

### 2.3 模板保存（创建/更新）

```
POST /api/print-template/save
```

**请求体:**
```json
{
  "id": null,
  "templateName": "餐饮小票模板",
  "templateCode": "POS01",
  "module": "pos",
  "pageSpec": "mm80",
  "paperWidth": 80,
  "paperHeight": 0,
  "paperType": "receipt",
  "orientation": 3,
  "offsetTop": 0,
  "offsetLeft": 0,
  "printerName": "POS-80 Printer",
  "copies": 1,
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

**响应:**
```json
{ "code": 0, "data": 1, "msg": "success" }
```

### 2.4 模板删除

```
DELETE /api/print-template/:id
Query: macAddress
```

**响应:**
```json
{ "code": 0, "msg": "success" }
```

### 2.5 打印数据查询（运行时）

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

## 3. fieldProps JSON Schema

### 3.1 text 类型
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

### 3.2 kv 类型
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

### 3.3 dishTable 类型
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

### 3.4 其他类型
参见 `src/types/field-config.ts` 中的 `fieldDefaults` 定义。
