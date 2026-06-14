---
name: spec-expansion
description: >
  Add entirely new feature requirements (user stories, FRs, entities, success
  criteria) to an existing spec — distinct from clarification, which resolves
  ambiguity in existing requirements. Used when the user introduces new
  functional areas after the spec is already complete.
source: auto-skill
extracted_at: '2026-06-14T07:34:50.276Z'
---

# Expanding an Existing Spec with New Feature Requirements

## When to Use

When the spec is already complete (possibly even implemented) and the
user wants to add a **new functional area** — not clarify existing
requirements, but introduce entirely new capabilities. Examples:

- Adding a "print settings panel" to a receipt designer
- Adding "user authentication" to an existing feature
- Adding "export to PDF" alongside existing "export to HTML"

This is distinct from:
- **Clarification** (`spec-clarification-integration`): Resolves
  ambiguity in existing requirements
- **Amendment**: Fixes errors or updates existing requirements
- **Constitution update**: Changes governance principles

## Core Principle

New feature requirements MUST integrate into the existing spec
structure without breaking or renumbering existing requirements.
Use **append** semantics: new FRs get the next available numbers,
new user stories get the next priority slot, new entities are added
to the existing list.

## Procedure

### 1. Load the Current Spec

Read the full spec. Build an internal index:
- Last FR number (e.g., FR-027 → next is FR-028)
- Last SC number (e.g., SC-006 → next is SC-007)
- Number of user stories (e.g., 5 → next is US6)
- Existing entities list
- Existing assumptions list

### 2. Parse the User's New Requirements

Extract from the user's input:
- **New functional area** name and scope
- **Specific capabilities** (what the feature does)
- **API/integration details** (if external systems involved)
- **Configuration options** (settings, parameters)
- **UI placement** (where in the existing layout)

### 3. Add a New User Story

Create a new user story section after the existing ones:

```markdown
### User Story N - [Title] (Priority: P?)
```

Priority guidelines:
- If the new feature is critical to the product's core value → P1
- If it's important but depends on existing features → P2
- If it's nice-to-have or polish → P3

Include:
- **Narrative**: Who does what and why
- **Why this priority**: Rationale
- **Independent Test**: How to verify standalone
- **Acceptance Scenarios**: Given/When/Then for each key behavior

### 4. Add New Functional Requirements

Add a new subsection under `### Functional Requirements`:

```markdown
#### [Feature Area Name]

- **FR-xxx**: [Requirement using MUST/SHOULD language]
- **FR-xxx+1**: [Next requirement]
```

Rules:
- Use the next available FR numbers (never renumber existing)
- Use MUST for non-negotiable requirements, SHOULD for preferences
- Each requirement must be testable and unambiguous
- Reference external APIs by name (e.g., CLODOP's `SET_PRINT_PAGESIZE()`)
- Group related requirements under a descriptive subsection heading

### 5. Add New Key Entity (if applicable)

If the new feature introduces a new data entity, add it to the
`### Key Entities` section:

```markdown
- **[Entity Name]**: [What it represents, key attributes]
```

### 6. Add New Success Criteria

Add new SC items after the existing ones:

```markdown
- **SC-xxx**: [Measurable, technology-agnostic outcome]
```

Rules:
- Must be measurable (specific time, count, or boolean check)
- Must be technology-agnostic (no framework/tool names)
- Must be verifiable without knowing implementation details

### 7. Update Assumptions

Add or modify assumptions related to the new feature:

```markdown
- [New assumption about the feature's scope or constraints]
```

If the new feature depends on an external system, update the
existing assumption about that system (e.g., adding graceful
fallback behavior).

### 8. Add Clarification Session

If the user provided specific answers about the new feature,
add a new clarification session:

```markdown
### Session YYYY-MM-DD ([Feature Name])

- Q: [Question] → A: [Answer]
```

### 9. Update Edge Cases

Add new edge cases related to the new feature:

```markdown
- What happens when [boundary condition]? → [Expected behavior]
```

### 10. Consistency Check

After all additions, scan for:

| Check | What to Look For |
|-------|------------------|
| FR numbering | New FRs use next available numbers, no gaps or duplicates |
| Cross-references | New FRs reference existing FRs where they depend on them |
| Entity consistency | New entity attributes match FR property definitions |
| Assumption alignment | New assumptions don't contradict existing ones |
| Acceptance scenario coverage | Each new FR has at least one acceptance scenario |

### 11. Report

Output:
- Number of new user stories added
- Number of new FRs added (with range, e.g., FR-028–FR-037)
- Number of new SCs added
- New entities added
- Sections modified (list)
- Any existing items that need updating due to the new feature

## Key Patterns

### Subsection Headings for New Feature Areas

When adding FRs for a new feature area, create a descriptive
subsection heading:

```markdown
#### Print Settings

- **FR-028**: System MUST provide...
- **FR-029**: System MUST provide...
```

This keeps the requirements organized and makes it easy to find
all requirements for a specific feature area.

### External API References

When the new feature integrates with an external API (e.g., CLODOP),
reference the API methods by name in the FRs:

```markdown
- **FR-032**: Paper size MUST be applied via
  `LODOP.SET_PRINT_PAGESIZE(intOrient, intPageWidth,
  intPageHeight, strPageName)`.
```

This makes the requirements precise and implementable without
guessing which API to use.

### Graceful Degradation

When the new feature depends on an external system that may not
be available, add:
1. An FR for graceful fallback behavior
2. An assumption about the external system's availability
3. An edge case for when the system is unavailable

### Priority Assignment for New Features

| Relationship to Existing Features | Priority |
|-----------------------------------|----------|
| Core value proposition extension | P1 |
| Important but depends on existing features | P2 |
| Polish or nice-to-have | P3 |

## Anti-Patterns

- ❌ Renumbering existing FRs to "make room" for new ones
  (causes cascading changes in tasks, tests, and references)
- ❌ Adding new requirements without acceptance scenarios
  (creates untestable requirements)
- ❌ Mixing new feature requirements with existing FR sections
  (breaks organizational structure)
- ❌ Forgetting to update assumptions when adding external
  dependencies
- ❌ Adding new entities without updating the Key Entities section
- ❌ Creating new SCs that duplicate existing ones with slight
  wording changes

## Cascading Updates

After expanding the spec, these artifacts MUST also be updated:

| Artifact | What to Update |
|----------|---------------|
| `plan.md` | Add new component paths, composable paths, research decisions |
| `data-model.md` | Add new entities or fields to existing entities |
| `contracts/` | Add new output/API contracts for the new feature |
| `quickstart.md` | Add new validation scenarios |
| `tasks.md` | Append new tasks with next available IDs (never renumber) |

See `incremental-feature-implementation` skill for the full
end-to-end workflow.
