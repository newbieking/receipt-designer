---
name: implementation-plan-from-tech-choices
description: >
  Generate a structured implementation plan from user-provided technical
  choices, validating against project constitution, producing research
  decisions, data model, contracts, and quickstart guide.
source: auto-skill
extracted_at: '2026-06-14T06:12:44.471Z'
---

# Generating an Implementation Plan from Technical Choices

## When to Use

When the user provides specific technology decisions (framework, state
management, libraries, data models, component architecture) and you
need to produce a structured implementation plan with design artifacts.

## Prerequisites

- Feature spec (`spec.md`) must exist and be validated
- Constitution (`constitution.md`) must exist
- Plan template must be available (via setup script or direct copy)

## Procedure

### 1. Parse User's Technical Choices

Extract from the user's input:

| Category              | Look For                                            |
|-----------------------|-----------------------------------------------------|
| Framework/Runtime     | Vue, React, Node, etc. with version                 |
| Language              | TypeScript, JavaScript, with strictness settings    |
| State Management      | Pinia, Redux, Zustand, etc.                         |
| Styling Approach      | CSS framework, utility-first, CSS-in-JS             |
| Data Model            | TypeScript interfaces, entity definitions           |
| Component Architecture| Component hierarchy, naming conventions             |
| Testing Strategy      | Test runner, testing library, coverage expectations |
| Key Functions/Methods | Core deliverables with signatures                   |
| Storage/Persistence   | localStorage, database, API                         |

If the user provides two versions of a choice, use the **last** one.

### 2. Fill Technical Context Section

Map parsed choices to the plan template's Technical Context fields:

| Template Field        | Source                                          |
|-----------------------|-------------------------------------------------|
| Language/Version      | User's language + version choice                |
| Primary Dependencies  | Framework + key libraries                       |
| Storage               | Persistence mechanism                           |
| Testing               | Test runner + library                           |
| Target Platform       | Derive from context (desktop web, mobile, etc.) |
| Project Type          | Derive from inputs (web-app, library, CLI)      |
| Performance Goals     | From spec success criteria or user input        |
| Constraints           | From constitution + user constraints            |
| Scale/Scope           | From spec (users, screens, entity count)        |

No field should remain as "NEEDS CLARIFICATION" if the user or spec
provided the information. Only leave unknowns that are genuinely
unresolved.

### 3. Constitution Check

Load the constitution and evaluate each principle:

| Check                           | Method                                      |
|---------------------------------|---------------------------------------------|
| Technology Stack alignment      | Compare user's choices vs constitution      |
| Output constraints compliance   | Verify core deliverable meets constraints   |
| Data persistence compliance     | Check storage approach matches constitution |
| Interaction requirements        | Verify drag/drop or UX approach matches     |
| Quality baseline                | Confirm testing + type checking approach    |

**Handling deviations**: If the user chose something different from the
constitution (e.g., UnoCSS instead of Tailwind), document it as a
"justified deviation" in the Complexity Tracking table. The deviation
is acceptable if:
- It serves the same purpose as the constitution's requirement
- It doesn't violate any NON-NEGOTIABLE principles
- The rationale is documented

### 4. Phase 0: Research Decisions

For each technology choice, document:

```markdown
## Decision N: [Topic]

**Decision**: [What was chosen]
**Rationale**: [Why chosen — 2-3 sentences]
**Alternatives considered**:
- **[Alternative 1]**: [Why rejected]
- **[Alternative 2]**: [Why rejected]
```

Common research topics:
- Drag-and-drop implementation approach
- State management pattern
- CSS/styling strategy
- Core deliverable generation strategy
- Testing strategy
- Component/extension registration pattern

**Rule**: Every decision MUST have at least 2 alternatives considered.
If the user specified the choice, the rationale should explain why it
fits the project; alternatives should mention what else exists.

### 5. Phase 1: Data Model

Extract entities from the spec and user's data model choices:

1. **Entity definitions** — name, fields, types, constraints
2. **Relationships** — 1:1, 1:N, N:M with cardinality
3. **Property schemas** — per entity type, with defaults and validation
4. **State transitions** — lifecycle diagrams using text art
5. **Storage schema** — how entities serialize to the persistence layer

Format tables with: Field | Type | Description | Constraints

For TypeScript projects, include interface snippets where they add
clarity beyond the table.

### 6. Phase 1: Contracts

Identify the project's primary output contracts:

| Project Type        | Primary Contract                              |
|---------------------|-----------------------------------------------|
| Web service         | API endpoint schemas                          |
| Library             | Public function signatures + return types     |
| CLI tool            | Command schema + output format                |
| Desktop/web app     | Core output format (e.g., generated HTML)     |

For each contract, document:
- Function/type signature
- Output format specification with examples
- Constraints (what MUST/MUST NOT appear)
- Validation rules (automated checks)

### 7. Phase 1: Quickstart Guide

Write validation scenarios that prove the feature works:

1. **Setup** — prerequisites and install commands
2. **Core scenario** — the most important validation (e.g., HTML output purity)
3. **Component scenarios** — one per major subsystem
4. **Integration scenario** — end-to-end manual verification
5. **Build/type check** — commands to verify quality gates

Each scenario should have:
- A clear goal statement
- The command(s) to run
- Expected outcomes (pass/fail criteria)

### 8. Phase 1: Project Structure

Define the source code directory tree:

- Group by **concern** (components, stores, utils, types)
- Match component architecture to the user's choices
- Include test files mirroring the source structure
- Document the structure decision with rationale

### 9. Update Agent Context

Update the project's agent context file (e.g., `QWEN.md`, `CLAUDE.md`)
between the `<!-- SPECKIT START -->` and `<!-- SPECKIT END -->` markers
to reference the plan and generated artifacts.

### 10. Post-Design Constitution Re-Check

Re-evaluate the constitution check after design artifacts are complete.
Verify that the data model, contracts, and quickstart all align with
the constitution's principles.

## Key Patterns

### Justified Deviations

When the user's choice differs from the constitution:

```markdown
| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| UnoCSS instead of Tailwind | User chose UnoCSS for performance | Both serve same purpose; constitution allows utility CSS |
```

### Contract Selection

Not every project needs all contract types. Choose based on:
- **Has external API?** → API contracts
- **Generates output?** → Output format contract
- **Is a library?** → Public interface contract
- **Purely internal?** → Skip contracts, focus on data model

### Research Scope

Keep research focused on decisions that:
- Affect architecture (component structure, state management)
- Have meaningful alternatives (not "use the obvious choice")
- Impact the constitution check (deviations need justification)

Skip research for:
- Obvious tooling choices (e.g., Vite for Vue 3)
- Well-established patterns with no project-specific nuance

## Anti-Patterns

- ❌ Leaving Technical Context fields as "NEEDS CLARIFICATION" when
  the user already provided the information
- ❌ Skipping constitution check because "the user chose everything"
  (the user's choices still need validation)
- ❌ Writing research decisions as "User wanted X, so we use X" —
  explain WHY X fits and what alternatives exist
- ❌ Generating contracts for internal-only components with no
  external interface
- ❌ Duplicating the full spec in the quickstart — reference it
  instead
- ❌ Forgetting to update the agent context file with plan references
