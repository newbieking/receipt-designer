<!--
  Sync Impact Report
  ==================
  Version change: (none) → 1.0.0
  Modified principles: N/A (initial creation)
  Added sections:
    - Principle 1: Technology Stack
    - Principle 2: Pure HTML Output
    - Principle 3: Local Data Persistence
    - Principle 4: Drag-and-Drop Interaction
    - Principle 5: Quality Baseline
    - Additional Constraints: Print & Styling Rules
    - Development Workflow: Quality Gates
    - Governance
  Removed sections: N/A
  Templates requiring updates:
    - .specify/templates/plan-template.md ✅ no changes needed
      (Constitution Check section is generic, will resolve dynamically)
    - .specify/templates/spec-template.md ✅ no changes needed
      (generic placeholders remain valid)
    - .specify/templates/tasks-template.md ✅ no changes needed
      (phase structure compatible with project needs)
  Follow-up TODOs: None
-->

# Receipt Designer Constitution

## Core Principles

### I. Technology Stack

The project MUST use Vue 3 (Composition API) + TypeScript as the
primary application framework. Tailwind CSS MAY be used exclusively
for styling within the development tool / designer UI. The final
printed receipt HTML MUST NOT contain any Tailwind-generated classes,
utility styles, or CSS framework artifacts.

**Rationale**: Vue 3 + TypeScript provides type safety and reactivity.
Tailwind accelerates designer UI development but must not leak into
the print output consumed by CLODOP.

### II. Pure HTML Output (NON-NEGOTIABLE)

All user-designed receipts MUST be serialized as a **pure native HTML
string with inline styles only**. The output string:

- MUST NOT contain `<style>` tags or `<link>` stylesheet references.
- MUST NOT contain `class` attributes relying on external CSS.
- MUST NOT depend on any JavaScript, framework runtime, or external
  resource at print time.
- MUST be directly consumable by the CLODOP printing library via
  `LODOP.ADD_PRINT_HTM(...)` or equivalent API.

**Rationale**: CLODOP renders raw HTML fragments in an embedded
browser engine with no external resource loading. Any dependency
on stylesheets or scripts will produce blank or broken prints.

### III. Local Data Persistence

All receipt template data MUST be persisted using the browser's
`localStorage` API. The serialization format MUST be JSON.

- Template CRUD operations MUST read/write through a single
  abstraction layer (e.g., a composable or service module).
- The stored JSON schema MUST be versioned so that future migrations
  can detect and upgrade older formats.

**Rationale**: This is a client-side tool with no backend. localStorage
provides zero-config persistence, and JSON is universally parseable.

### IV. Drag-and-Drop Interaction

The designer UI MUST support dragging fields from a left-side field
library panel into a center preview area. During drag operations:

- A visual **guide line** MUST appear at the valid insertion
  position within the preview area to indicate where the element
  will be dropped.
- Drop MUST be rejected when the cursor is outside valid insertion
  zones.

**Rationale**: Precise insertion feedback is essential for a layout
tool where element ordering directly affects the printed receipt.

### V. Quality Baseline (NON-NEGOTIABLE)

- All source code MUST pass `tsc --strict` with zero errors.
- Every Vue component MUST have corresponding unit tests using
  Vitest + Vue Testing Library.
- Test coverage MUST NOT regress below the threshold established at
  project inception.

**Rationale**: Strict TypeScript catches entire classes of runtime
errors at build time. Mandatory component tests protect against
UI regressions in a tool where visual correctness is critical.

## Additional Constraints: Print & Styling Rules

- The designer preview MUST faithfully mirror what CLODOP will
  render. Any style applied in the preview that cannot be expressed
  as an inline style MUST be flagged or excluded from the export.
- Receipt width MUST be configurable (default: 80mm thermal printer
  width) and respected by both the preview and exported HTML.
- Font embedding via base64 `@font-face` is permitted in the
  exported HTML only if CLODOP's target environment supports it;
  otherwise system fonts MUST be used.

## Development Workflow: Quality Gates

- No code merges without passing TypeScript strict checks and all
  unit tests green.
- New components MUST ship with tests in the same PR.
- The exported HTML output MUST be manually verified against a
  CLODOP print preview at least once per feature milestone.
- PR descriptions MUST reference which constitution principles are
  touched or verified.

## Governance

This constitution is the authoritative reference for the Receipt
Designer project. All implementation decisions, code reviews, and
architectural discussions MUST comply with the principles above.

**Amendment Procedure**:
1. Propose changes via a written amendment in a PR.
2. Amendment MUST include rationale and migration plan if breaking.
3. Version MUST be incremented per semver (MAJOR for principle
   removals/redefinitions, MINOR for new principles, PATCH for
   wording).

**Compliance Review**:
- Every PR review MUST verify adherence to applicable principles.
- Complexity or exceptions MUST be justified in the PR description.

**Version**: 1.0.1 | **Ratified**: 2026-06-14 | **Last Amended**: 2026-06-14
