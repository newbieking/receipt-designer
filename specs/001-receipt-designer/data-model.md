# Data Model: Receipt Designer

**Date**: 2026-06-14
**Feature**: Receipt Designer (001-receipt-designer)
**Spec**: [spec.md](./spec.md)

## Entity Relationship Overview

```text
ReceiptTemplate 1──* LayoutItem
LayoutItem 1──* TableColumn (table columns)
LayoutItem 1──* KvListItem (kvList items)
BusinessFieldDef 1──* LayoutItem (template → instance)
FieldType 1──* LayoutItem (type discriminator)
MockDataSources 1──* LayoutItem (valueKey binding)
```

## Entities

### ReceiptTemplate

A named receipt design configuration stored in localStorage.

| Field       | Type             | Description                              |
|-------------|------------------|------------------------------------------|
| id          | `string`         | UUID v4 unique identifier                |
| name        | `string`         | User-visible template name               |
| layout      | `LayoutItem[]`   | Ordered list of top-level fields         |
| receiptWidth| `number`         | Receipt width in mm (default: 80)        |
| printSettings| `PrintSettings` | Print configuration (see below)          |
| version     | `number`         | Schema version for migration (default: 1)|
| createdAt   | `string`         | ISO 8601 timestamp                       |
| updatedAt   | `string`         | ISO 8601 timestamp                       |

**Validation Rules**:
- `name` MUST be non-empty, max 100 characters
- `layout` MUST be a valid ordered array (may be empty for new templates)
- `receiptWidth` MUST be between 40mm and 200mm
- `version` MUST be a positive integer

### PrintSettings

Print configuration embedded in each ReceiptTemplate.

| Field       | Type      | Default      | Constraints                    |
|-------------|-----------|--------------|--------------------------------|
| printerName | `string`  | `''`         | Selected printer name          |
| paperType   | `'receipt'\|'standard'` | `'receipt'` | Paper category                 |
| lodopName   | `string`  | `''`         | CLODOP paper name or 'CreateCustomPage' |
| paperWidth  | `number`  | `80`         | 20–500 (mm), 0 if using lodopName |
| paperHeight | `number`  | `0`          | 0 for receipt (auto), mm for standard |
| orientation | `0\|1\|2` | `0`          | 0=auto, 1=portrait, 2=landscape |

### Paper Configuration Architecture

Two layers: **fixed presets** and **system paper names**.

**Fixed Presets** (hardcoded, environment-independent):

| Preset           | paperType  | lodopName | paperWidth | paperHeight | CLODOP Call |
|------------------|------------|-----------|------------|-------------|-------------|
| 58mm 小票        | `'receipt'`| `''`      | 58         | 0           | `SET_PRINT_PAGESIZE(3, 580, 0, '')` |
| 76mm 小票        | `'receipt'`| `''`      | 76         | 0           | `SET_PRINT_PAGESIZE(3, 760, 0, '')` |
| 80mm 小票        | `'receipt'`| `''`      | 80         | 0           | `SET_PRINT_PAGESIZE(3, 800, 0, '')` |
| 自定义小票宽度   | `'receipt'`| `''`      | custom     | 0           | `SET_PRINT_PAGESIZE(3, w*10, 0, '')` |
| A4               | `'standard'`| `'A4'`   | 210        | 297         | `SET_PRINT_PAGESIZE(1, 0, 0, 'A4')` |
| A5               | `'standard'`| `'A5'`   | 148        | 210         | `SET_PRINT_PAGESIZE(1, 0, 0, 'A5')` |
| 三等分           | `'standard'`| `''`     | 241        | 93          | `SET_PRINT_PAGESIZE(1, 2410, 930, 'CreateCustomPage')` |
| 自定义纸张大小   | `'standard'`| `'CreateCustomPage'`| custom | custom | `SET_PRINT_PAGESIZE(orient, w*10, h*10, 'CreateCustomPage')` |

**System Paper Names** (user-environment-specific):

User selects a printer → retrieves supported paper names from OS →
selects a paper name → `SET_PRINT_PAGESIZE(orient, 0, 0, name)`.
Common names: A3, A4, A5, A6, B4 (JIS), B5 (JIS), Letter, Legal,
Tabloid, Executive.

### LayoutItem

A single field element on the receipt.

| Field      | Type                    | Description                              |
|------------|-------------------------|------------------------------------------|
| id         | `string`                | UUID v4 unique identifier                |
| type       | `FieldType`             | Discriminator for renderer/editor selection|
| props      | `Record<string, any>`   | Type-specific configuration properties   |
| visible    | `boolean`               | Whether the field is rendered (default: true) |
| rowId      | `string?`               | Fields sharing the same rowId render on the same row. Null = standalone row. |
| widthRatio | `number?`               | Proportional width on shared row (default: 1). Only effective when row has multiple fields. |

**Validation Rules**:
- `type` MUST be one of the registered field types
- `props` MUST conform to the field type's `configSchema`
- `rowId` is optional; null/undefined means the field occupies its own full-width row
- `widthRatio` MUST be >= 0.5 when set; defaults to 1
- Fields with the same `rowId` MUST appear consecutively in the layout array

### FieldType (Enum / Union)

```typescript
type FieldType =
  | 'text'        // Static text content (store name, notes)
  | 'kv'          // Key-Value with data binding
  | 'maskedKv'    // KV with masking toggle (phone, card numbers)
  | 'divider'     // Layout-only line separator
  | 'image'       // Logo or image
  | 'qrcode'      // QR code with data binding
  | 'table'       // Configurable columns table (order items)
  | 'kvList'      // Ordered list of KV sub-items
```

### Field Type Property Schemas

#### Text Field (`type: 'text'`)

| Prop          | Type      | Default       | Constraints                    |
|---------------|-----------|---------------|--------------------------------|
| content       | `string`  | `'文本内容'`   | max 500 characters             |
| fontSize      | `number`  | `12`          | 12(normal), 16(medium), 20(large), 24(xl) |
| color         | `string`  | `'#000000'`   | '#000000' (black) or '#ff0000' (red) |
| align         | `string`  | `'left'`      | 'left' \| 'center' \| 'right' |
| bold          | `boolean` | `false``       | —                              |
| inverseColor  | `boolean` | `false`       | Swap text and background colors|
| marginTop     | `number`  | `0`           | 0–100 (px)                    |
| marginBottom  | `number`  | `0`           | 0–100 (px)                    |

#### KV Field (`type: 'kv'`)

| Prop          | Type      | Default       | Constraints                    |
|---------------|-----------|---------------|--------------------------------|
| label         | `string`  | `'字段'`      | Display label (key name)       |
| valueKey      | `string`  | `''`          | Maps to mockDataSources key    |
| fontSize      | `number`  | `12`          | 12/16/20/24 (px presets)       |
| color         | `string`  | `'#000000'`   | '#000000' or '#ff0000'         |
| align         | `string`  | `'left'`      | 'left' \| 'center' \| 'right' |
| bold          | `boolean` | `false`       | —                              |
| inverseColor  | `boolean` | `false`       | Swap text and background colors|
| marginTop     | `number`  | `0`           | 0–100 (px)                    |
| marginBottom  | `number`  | `0`           | 0–100 (px)                    |

#### MaskedKV Field (`type: 'maskedKv'`)

Extends KV Field properties with:

| Prop   | Type      | Default | Constraints                    |
|--------|-----------|---------|--------------------------------|
| masked | `boolean` | `false` | Enable value masking           |

All other properties are identical to KV Field.

**Masking Rule**: Preserve first 3 and last 4 characters, replace middle with `*`.
Values shorter than 8 characters display as-is when masking is enabled.

#### Divider Field (`type: 'divider'`)

| Prop         | Type      | Default     | Constraints              |
|--------------|-----------|-------------|--------------------------|
| lineWidth    | `number`  | `1`         | 1–10 (px)               |
| lineColor    | `string`  | `'#000000'` | hex color string         |
| lineStyle    | `string`  | `'solid'`   | 'solid' \| 'dashed' \| 'dotted' |
| marginTop    | `number`  | `8`         | 0–100 (px)              |
| marginBottom | `number`  | `8`         | 0–100 (px)              |

#### Image Field (`type: 'image'`)

| Prop      | Type      | Default   | Constraints                    |
|-----------|-----------|-----------|--------------------------------|
| src       | `string`  | `''`      | URL or base64 data URI         |
| stretch   | `boolean` | `false`   | Fill receipt width when true   |
| color     | `string`  | `'#000000'` | '#000000' or '#ff0000'       |
| width     | `number`  | `60`      | 10–300 (px)                   |
| height    | `number`  | `60`      | 10–300 (px)                   |

#### QRCode Field (`type: 'qrcode'`)

| Prop       | Type      | Default | Constraints                    |
|------------|-----------|---------|--------------------------------|
| size       | `number`  | `40`    | 30, 40, 50, or 60 (px)        |
| contentKey | `string`  | `''`    | Maps to mockDataSources key    |

#### Table Field (`type: 'table'`)

| Prop       | Type                | Default                               | Constraints         |
|------------|---------------------|---------------------------------------|---------------------|
| columns    | `TableColumn[]`     | [name, price, quantity, subtotal]     | Ordered column list |
| showHeader | `boolean`           | `true`                                | —                   |

**TableColumn**:

| Field    | Type      | Description                    |
|----------|-----------|--------------------------------|
| key      | `string`  | Column identifier              |
| label    | `string`  | Display header text            |
| visible  | `boolean` | Show/hide toggle               |

#### KVList Field (`type: 'kvList'`)

| Prop    | Type          | Default | Constraints           |
|---------|---------------|---------|-----------------------|
| items   | `KvListItem[]`| `[]`   | Ordered KV sub-items  |

**KvListItem**:

| Field   | Type     | Description                    |
|---------|----------|--------------------------------|
| label   | `string` | Key display text               |
| valueKey| `string` | Maps to mockDataSources key    |

### BusinessFieldDef (developer-facing template registry)

Pre-configured business-specific field definition. Stored in
`src/types/business-fields.ts`. Users see business field names
in the library; developers maintain the registry.

| Field       | Type                    | Description                      |
|-------------|-------------------------|----------------------------------|
| key         | `string`                | Unique identifier (e.g., `tableNo`) |
| label       | `string`                | User-visible name (e.g., "桌号") |
| type        | `FieldType`             | Base component type              |
| group       | `string`                | Business category (基础信息/菜品信息/结算信息/底栏/其他) |
| defaultProps| `Record<string, any>`   | Pre-configured props for the base type |

**Business Groups**:
- 基础信息 (13 fields): 票据名称, 店铺名称, 桌号, 预定人电话, 预定人姓名, 人数, 类型, 结账时间, 收银员, 会员, 单号, 开台备注, 订单来源
- 菜品信息 (5 fields): 菜品, 菜品备注, 数量合计, 订单价格, 已退菜品
- 结算信息 (3 fields): 应付信息, 支付信息, 挂账详情
- 底栏 (8 fields): 下单人, 下单时间, 打印人, 打印时间, 发票二维码, 门店地址, 门店电话, 订单详情二维码
- 其他 (3 fields): 分割线, 自定义文字, 自定义图片

### MockDataSources (for design-time preview)

Centralized map of data keys to realistic sample values.

| Key            | Mock Value                    |
|----------------|-------------------------------|
| transactionNo  | `'20260615001234'`            |
| orderTime      | `'2026-06-15 12:30:45'`       |
| totalAmount    | `'¥135.00'`                   |
| paymentMethod  | `'微信支付'`                    |
| tableNo        | `'A08'`                       |
| guestCount     | `'3人'`                       |
| cashier        | `'张三'`                       |
| orderNo        | `'#0058'`                     |
| phone          | `'13812341234'`               |
| remark         | `'不要辣'`                     |
| storeName      | `'川味小馆'`                   |
| storeAddress   | `'北京市朝阳区xxx路xxx号'`       |

### FieldValueData (for print-time injection)

```typescript
type FieldValueData = Record<string, string | number>
```

Injected via `generatePrintHTML(layout, width, data?)` to replace
mock values with real business data at export/print time.

### MockItem (for table preview)

| Field    | Type     | Description                |
|----------|----------|----------------------------|
| name     | `string` | Dish name                  |
| price    | `number` | Unit price                 |
| quantity | `number` | Quantity ordered           |
| subtotal | `number` | price × quantity           |

### LocalStorage Schema

```typescript
interface StorageData {
  version: number;              // Schema version (currently 1)
  templates: ReceiptTemplate[]; // All saved templates
  activeTemplateId: string | null; // Currently active template ID
}
```

**Storage Key**: `'receipt-designer-data'`

**Validation Rules**:
- On load, if `version` is missing or incompatible, attempt migration or reset
- `activeTemplateId` references an existing template's `id`; if invalid, fallback to first template or `null`

## State Transitions

### Template Lifecycle

```text
[Create] → Active → [Edit] → Active → [Save] → Active
                ↓
           [Switch Away] → Inactive
                ↓
           [Delete] → Removed
```

### Field Lifecycle

```text
[Drag from Library] → Inserting → [Drop in Preview] → Placed
                                            ↓
                                     [Click to Select] → Selected
                                            ↓
                                     [Edit Properties] → Updated
                                            ↓
                                     [Drag to Reorder] → Moving → [Drop] → Placed
                                            ↓
                                     [Delete] → Removed
```
