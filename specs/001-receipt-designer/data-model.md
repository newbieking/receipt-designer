# Data Model: Receipt Designer

**Date**: 2026-06-14
**Feature**: Receipt Designer (001-receipt-designer)
**Spec**: [spec.md](./spec.md)

## Entity Relationship Overview

```text
ReceiptTemplate 1──* LayoutItem
LayoutItem 1──* LayoutItem (item list sub-fields)
FieldType 1──* LayoutItem (type discriminator)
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
| printerName | `string`  | `''`         | Selected printer name or index |
| paperWidth  | `number`  | `80`         | 20–500 (mm)                   |
| paperHeight | `number`  | `150`        | 20–1000 (mm)                  |
| orientation | `number`  | `0`          | 0 = Portrait, 1 = Landscape   |
| marginTop   | `number`  | `5`          | 0–50 (mm)                     |
| marginBottom| `number`  | `5`          | 0–50 (mm)                     |
| marginLeft  | `number`  | `5`          | 0–50 (mm)                     |
| marginRight | `number`  | `5`          | 0–50 (mm)                     |
| copies      | `number`  | `1`          | 1–99                           |
| remotePreview| `boolean`| `false`      | Whether to use PREVIEW(1)      |

### LayoutItem

A single field element on the receipt. Represents either a top-level field or a sub-field within an item list block.

| Field  | Type                    | Description                              |
|--------|-------------------------|------------------------------------------|
| id     | `string`                | UUID v4 unique identifier                |
| type   | `FieldType`            | Discriminator for renderer/editor selection|
| props  | `Record<string, any>`  | Type-specific configuration properties   |
| visible| `boolean`              | Whether the field is rendered (default: true) |

**Validation Rules**:
- `type` MUST be one of the registered field types
- `props` MUST conform to the field type's `configSchema`
- `visible` is used by toggle-type fields; always `true` for other types

### FieldType (Enum / Union)

```typescript
type FieldType =
  | 'text'        // Editable content (store name, custom notes)
  | 'divider'     // Layout-only line separator
  | 'toggle'      // Show/hide system fields (order number, time)
  | 'image'       // Logo or image
  | 'itemList'    // Product list block with sub-fields
```

### Field Type Property Schemas

#### Text Field (`type: 'text'`)

| Prop       | Type      | Default           | Constraints              |
|------------|-----------|-------------------|--------------------------|
| content    | `string`  | `'文本内容'`       | max 500 characters       |
| fontSize   | `number`  | `14`              | 8–72 (px)               |
| color      | `string`  | `'#000000'`       | hex color string         |
| align      | `string`  | `'left'`          | 'left' \| 'center' \| 'right' |
| bold       | `boolean` | `false`           | —                        |
| marginTop  | `number`  | `0`               | 0–100 (px)              |
| marginBottom| `number` | `0`               | 0–100 (px)              |

#### Divider Field (`type: 'divider'`)

| Prop         | Type      | Default     | Constraints              |
|--------------|-----------|-------------|--------------------------|
| lineWidth    | `number`  | `1`         | 1–10 (px)               |
| lineColor    | `string`  | `'#000000'` | hex color string         |
| lineStyle    | `string`  | `'solid'`   | 'solid' \| 'dashed' \| 'dotted' |
| marginTop    | `number`  | `8`         | 0–100 (px)              |
| marginBottom | `number`  | `8`         | 0–100 (px)              |

#### Toggle Field (`type: 'toggle'`)

| Prop       | Type      | Default    | Constraints              |
|------------|-----------|------------|--------------------------|
| label      | `string`  | (per field)| Read-only display label  |
| dataSource | `string`  | (per field)| Key for data binding     |

#### Image Field (`type: 'image'`)

| Prop    | Type      | Default     | Constraints              |
|---------|-----------|-------------|--------------------------|
| src     | `string`  | `''`        | URL or base64 data URI   |
| width   | `number`  | `60`        | 10–300 (px)             |
| height  | `number`  | `60`        | 10–300 (px)             |

#### Item List Block (`type: 'itemList'`)

| Prop       | Type            | Default                              | Constraints         |
|------------|-----------------|--------------------------------------|---------------------|
| subFields  | `LayoutItem[]`  | [productName, unitPrice, quantity, subtotal] | Ordered sub-field list |
| showHeader | `boolean`       | `true`                               | —                   |
| mockData   | `MockItem[]`    | 3 sample dishes                      | For preview only    |

**Sub-field types** (within itemList):
- `itemName` — product name display
- `itemPrice` — unit price display
- `itemQuantity` — quantity display
- `itemSubtotal` — line total display

### MockItem (for preview)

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
