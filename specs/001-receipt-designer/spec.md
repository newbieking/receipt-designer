# Feature Specification: Receipt Designer

**Feature Branch**: `001-receipt-designer`

**Created**: 2026-06-14

**Status**: Draft

**Input**: User description: "开发一个面向餐饮商家的“小票设计器”，功能如下：【页面布局】左侧：可拖拽字段库（按类型分组）；中间：小票实时预览区（垂直布局，每个组件占一行）；右侧：属性编辑面板（根据选中的组件动态变化）。【字段类型及属性】1. 可编辑内容和布局样式 2. 仅可编辑布局样式 3. 仅可选择展示/隐藏 4. 图片字段 5. 商品列表区块。【拖拽交互】蓝色虚线指引线指示插入位置。【打印输出约束】纯原生HTML字符串+行内样式，供CLODOP调用。【数据存储】localStorage自动保存，支持多模板。【右侧属性面板】点击字段显示属性，实时更新预览。"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Design a Receipt from Scratch (Priority: P1)

A restaurant owner opens the receipt designer for the first time.
They see a three-panel layout: a field library on the left (grouped
by business category: 基础信息, 菜品信息, 结算信息, 底栏, 其他),
a live receipt preview in the center, and an empty property panel
on the right. They drag "店铺名称" from the 基础信息 group into
the preview area, see a blue dashed guide line indicating the
insertion position, and drop it. The field appears in the preview
with the pre-configured store name "川味小馆". They click the
field and change the font size to large in the property panel.
They continue adding fields: "下单时间" (displays "2026-06-15
12:30:45" as mock data), a "分割线", "预定人电话" (displays
"138****1234" with masking enabled), "菜品" table, "应付信息"
kvList, "发票二维码", until the receipt layout matches their needs.

**Why this priority**: This is the core value proposition — without
the ability to design a receipt by dragging and configuring fields,
the product has no purpose.

**Independent Test**: Can be fully tested by opening the designer,
dragging at least one field of each type into the preview,
configuring its properties, and verifying the preview reflects
the changes.

**Acceptance Scenarios**:

1. **Given** the designer is open with a default preview, **When**
   the user drags "店铺名称" from the 基础信息 group and drops
   it in the preview area, **Then** the field appears at the
   dropped position with pre-configured business defaults (e.g.,
   content "川味小馆", font size 16, bold, center aligned).
2. **Given** a field is placed in the preview, **When** the user
   clicks the field, **Then** the right panel displays all editable
   properties for that field's base type (e.g., KV fields show
   label, value key selector, font size, color, alignment).
3. **Given** the property panel is showing for "下单时间" (a KV
   field bound to `orderTime`), **When** the user views the
   preview, **Then** the preview displays the mock value
   "2026-06-15 12:30:45" instead of a placeholder.
4. **Given** the user drags a field over the preview area, **When**
   the cursor is between two existing fields, **Then** a blue
   dashed horizontal guide line appears at the potential insertion
   position.
5. **Given** the user drags a field over the preview area, **When**
   the cursor is outside any valid insertion zone, **Then** no guide
   line is shown and dropping has no effect.

---

### User Story 2 - Reorder Fields in the Preview (Priority: P1)

After placing several fields in the receipt preview, the restaurant
owner realizes the divider line should come after the store name
instead of before it. They drag the divider field upward within the
preview area. A blue dashed guide line shows where it will land.
They drop it in the new position and the receipt layout updates
accordingly.

**Why this priority**: Field reordering is equally core to the
design experience — without it, users would need to delete and
re-add fields to adjust layout.

**Independent Test**: Can be tested by placing 3+ fields in the
preview, dragging one to a new position, and verifying the order
changes correctly with guide line feedback during the drag.

**Acceptance Scenarios**:

1. **Given** the preview contains fields A, B, C in order, **When**
   the user drags field C upward between A and B, **Then** a blue
   dashed guide line appears between A and B, and upon drop the
   order becomes A, C, B.
2. **Given** the user is dragging a field within the preview, **When**
   the cursor reaches the top edge, **Then** a guide line appears
   above the first field indicating a top-of-list insertion.
3. **Given** the user is dragging a field within the preview, **When**
   the cursor reaches the bottom edge, **Then** a guide line appears
   below the last field indicating a bottom-of-list insertion.

---

### User Story 3 - Configure the Table Block (Priority: P2)

The restaurant owner adds a "Table" field to the receipt. This is
a special field that represents the order items table. In the
property panel, they see a list of configurable columns (product
name, unit price, quantity, subtotal) with toggles to show/hide
each and drag handles to reorder them. They hide "subtotal" and
move "quantity" above "unit price". The preview shows the table
with the configured columns in the chosen order, populated with
mock sample data (fixed dishes).

**Why this priority**: The table is the most complex field type
and is essential for restaurant receipts, but it builds on the
core drag-and-drop and property editing from P1 stories.

**Independent Test**: Can be tested by adding a Table field,
toggling column visibility, reordering columns, and verifying
the preview matches the configuration with mock data.

**Acceptance Scenarios**:

1. **Given** a Table field is in the preview, **When** the user
   clicks it, **Then** the property panel shows column
   configuration with show/hide toggles and drag handles.
2. **Given** the Table shows product name, unit price, quantity,
   and subtotal columns, **When** the user toggles subtotal off,
   **Then** the subtotal column disappears from the preview.
3. **Given** the Table columns are in default order, **When**
   the user drags "quantity" above "product name", **Then** the
   preview reorders the columns accordingly.

---

### User Story 4 - Manage Multiple Templates (Priority: P2)

The restaurant has two types of receipts: a dine-in receipt and a
takeout receipt. The owner creates a second template, names it
"Takeout Receipt", designs it with different fields, and saves it.
They can switch between templates, rename them, or delete ones no
longer needed. Closing and reopening the browser restores the last
active template.

**Why this priority**: Multi-template support is important for
real-world restaurant use but is not required for the initial
design experience to work.

**Independent Test**: Can be tested by creating multiple templates,
switching between them, renaming one, deleting one, refreshing
the page, and verifying all changes persist.

**Acceptance Scenarios**:

1. **Given** the designer is open with one template, **When** the
   user clicks "New Template", **Then** a new blank template is
   created and becomes the active template.
2. **Given** multiple templates exist, **When** the user selects a
   different template from the template list, **Then** the preview
   and property panel update to reflect the selected template.
3. **Given** a template exists, **When** the user renames it, **Then**
   the new name is reflected in the template list and persists
   across page refreshes.
4. **Given** multiple templates exist, **When** the user deletes one,
   **Then** it is removed from the list and the next template becomes
   active.
5. **Given** the user has made changes to a template, **When** the
   page is refreshed, **Then** all templates and their configurations
   are restored from storage.

---

### User Story 5 - Export Receipt for Printing (Priority: P3)

After designing the receipt, the owner clicks "Save & Preview Print".
The system generates a pure HTML string with all styles as inline
style attributes. The HTML contains no `<style>` tags, no `class`
attributes, and no external dependencies. KV and MaskedKV fields
render their mock data values in the exported HTML. The generated
HTML is passed to the CLODOP printing library for preview and
printing. At integration time, the host application can inject
real business data via the `data` parameter to replace mock values.

**Why this priority**: Print export is the ultimate deliverable but
depends on all design functionality being complete first.

**Independent Test**: Can be tested by designing a receipt with
multiple field types, clicking export, inspecting the generated
HTML to verify it contains only inline styles and no external
dependencies, and verifying it renders correctly in a CLODOP
preview.

**Acceptance Scenarios**:

1. **Given** a receipt is designed with text, divider, and image
   fields, **When** the user clicks "Save & Preview Print", **Then**
   a pure HTML string is generated with all styles inline.
2. **Given** the generated HTML, **When** inspected, **Then** it
   is a single `<div>` container with no `<!DOCTYPE>`, `<html>`,
   `<style>` tags, `class` attributes, or external references.
3. **Given** the generated HTML is passed to CLODOP's
   `ADD_PRINT_HTML` method, **When** the print preview is shown,
   **Then** the preview matches the designer preview layout.
4. **Given** a receipt with an image field using a URL, **When** the
   HTML is exported, **Then** the image is rendered as an `<img>` tag
   with the URL as `src` and inline width/height styles.

---

### User Story 6 - Configure Print Settings and Print (Priority: P2)

After designing the receipt, the restaurant owner clicks the print
settings area below the preview. They select a printer from a
dropdown list (loaded from CLODOP), set the paper size to 80mm,
choose portrait orientation, set margins, and specify 2 copies.
They click "Print Preview" to verify the output, then click
"Print" to send it directly to the printer.

**Why this priority**: Print settings are essential for real-world
use — different restaurants use different printers and paper sizes.
However, this depends on the core design and export functionality
being complete first.

**Independent Test**: Can be tested by selecting a printer, changing
paper size/direction/margins, previewing, and printing. The CLODOP
API calls can be verified via mock/spy.

**Acceptance Scenarios**:

1. **Given** the print settings panel is open, **When** the user
   clicks "Refresh Printers", **Then** the system calls
   `GET_PRINTER_COUNT()` and populates the printer dropdown.
2. **Given** a printer is selected, **When** the user changes paper
   size to "80mm×100mm", **Then** the setting is stored in the
   template and applied when printing.
3. **Given** print settings are configured, **When** the user clicks
   "Print Preview", **Then** `PREVIEW()` is called with the
   generated HTML and configured paper/margin settings.
4. **Given** print settings are configured, **When** the user clicks
   "Print", **Then** `PRINT()` is called with the generated HTML
   and configured settings, sending the job to the selected printer.
5. **Given** no printers are available, **When** the printer list
   fails to load, **Then** the system shows a fallback message
   without throwing errors.

---

### Edge Cases

- What happens when the user drags a field from the library but
  drops it outside the preview area? → The drag is cancelled; no
  field is added.
- What happens when a KV field's `valueKey` has no matching mock
  data? → The raw key string is displayed as the value.
- What happens when a MaskedKV field's value is too short to
  mask (less than 8 characters)? → The value is displayed as-is
  without masking.
- What happens when the user pastes a very long text into a TEXT
  field? → The text wraps within the receipt width constraints.
- What happens when an image URL is invalid or unreachable? → The
  preview shows a placeholder; the exported HTML includes the URL
  as-is.
- What happens when the user opens the designer on a mobile
  device? → The three-panel layout does not adapt to mobile; this
  is a desktop-only tool.
- What happens when a QRCode field's content key resolves to a
  very long string? → The QR code adapts its complexity; the
  fixed-size display may become harder to scan.
- What happens when localStorage is full or unavailable? → The
  system shows an error notification; the user can still design
  but cannot save until storage is freed.

## Clarifications

### Session 2026-06-14

- Q: Guide line specific style? → A: Blue dashed line, 2px
  thickness, width = 80% of preview area width, centered.
- Q: Drag hover detection logic? → A: Line appears between nearest
  two components (or list start/end). Upper half of component →
  line above; lower half → line below.
- Q: Item list data source? → A: Mock data (fixed sample dishes)
  for design preview. No backend in this version; future API
  extension is possible.
- Q: Inline style units? → A: Font size and margins in px; colors
  in hexadecimal or rgb format.
- Q: Does print HTML include DOCTYPE/html tags? → A: No. Output
  is a single `<div>` container with all inline-styled receipt
  content only.
- Q: How are image fields handled in output? → A: Support URL
  (network image) or base64 input. Generated HTML uses `<img
  src="...">` with inline width and height styles.

### Session 2026-06-14 (Print Settings)

- Q: When to load printer list? → A: On user action ("Refresh
  Printers" button), NOT on mount, to avoid CLODOP-not-ready errors.
- Q: Print preview mode? → A: Support both standard PREVIEW() and
  remote preview PREVIEW(1).
- Q: Paper size options? → A: Predefined (58mm×50mm, 80mm×100mm,
  80mm×150mm) + custom mm input. Applied via SET_PRINT_PAGESIZE.
- Q: CLODOP unavailable fallback? → A: Show fallback message, do
  not throw errors. Print buttons disabled when CLODOP not detected.

### Session 2026-06-14 (Print Settings Refinement)

- Q: Print settings panel UX? → A: Collapsible accordion section(s)
  below the preview, collapsed by default.
- Q: Print preview mode button? → A: Single "Print Preview" button
  with a checkbox toggle for "Remote Preview" mode (PREVIEW(1)).
- Q: Print settings data model? → A: Embedded `printSettings` object
  inside `ReceiptTemplate` entity (not a separate entity).
- Q: Printer capabilities (duplex)? → A: Deferred to future
  iteration. FR-036 marked as future scope.

## Requirements *(mandatory)*

### Functional Requirements

#### Page Layout

- **FR-001**: System MUST display a three-panel layout: left field
  library, center receipt preview, right property editor.
- **FR-002**: The left panel MUST display business field components
  grouped by business category (基础信息, 菜品信息, 结算信息,
  底栏, 其他). Each business field is a pre-configured instance
  of a base component type with business-specific defaults.
  Base component types (TEXT, KV, MaskedKV, Divider, Image,
  QRCode, Table, KVList) are implementation details NOT directly
  exposed to users in the field library.
- **FR-003**: The center panel MUST display a live preview of the
  receipt as it will appear when printed, using vertical layout
  where each component occupies one row.
- **FR-004**: The right panel MUST be empty when no field is
  selected and MUST dynamically display properties for the
  currently selected field.

#### Field Types and Properties

All field types share common base properties: `marginTop`,
`marginBottom`, and `visible` (show/hide toggle).

- **FR-005**: System MUST support **TEXT** fields for static text
  content (e.g., store name, phone number, thank-you message).
  Properties: text content, font size (four presets: normal 12px,
  medium 16px, large 20px, extra-large 24px), alignment (left,
  center, right), bold toggle, inverse color toggle (swap text and
  background colors), color selection (black or red), top margin,
  bottom margin, and a delete action button.

- **FR-006**: System MUST support **KV** (Key-Value) fields for
  displaying dynamic business data. Properties: label (key name,
  e.g., "下单时间"), value key (binds to a data source parameter),
  font size (same four presets as TEXT), alignment, bold toggle,
  inverse color toggle, color selection (black or red), top margin,
  bottom margin. The KV field MUST accept a `valueKey` parameter
  that maps to a data source for rendering the value.

- **FR-007**: System MUST support **MaskedKV** fields — an extension
  of KV fields with an additional "masked" toggle. When masking is
  enabled, the value MUST be partially hidden (e.g., phone number
  "13812341234" displays as "138****1234"). MaskedKV fields share
  all KV properties plus the masked toggle.

- **FR-008**: System MUST support **Divider** fields for visual
  separation. Properties: line width, line color, line style
  (solid, dashed, dotted), top margin, bottom margin.

- **FR-009**: System MUST support **Image** fields (e.g., store
  logo). Properties: image source (URL, base64, or file upload),
  stretch toggle (fill receipt width), color selection (black or
  red, for monochrome printing), and a delete action button. In
  the exported HTML, images MUST use `<img src="...">` with inline
  styles.

- **FR-009a**: System MUST support **QRCode** fields for displaying
  QR codes. Properties: size (dropdown: 30×30, 40×40, 50×50,
  60×60 pixels), content key (binds to a data source parameter
  for QR code content). The preview MUST render a placeholder QR
  code pattern; actual QR code rendering occurs at print time.

- **FR-009b**: System MUST support **Table** fields for tabular
  data display (e.g., order items). Properties: configurable
  column list where each column is a selectable base field
  component (name, price, quantity, subtotal), show/hide toggle
  per column, drag-to-reorder columns. The preview MUST display
  mock sample data for design-time visualization.

- **FR-009c**: System MUST support **KVList** fields — an ordered
  list of KV components for displaying multiple key-value pairs
  as a group. Properties: ordered list of KV sub-items, each with
  its own label and value key. The preview MUST display mock data
  for all sub-items.

#### Parameter Injection

- **FR-022a**: System MUST maintain a centralized mock data source
  (`mockDataSources`) mapping data keys to realistic sample values
  for design-time preview. Keys MUST include: `transactionNo`,
  `orderTime`, `totalAmount`, `paymentMethod`, `tableNo`,
  `guestCount`, `cashier`, `orderNo`, `phone`, `remark`,
  `storeName`, `storeAddress`, and other common receipt data fields.

- **FR-022b**: Fields with a `valueKey` property (KV, MaskedKV,
  QRCode) MUST resolve their display value from the mock data
  source during design-time preview. If no matching key is found,
  the raw key string or a placeholder MUST be displayed.

- **FR-022c**: The `generatePrintHTML` function MUST accept an
  optional `data` parameter (`FieldValueData`) for injecting real
  business data at export/print time. When provided, real data
  values MUST take precedence over mock data values.

- **FR-022d**: MaskedKV fields MUST implement a masking algorithm
  that preserves the first 3 and last 4 characters of a value,
  replacing middle characters with `*` (e.g., "13812341234" →
  "138****1234"). Values shorter than 8 characters MUST be
  displayed as-is when masking is enabled.

#### Business Field Component Layer

- **FR-038**: System MUST maintain a business field template
  registry (`business-fields.ts`) that defines pre-configured
  business-specific fields. Each entry specifies a unique `key`,
  display `label`, base component `type`, business `group`, and
  `defaultProps` appropriate for that business scenario.

- **FR-038a**: The field library MUST display business field
  components organized into the following groups:
  - **基础信息**: 票据名称(TEXT), 店铺名称(TEXT), 桌号(KV),
    预定人电话(MaskedKV), 预定人姓名(MaskedKV), 人数(KV),
    类型(KV), 结账时间(KV), 收银员(KV), 会员(MaskedKV),
    单号(KV), 开台备注(KV), 订单来源(KV)
  - **菜品信息**: 菜品(Table), 菜品备注(KV), 数量合计(KV),
    订单价格(KVList), 已退菜品(Table)
  - **结算信息**: 应付信息(KVList), 支付信息(KVList),
    挂账详情(KVList)
  - **底栏**: 下单人(KV), 下单时间(KV), 打印人(KV),
    打印时间(KV), 发票二维码(QRCode), 门店地址(KV),
    门店电话(KV), 订单详情二维码(QRCode)
  - **其他**: 分割线(Divider), 自定义文字(TEXT),
    自定义图片(Image)

- **FR-038b**: Dragging a business field from the library into
  the preview MUST create a new field with the base type and
  pre-configured `defaultProps` from the business field definition.
  Users can then customize properties via the property editor.

- **FR-038c**: Double-clicking a business field in the library
  MUST add it to the end of the current layout with its default
  properties.

- **FR-038d**: Developers MUST be able to extend the business
  field registry by adding new entries to `business-fields.ts`
  without modifying any rendering or editor components. The base
  component types provide the rendering engine; business fields
  only provide configuration.

#### Inline Row Layout

- **FR-039**: System MUST support placing multiple field components
  on the same horizontal row. Fields sharing a row are rendered
  side-by-side using flex layout.

- **FR-039a**: Users MUST be able to drag a field onto an existing
  field's left half to insert it before that field on the same
  row, or onto the right half to insert it after. A vertical blue
  dashed guide line MUST appear at the horizontal insertion point.
  This applies to ALL rows regardless of how many fields they
  currently contain — including single-field rows. When the
  cursor is vertically within a field's bounds AND horizontally
  to the left or right of its midpoint, the system MUST show a
  vertical guide line and treat the drop as a same-row insertion.

- **FR-039b**: Users MUST be able to drag a field from one row to
  another row. When dragging between rows, a horizontal guide
  line (as in FR-011) indicates the target row position.

- **FR-039c**: Each `LayoutItem` MUST have an optional `rowId`
  property. Items sharing the same `rowId` are rendered on the
  same row. Items without a `rowId` occupy a full row alone.
  This is backward-compatible with existing templates.

- **FR-039d**: When multiple fields are on the same row, the row
  MUST render as a flex container (`display: flex`). Each field
  occupies a flex child with proportional width.

- **FR-039e**: The exported HTML MUST reflect the same row layout:
  fields sharing a row MUST be wrapped in a `<div
  style="display:flex;">` container, each field in a `<div
  style="flex:N;">` child.

- **FR-039f**: Dragging a field out of a multi-field row (to make
  it a standalone row or join another row) MUST be supported. If
  a field is the last one in its row after removal, the row
  container is dissolved and the remaining field becomes standalone.

#### Width Ratio

- **FR-040**: Each field component MUST have a `widthRatio`
  property (default: 1) that controls its proportional width
  when sharing a row with other fields.

- **FR-040a**: When fields on the same row all have
  `widthRatio: 1`, they MUST split the row width equally (e.g.,
  2 fields → 50% each, 3 fields → 33.3% each).

- **FR-040b**: Users MUST be able to customize `widthRatio` via
  the property editor panel. The property MUST be a positive
  number (minimum 0.5, step 0.5). Example: `widthRatio: 2`
  alongside `widthRatio: 1` means the first field takes 2/3 of
  the row width.

- **FR-040c**: `widthRatio` only takes effect when the field is
  on a row with other fields. For standalone rows, the field
  always occupies the full width.

#### Paper Size Configuration

Paper size configuration has two layers: **fixed presets** and
**system paper names**.

##### Layer 1: Fixed Presets (hardcoded, environment-independent)

- **FR-041**: System MUST provide fixed paper presets that do not
  vary across user environments.

- **FR-041a**: Receipt presets MUST include: 58mm, 76mm, 80mm,
  and custom width. Receipt height is unlimited — determined by
  content at print time. Height input MUST be hidden for receipt
  presets.

- **FR-041b**: Standard presets MUST include: A4 (210×297mm),
  A5 (148×210mm), 三等分 (241×93mm), and custom size. Custom
  size uses `CreateCustomPage` to register in the OS. Standard
  presets display both width and height.

- **FR-041c**: The preset selector MUST categorize presets into
  two groups: "小票（宽度固定，高度不限）" and "标准纸张（固定尺寸）".

##### Layer 2: System Paper Names (user-environment-specific)

- **FR-041d**: System MUST allow users to select a printer and
  then retrieve the list of paper names supported by that
  printer from the operating system. Users select a paper name
  from this list to set the paper size, bypassing fixed presets.

- **FR-041e**: When a system paper name is selected, the print
  settings MUST call `SET_PRINT_PAGESIZE(orient, 0, 0, name)`
  with width=0 and height=0, letting CLODOP resolve dimensions
  from the OS paper definition.

- **FR-041f**: The system paper name selector MUST only appear
  when the user selects the "自定义纸张大小" standard preset.
  Selecting a system paper name overrides custom width/height.

#### Drag-and-Drop Interaction

- **FR-010**: Users MUST be able to drag fields from the left
  library into the center preview area.
- **FR-011**: During drag from library to preview, a blue dashed
  horizontal guide line MUST appear at the vertical insertion
  position (between rows, at top, or at bottom). The guide line
  MUST be 2px thick, blue, dashed, 80% of the preview area width,
  and horizontally centered. When the cursor is over the left or
  right half of an existing field, a vertical blue dashed guide
  line MUST appear at the horizontal insertion point within that
  row, indicating the field will be placed on the same row.
- **FR-011a**: When the cursor hovers over a component during drag,
  the guide line MUST appear above the component if the cursor is
  in its upper half, or below if in its lower half. When between
  components, the line appears at the nearest gap.
- **FR-012**: On drop, the new field MUST be inserted at the
  position indicated by the guide line.
- **FR-013**: Users MUST be able to drag existing fields within
  the preview area to reorder them vertically.
- **FR-014**: During in-preview reorder drag, the same blue dashed
  guide line (as defined in FR-011) MUST indicate the new position,
  using the same upper/lower half detection logic.
- **FR-015**: Dropping a field outside a valid insertion zone MUST
  cancel the drag operation with no side effects.

#### Property Editing

- **FR-016**: Clicking a field in the preview MUST select it and
  display its editable properties in the right panel.
- **FR-017**: Changes to properties in the right panel MUST be
  reflected in the preview immediately (real-time update).
- **FR-018**: Clicking on an empty area in the preview MUST
  deselect the current field and clear the property panel.

#### Print Output

- **FR-019**: System MUST generate a pure native HTML string as a
  single `<div>` container with all styles as inline `style`
  attributes. The output MUST NOT include `<!DOCTYPE>`, `<html>`,
  `<head>`, or `<body>` tags.
- **FR-020**: The generated HTML MUST NOT contain `<style>` tags,
  `class` attributes, or references to external resources.
- **FR-021**: The generated HTML MUST be directly consumable by
  CLODOP's `ADD_PRINT_HTML` method without preprocessing.
- **FR-021a**: All inline styles MUST use px units for font size
  and margins; colors MUST use hexadecimal (e.g., `#ff0000`) or
  `rgb()` format. Color selection for fields is limited to black
  (`#000000`) and red (`#ff0000`) for monochrome thermal printer
  compatibility.

#### Print Settings

- **FR-028**: System MUST provide a print settings panel as a
  collapsible accordion section below the receipt preview area
  in the center column. It MUST be collapsed by default.
- **FR-029**: System MUST provide a printer selection dropdown
  (`<select>`) populated by calling CLODOP's `GET_PRINTER_COUNT()`
  and iterating with `GET_PRINTER_NAME(i)`. A "Refresh Printers"
  button MUST be provided to reload the list. The printer list
  MUST be loaded on user action (not on page mount) to avoid
  errors when CLODOP is not yet available.
- **FR-030**: System MUST provide a single "Print Preview" button
  that calls `LODOP.PREVIEW()`. A checkbox toggle labeled "Remote
  Preview" MUST be provided next to the button; when checked,
  the button calls `LODOP.PREVIEW(1)` instead.
- **FR-031**: System MUST provide a "Print" button that calls
  `LODOP.PRINT()` or `LODOP.PRINTA()` to send the job directly
  to the selected printer.
- **FR-032**: System MUST provide paper size configuration with
  predefined options (e.g., "58mm×50mm", "80mm×100mm",
  "80mm×150mm") and support custom dimensions in mm. The setting
  MUST be applied via `LODOP.SET_PRINT_PAGESIZE(intOrient,
  intPageWidth, intPageHeight, strPageName)`.
- **FR-033**: System MUST provide print direction selection:
  Portrait (0) or Landscape (1).
- **FR-034**: System MUST provide margin settings for top, bottom,
  left, and right edges (in mm). These margins MUST be applied
  when calling `ADD_PRINT_HTM()`.
- **FR-035**: System MUST provide a numeric input for print copies
  (minimum 1).
- **FR-036**: [FUTURE] System SHOULD support additional printer
  capabilities (e.g., duplex printing) when detected from the
  selected printer. Deferred to a future iteration — not required
  for v1.
- **FR-037**: The print content builder MUST convert the template
  `LayoutItem[]` array into a CLODOP print task using
  `ADD_PRINT_HTM()`, applying configured margins, paper size,
  direction, and copies. Image fields using base64 MUST be
  rendered as `<img src="data:image/...;base64,...">` in the
  HTML passed to CLODOP.

#### Data Persistence

- **FR-022**: Template data MUST be automatically saved to the
  browser's localStorage as JSON.
- **FR-023**: On page load, the system MUST restore the previously
  active template from localStorage.
- **FR-024**: System MUST support creating new templates.
- **FR-025**: System MUST support renaming templates.
- **FR-026**: System MUST support deleting templates.
- **FR-027**: System MUST support switching between multiple
  templates.

### Key Entities

- **Template**: A named receipt design configuration. Contains a
  list of fields in order, global settings (receipt width), print
  settings (printer, paper size, direction, margins, copies), and
  metadata (name, creation date, last modified date).
- **Field**: A single element on the receipt. Has a type (text,
  kv, maskedKv, divider, image, qrcode, table, kvList), a
  position in the template's field order, and type-specific
  configuration properties.
- **Business Field Definition**: A pre-configured field template
  for a specific business scenario. Contains a unique `key`,
  display `label`, base component `type`, business `group`
  category, and `defaultProps` with business-appropriate values.
  Stored in `business-fields.ts` as a developer-facing registry.
  Users interact with business fields by name (e.g., "桌号",
  "预定人电话"), not by base type.
- **Base Component Types** (developer-facing, not exposed to
  users): TEXT, KV, MaskedKV, Divider, Image, QRCode, Table,
  KVList. These provide the rendering engine; business fields
  provide the configuration.
- **TEXT Field**: Static text with styling (content, fontSize,
  align, bold, inverseColor, color).
- **KV Field**: Key-Value display with data binding. Has a label
  (key) and a valueKey that maps to a data source. Displays mock
  data during design, real data at print time.
- **MaskedKV Field**: Extension of KV with a masked toggle.
  When enabled, partially hides the value (e.g., phone numbers).
- **QRCode Field**: Displays a QR code. Has a size setting and
  a contentKey that binds to data source for QR content.
- **Table Field**: Configurable table with selectable columns.
  Each column is a base field component with show/hide and
  drag-to-reorder. Populated with mock data for preview.
- **KVList Field**: An ordered list of KV sub-items for
  displaying multiple key-value pairs as a group.
- **Mock Data Sources**: A centralized map of data keys to
  realistic sample values used during design-time preview.
- **FieldValueData**: A record of data key → value mappings
  injected at export/print time to replace mock data.
- **Property Schema**: Defines which properties are available for
  each field type, their data types, default values, and
  constraints (min/max values, allowed options).
- **Print Settings**: Printer selection, paper size (width/height
  in mm), print direction (portrait/landscape), margins (top/
  bottom/left/right in mm), and copy count. Embedded in each
  `ReceiptTemplate` as a `printSettings` object.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can design a complete receipt (5+ fields) in
  under 3 minutes.
- **SC-002**: The exported HTML contains zero `<style>` tags, zero
  `class` attributes, and zero external resource references when
  inspected.
- **SC-003**: The exported HTML renders identically in CLODOP's
  preview as it appears in the designer's preview panel.
- **SC-004**: Templates persist across browser sessions — closing
  and reopening the browser restores all templates without data
  loss.
- **SC-005**: Drag-and-drop insertion with guide line feedback
  responds within 50ms of cursor movement (no perceptible lag).
- **SC-006**: Property changes are reflected in the preview within
  100ms of the user input (real-time feel).
- **SC-007**: Printer list loads within 2 seconds of clicking
  "Refresh Printers" when CLODOP is available.
- **SC-008**: Print preview correctly applies paper size, direction,
  and margins as configured in the print settings panel.
- **SC-009**: KV and MaskedKV fields display realistic mock data
  (not "***" or placeholder text) during design-time preview.
- **SC-010**: MaskedKV fields correctly mask values (e.g., phone
  "13812341234" → "138****1234") when masking is enabled.
- **SC-011**: The field library displays 30+ business-specific
  fields organized by category (基础信息, 菜品信息, 结算信息,
  底栏, 其他). Users never see raw base component types.
- **SC-012**: Dragging a business field into the preview creates
  a fully configured field with business-appropriate defaults;
  no additional configuration is needed for basic use.

## Assumptions

- This is a desktop-only application; mobile and tablet layouts
  are out of scope.
- The default receipt width is 80mm (standard thermal printer),
  configurable per template.
- The CLODOP library is available in the deployment environment
  and is loaded externally — this product does not bundle CLODOP.
  The system MUST gracefully handle the case where CLODOP is not
  available (e.g., show a fallback message instead of crashing).
- Image fields support both URL and base64-encoded image sources;
  users are responsible for providing valid image data.
- The field library presents business-specific field components
  (e.g., "桌号", "菜品", "应付信息") organized by category.
  Base component types (TEXT, KV, Table, etc.) are implementation
  details hidden from users. Developers extend the system by
  adding entries to the business field registry.
- Table and KVList fields are pre-populated with fixed mock sample
  data for design preview purposes; actual order data is injected
  at print time by the host application. No backend or API
  integration in this version.
- No backend or user authentication is required — this is a
  client-side-only tool.
- Browser support targets modern Chromium-based browsers (Chrome,
  Edge) as CLODOP typically runs in these environments.
