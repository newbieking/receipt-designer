# Print HTML Output Contract

**Date**: 2026-06-14
**Feature**: Receipt Designer (001-receipt-designer)

## Overview

The `generatePrintHTML` function is the core deliverable of this project. It transforms a `LayoutItem[]` array into a pure HTML string consumable by CLODOP's `ADD_PRINT_HTML` method.

## Function Signature

```typescript
function generatePrintHTML(layout: LayoutItem[], receiptWidth?: number): string
```

## Output Format

### Container

```html
<div style="width:{receiptWidth}mm;font-family:SimSun,serif;">
  <!-- field HTML fragments concatenated in layout order -->
</div>
```

### Constraints (Constitution §II — NON-NEGOTIABLE)

- MUST be a single `<div>` container
- MUST NOT contain `<!DOCTYPE>`, `<html>`, `<head>`, or `<body>` tags
- MUST NOT contain `<style>` tags or `<link>` references
- MUST NOT contain `class` attributes
- MUST NOT contain `<script>` tags or JavaScript
- MUST NOT reference external resources (fonts, images via CSS)
- All styles MUST be inline `style` attributes
- Font sizes and margins MUST use `px` units
- Colors MUST use `#hex` or `rgb()` format

### Field Output Examples

#### Text Field

```html
<div style="font-size:{fontSize}px;color:{color};text-align:{align};font-weight:{bold};margin-top:{marginTop}px;margin-bottom:{marginBottom}px;">
  {content}
</div>
```

#### Divider Field

```html
<div style="margin-top:{marginTop}px;margin-bottom:{marginBottom}px;">
  <hr style="border-top:{lineWidth}px {lineStyle} {lineColor};margin:0;" />
</div>
```

#### Toggle Field (visible)

```html
<div style="font-size:12px;color:#000000;">
  {label}: {value placeholder}
</div>
```

#### Toggle Field (hidden)

Omitted entirely from output.

#### Image Field

```html
<img src="{src}" style="width:{width}px;height:{height}px;" />
```

#### Item List Block

```html
<table style="width:100%;border-collapse:collapse;font-size:12px;">
  <thead>
    <tr>
      <th style="text-align:left;border-bottom:1px solid #000;">品名</th>
      <th style="text-align:right;border-bottom:1px solid #000;">单价</th>
      <!-- visible sub-fields only -->
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="text-align:left;">宫保鸡丁</td>
      <td style="text-align:right;">38.00</td>
      <!-- ... -->
    </tr>
    <!-- mock data rows for preview; real data injected at print time -->
  </tbody>
</table>
```

## Field Registry Contract

Each field type MUST register:

```typescript
interface FieldRegistration {
  type: FieldType;
  label: string;                    // Display name in field library
  icon?: string;                    // Optional icon identifier
  defaultProps: Record<string, any>; // Default values for new instances
  configSchema: ConfigField[];       // Property editor field definitions
  renderer: Component;               // Vue component for preview rendering
  editor: Component;                 // Vue component for property editing
  toInlineHTML: (props: Record<string, any>) => string; // Print HTML fragment
}
```

### ConfigField Schema

```typescript
interface ConfigField {
  key: string;           // Property key in props object
  label: string;         // Display label in property editor
  type: 'text' | 'number' | 'color' | 'select' | 'toggle' | 'image-upload';
  min?: number;          // Min value for number type
  max?: number;          // Max value for number type
  options?: string[];    // Options for select type
  default: any;          // Default value
}
```

## Validation

The generated HTML MUST pass the following checks (automated in tests):

1. No `<style>` tags present
2. No `class=` attributes present
3. No `<link>` tags present
4. No `<script>` tags present
5. Root element is a `<div>`
6. All `style` attributes use px units for dimensions
7. All color values are hex or rgb format
