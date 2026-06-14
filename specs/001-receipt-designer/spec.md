# Feature Specification: Receipt Designer

**Feature Branch**: `001-receipt-designer`

**Created**: 2026-06-14

**Status**: Draft

**Input**: User description: "开发一个面向餐饮商家的“小票设计器”，功能如下：【页面布局】左侧：可拖拽字段库（按类型分组）；中间：小票实时预览区（垂直布局，每个组件占一行）；右侧：属性编辑面板（根据选中的组件动态变化）。【字段类型及属性】1. 可编辑内容和布局样式 2. 仅可编辑布局样式 3. 仅可选择展示/隐藏 4. 图片字段 5. 商品列表区块。【拖拽交互】蓝色虚线指引线指示插入位置。【打印输出约束】纯原生HTML字符串+行内样式，供CLODOP调用。【数据存储】localStorage自动保存，支持多模板。【右侧属性面板】点击字段显示属性，实时更新预览。"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Design a Receipt from Scratch (Priority: P1)

A restaurant owner opens the receipt designer for the first time.
They see a three-panel layout: a field library on the left, a live
receipt preview in the center, and an empty property panel on the
right. They drag the "Store Name" field from the library into the
preview area, see a blue dashed guide line indicating the insertion
position, and drop it. The field appears in the preview. They click
the field, edit the store name text, change the font size and
alignment in the property panel, and see the preview update in
real time. They continue adding fields (divider line, order time,
payment amount, item list) until the receipt layout matches their
needs.

**Why this priority**: This is the core value proposition — without
the ability to design a receipt by dragging and configuring fields,
the product has no purpose.

**Independent Test**: Can be fully tested by opening the designer,
dragging at least one field of each type into the preview,
configuring its properties, and verifying the preview reflects
the changes.

**Acceptance Scenarios**:

1. **Given** the designer is open with a default preview, **When**
   the user drags a "Store Name" field from the left library and
   drops it in the preview area, **Then** the field appears at the
   dropped position with default styling.
2. **Given** a field is placed in the preview, **When** the user
   clicks the field, **Then** the right panel displays all editable
   properties for that field type.
3. **Given** the property panel is showing for a text field, **When**
   the user changes the font size, **Then** the preview immediately
   reflects the new font size.
4. **Given** the user drags a field over the preview area, **When**
   the cursor is between two existing fields, **Then** a blue dashed
   horizontal guide line appears at the potential insertion position.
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

### User Story 3 - Configure the Item List Block (Priority: P2)

The restaurant owner adds a "Product List" block to the receipt.
This is a special field that represents the order items table. In
the property panel, they see a list of sub-fields (product name,
unit price, quantity, subtotal) with toggles to show/hide each
and drag handles to reorder them. They hide "subtotal" and move
"quantity" above "unit price". The preview shows the item list
with the configured columns in the chosen order.

**Why this priority**: The item list is the most complex field type
and is essential for restaurant receipts, but it builds on the
core drag-and-drop and property editing from P1 stories.

**Independent Test**: Can be tested by adding an item list block,
toggling sub-field visibility, reordering sub-fields, and
verifying the preview matches the configuration.

**Acceptance Scenarios**:

1. **Given** an item list block is in the preview, **When** the user
   clicks it, **Then** the property panel shows sub-field
   configuration with show/hide toggles and drag handles.
2. **Given** the item list shows product name, unit price, quantity,
   and subtotal, **When** the user toggles subtotal off, **Then**
   the subtotal column disappears from the preview.
3. **Given** the item list sub-fields are in default order, **When**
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
attributes, and no external dependencies. The generated HTML is
passed to the CLODOP printing library for preview and printing.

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
- What happens when the user tries to add a duplicate of a
  non-repeatable field (e.g., a second store name)? → The system
  allows it (fields can be repeated unless explicitly restricted).
- What happens when localStorage is full or unavailable? → The
  system shows an error notification; the user can still design
  but cannot save until storage is freed.
- What happens when the user pastes a very long text into a text
  field? → The text wraps within the receipt width constraints.
- What happens when an image URL is invalid or unreachable? → The
  preview shows a placeholder; the exported HTML includes the URL
  as-is.
- What happens when the user opens the designer on a mobile
  device? → The three-panel layout does not adapt to mobile; this
  is a desktop-only tool.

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
- **FR-002**: The left panel MUST group available fields by type
  (editable content, layout-only, toggle-only, images, item list).
- **FR-003**: The center panel MUST display a live preview of the
  receipt as it will appear when printed, using vertical layout
  where each component occupies one row.
- **FR-004**: The right panel MUST be empty when no field is
  selected and MUST dynamically display properties for the
  currently selected field.

#### Field Types and Properties

- **FR-005**: System MUST support "editable content" fields (e.g.,
  store name, custom notes) with properties: text content, font
  size, color, alignment, bold, and margin.
- **FR-006**: System MUST support "layout-only" fields (e.g.,
  divider line) with properties: line width, color, top margin,
  and bottom margin.
- **FR-007**: System MUST support "toggle-only" fields (e.g.,
  transaction number, payment amount, order time) with a single
  property: visible/hidden toggle.
- **FR-008**: System MUST support "image" fields (e.g., store logo)
  with properties: image source (URL or base64), width, and height.
  In the exported HTML, images MUST use `<img src="...">` with
  inline `width` and `height` styles.
- **FR-009**: System MUST support an "item list" block with
  configurable sub-fields (product name, unit price, quantity,
  subtotal), each with show/hide toggle, and support drag-to-reorder
  for sub-field ordering. The preview MUST display mock sample data
  (fixed dishes) for design-time visualization.

#### Drag-and-Drop Interaction

- **FR-010**: Users MUST be able to drag fields from the left
  library into the center preview area.
- **FR-011**: During drag from library to preview, a blue dashed
  horizontal guide line MUST appear at the vertical insertion
  position (between rows, at top, or at bottom). The guide line
  MUST be 2px thick, blue, dashed, 80% of the preview area width,
  and horizontally centered.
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
  `rgb()` format.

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
  divider, toggle, image, item list), a position in the template's
  field order, and type-specific configuration properties.
- **Item List Block**: A special field type containing an ordered
  list of sub-fields. Each sub-field has a type (product name,
  unit price, quantity, subtotal), a visibility toggle, and a
  position within the block.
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
- The item list block is pre-populated with fixed mock sample data
  (e.g., 3-5 dishes with name, price, quantity) for design preview
  purposes; actual order data is injected at print time by the
  host application. No backend or API integration in this version.
- No backend or user authentication is required — this is a
  client-side-only tool.
- Browser support targets modern Chromium-based browsers (Chrome,
  Edge) as CLODOP typically runs in these environments.
