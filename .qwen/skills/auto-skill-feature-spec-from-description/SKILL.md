---
name: feature-spec-from-description
description: >
  Transform a detailed feature description (even multilingual) into a
  structured, validated feature specification with prioritized user
  stories, testable requirements, measurable success criteria, edge
  cases, and assumptions — then self-validate against a quality checklist.
source: auto-skill
extracted_at: '2026-06-14T05:55:49.276Z'
---

# Generating a Feature Spec from a Detailed Description

## When to Use

When the user provides a rich feature description (bullets, sections,
examples) and you need to produce a structured specification file
conforming to a spec template.

## Procedure

### 1. Parse the Input

Extract these categories from the user's description, even if they
are mixed together or written in another language:

| Category            | Look For                                          |
|---------------------|---------------------------------------------------|
| Actors              | Who uses this? (roles, personas)                  |
| Layout / UI         | Panels, regions, visual structure                 |
| Element Types       | Repeating categories with distinct property sets  |
| Interactions        | Drag, click, hover, keyboard behaviors            |
| Output Constraints  | Format, rendering, integration requirements       |
| Data / Persistence  | Storage, sync, migration                          |
| Scope Hints         | "desktop only", "no backend", "v1"                |

### 2. Draft User Stories (Prioritized)

Group the extracted concepts into **independently testable** user
stories. Assign priority:

- **P1**: Core value proposition — without this the product has no purpose
- **P2**: Important but builds on P1, or serves secondary workflows
- **P3**: Polish / ultimate deliverable that depends on P1+P2

Each story MUST contain:
- A plain-language journey description
- A "Why this priority" rationale
- An "Independent Test" sentence
- 2-5 **Given / When / Then** acceptance scenarios

**Rule**: If you can ship with only P1 stories and deliver value,
the prioritization is correct.

### 3. Write Functional Requirements

Convert every concrete behavior from the input into a numbered
requirement (`FR-001`, `FR-002`, ...). Group by category.

- Each MUST be **testable** (verifiable by a human or automated test)
- Use MUST / MUST NOT language — avoid "should"
- Mark genuinely ambiguous items with `[NEEDS CLARIFICATION: question]`
  but **limit to 3 markers total**, prioritized by:
  scope > security/privacy > UX > technical details
- If a reasonable default exists, assume it and document in Assumptions

### 4. Define Success Criteria

Create 4-6 measurable outcomes (`SC-001`, ...). Each MUST be:

- **Measurable**: include a number (time, count, percentage)
- **Technology-agnostic**: no framework/library names
- **User-focused**: describe the outcome, not the system internals
- **Verifiable**: can be checked without reading the code

Examples of good vs bad:

| Good                                    | Bad (too technical)               |
|-----------------------------------------|-----------------------------------|
| "Users can design a receipt in < 3 min" | "API response < 200ms"            |
| "Exported HTML has zero <style> tags"   | "Webpack bundle < 500KB"          |
| "Templates persist across sessions"     | "localStorage quota not exceeded" |

### 5. Identify Edge Cases and Assumptions

**Edge Cases** — ask "what happens when..." for each field type,
each interaction, and each constraint. Aim for 5-8.

**Assumptions** — document every reasonable default you chose:
- Target platform / browsers
- Scope boundaries (what's explicitly excluded)
- External dependencies (available but not bundled)
- Data expectations (who provides what)

### 6. Self-Validate Against Quality Checklist

After writing the spec, create a checklist file and run through
every item. If any item fails, fix the spec and re-check (max 3
iterations).

Checklist categories:

**Content Quality**:
- No implementation details (languages, frameworks, APIs)
- Focused on user value and business needs
- Written for non-technical stakeholders
- All mandatory sections completed

**Requirement Completeness**:
- No unresolved [NEEDS CLARIFICATION] markers
- Requirements are testable and unambiguous
- Success criteria are measurable and technology-agnostic
- All acceptance scenarios defined
- Edge cases identified
- Scope clearly bounded
- Dependencies and assumptions identified

**Feature Readiness**:
- All functional requirements have clear acceptance criteria
- User scenarios cover primary flows
- No implementation details leak into specification

If markers remain after validation, present them as structured
questions with options (A/B/C/Custom) and wait for user input.

### 7. Write the Spec File

Write to the resolved spec file path. Preserve template heading
hierarchy. Remove template placeholder comments — replace with
concrete content.

## Key Patterns

### Handling Conflicting Input

If the user provides two versions of the same information (e.g.,
correcting "React" to "Vue3" mid-description), always use the
**last/most recent** version. Flag the conflict only if both
versions carry equal weight and the resolution significantly
impacts scope.

### Multilingual Input

When the feature description is in a non-English language:
- Parse concepts regardless of language
- Write the spec in the project's working language
- Preserve domain-specific terms from the original language as
  entity names if they are the standard terminology

### Balancing Completeness vs. Over-Specification

- Include enough detail that a developer can implement without
  asking "what if" questions
- Do NOT include UI mockups, wireframes, or pixel-level specs
  in the functional spec — those belong in design artifacts
- Do NOT include API contracts, database schemas, or component
  hierarchies — those belong in the plan

## Anti-Patterns

- ❌ Listing features without user stories (no "who" or "why")
- ❌ Vague success criteria ("system works well", "good performance")
- ❌ Mixing implementation details into requirements ("use Vue
  computed properties for reactivity")
- ❌ Skipping edge cases because "they're unlikely"
- ❌ More than 3 [NEEDS CLARIFICATION] markers — make a judgment
  call instead
