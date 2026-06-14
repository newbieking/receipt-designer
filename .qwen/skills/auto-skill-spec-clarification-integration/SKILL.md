---
name: spec-clarification-integration
description: >
  Integrate structured Q&A clarifications into a feature specification,
  updating functional requirements, acceptance scenarios, assumptions,
  and edge cases — then re-validate the quality checklist.
source: auto-skill
extracted_at: '2026-06-14T06:00:04.965Z'
---

# Integrating Clarifications into a Feature Spec

## When to Use

When the user provides answers to clarification questions (either
from a `/speckit.clarify` session or directly) and you need to
update the spec file with the resolved decisions.

## Procedure

### 1. Load the Current Spec

Read the full spec file. Maintain an in-memory map of:
- All functional requirements (FR-xxx) with their current text
- All acceptance scenarios per user story
- The assumptions section
- The edge cases section

### 2. Parse the Clarification Answers

For each Q&A pair, classify the answer by domain:

| Domain                  | Primary Update Target                    |
|------------------------|------------------------------------------|
| Visual style/appearance | FR for the element type                  |
| Interaction logic       | New FR or update to existing FR          |
| Data source/mock data   | FR + Assumptions section                 |
| Output format           | FR (print output section) + acceptance scenarios |
| Units/standards         | New FR or sub-requirement (FR-xxx-a)     |
| Scope decisions         | Assumptions section                      |

### 3. Create the Clarifications Section

If a `## Clarifications` section does not exist, create it **just
before** the `## Requirements` section. Under it, create:

```markdown
### Session YYYY-MM-DD
```

using today's date. Append each answer as a bullet:

```markdown
- Q: <question> → A: <final answer>
```

Keep bullets concise — one line per Q&A. The clarifications section
is the **audit trail**; the requirements section is the **authoritative
spec**.

### 4. Update Functional Requirements

For each clarification, find the most relevant FR and update it:

**Style/visual clarifications** (e.g., guide line color, thickness):
- Append specific values to the existing FR body
- Use precise language: "2px thick, blue, dashed, 80% width"

**Interaction logic clarifications** (e.g., hover detection):
- If the existing FR covers the high-level behavior, add a new
  sub-requirement (`FR-xxx-a`) for the specific logic
- Reference the parent FR: "using the same logic as FR-xxx"

**Output format clarifications** (e.g., no DOCTYPE, div container):
- Replace vague output requirements with specific constraints
- Example: "pure HTML string" → "single `<div>` container with
  no `<!DOCTYPE>`, `<html>`, `<head>`, or `<body>` tags"

**Unit/standard clarifications** (e.g., px for sizes, hex for colors):
- Add as a new sub-requirement after the relevant output FR
- Example: `FR-021a: All inline styles MUST use px units...`

**Data source clarifications** (e.g., mock data vs API):
- Update the relevant FR to specify the data source
- Add to Assumptions section with explicit scope boundary

### 5. Update Acceptance Scenarios

If a clarification changes observable behavior, update the relevant
acceptance scenario in the matching user story:

- Find the scenario that tests the behavior being clarified
- Replace vague assertions with specific ones matching the answer
- Example: "HTML is generated" → "HTML is a single `<div>` container
  with no DOCTYPE or html tags"

**Rule**: Each acceptance scenario maps to exactly one FR. If the
clarification affects a scenario, the corresponding FR must also
be updated.

### 6. Update Assumptions

Add or modify assumptions when the clarification:
- Defines a scope boundary (e.g., "no backend in this version")
- Specifies a data source (e.g., "mock data, future API extension")
- Clarifies a platform constraint (e.g., "desktop only")

Replace vague assumptions with specific ones. Example:
- Before: "The item list block is pre-populated with sample data"
- After: "The item list block is pre-populated with fixed mock
  sample data (e.g., 3-5 dishes) for design preview; no backend
  in this version"

### 7. Update Edge Cases (if applicable)

If the clarification reveals a new edge case, add it:
- Image field: "What happens when URL is unreachable?"
- Print output: "What happens when HTML exceeds CLODOP's buffer?"
- Data: "What happens when localStorage quota is exceeded?"

### 8. Validate Consistency

After all updates, scan the spec for:

| Check                            | What to Look For                     |
|----------------------------------|--------------------------------------|
| Contradictions                   | Old vague text that conflicts with new specific text |
| Duplicate information            | Same detail in both FR and clarification bullet |
| Missing cross-references         | FR-xxx-a references FR-xxx but FR-xxx doesn't mention the sub-requirement's domain |
| Stale acceptance scenarios       | Scenario says "HTML is generated" but FR now says "single div container" |

Replace stale text — do not leave contradictory alternatives.

### 9. Re-Validate the Quality Checklist

If `checklists/requirements.md` exists:

1. Read the checklist file
2. Re-evaluate each checkbox against the updated spec
3. Toggle only items whose pass/fail state changed:
   - `[ ]` → `[x]` if now passing
   - `[x]` → `[ ]` if now failing
4. Save — preserve all other content (headings, notes, whitespace)
5. Report before/after pass counts

### 10. Write and Report

Write the updated spec. Output:
- Number of clarifications integrated
- Sections touched (with bullet list)
- Checklist before/after status
- Any remaining ambiguities or deferred items

## Key Patterns

### Sub-Requirement Naming

When adding detail to an existing FR, use the pattern `FR-xxx-a`,
`FR-xxx-b`, etc. This:
- Preserves the original FR numbering
- Makes the relationship explicit
- Avoids renumbering all subsequent FRs

### Handling Vague-to-Specific Transitions

When a clarification replaces vague language with specific values:
1. Find ALL places in the spec that reference the vague concept
2. Update each to reflect the specific value
3. Do not leave the vague version alongside the specific one

Example: "blue dashed guide line" appears in FR-011, FR-014,
User Story 1 scenario 4, and User Story 2 scenario 1. All four
must be consistent after clarification.

### Preserving the Audit Trail

The Clarifications section is append-only within a session. Never
delete a Q&A pair — it documents the decision history. If a later
answer supersedes an earlier one, add a new entry; the plan phase
can reconcile.

## Anti-Patterns

- ❌ Adding clarification answers only to the Clarifications section
  without updating the FRs (the audit trail is not the spec)
- ❌ Leaving old vague text alongside new specific text (creates
  contradictions for implementers)
- ❌ Updating FRs without checking acceptance scenarios (breaks
  traceability)
- ❌ Skipping the checklist re-validation (defeats the quality gate)
- ❌ Renumbering existing FRs when adding sub-requirements (causes
  cascading changes in dependent artifacts)
