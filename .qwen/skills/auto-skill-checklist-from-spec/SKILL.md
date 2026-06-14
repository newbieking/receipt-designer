---
name: checklist-from-spec
description: >
  Generate requirements quality checklists ("Unit Tests for English") that
  validate spec completeness, clarity, consistency, and coverage — organized
  by quality dimensions with targeted focus areas selected via clarifying questions.
source: auto-skill
extracted_at: '2026-06-14T06:27:46.980Z'
---

# Generating Requirements Quality Checklists

## When to Use

When you need to validate that a feature specification's requirements are
well-written, complete, unambiguous, and ready for implementation — NOT to
verify that the implementation works. This is "unit testing for requirements
written in English."

## Core Principle

Every checklist item MUST evaluate the REQUIREMENTS THEMSELVES for:
- **Completeness**: Are all necessary requirements present?
- **Clarity**: Are requirements unambiguous and specific?
- **Consistency**: Do requirements align with each other?
- **Measurability**: Can requirements be objectively verified?
- **Coverage**: Are all scenarios/edge cases addressed?

### What This Is NOT

- ❌ NOT "Verify the button clicks correctly"
- ❌ NOT "Test error handling works"
- ❌ NOT "Confirm the API returns 200"
- ❌ NOT checking if code/implementation matches the spec

### What This IS

- ✅ "Are visual hierarchy requirements defined for all card types?"
- ✅ "Is 'prominent display' quantified with specific sizing/positioning?"
- ✅ "Are hover state requirements consistent across all interactive elements?"
- ✅ "Does the spec define what happens when logo image fails to load?"

## Procedure

### 1. Run Prerequisites

Execute the prerequisites script to get FEATURE_DIR. Load the spec and
constitution. If plan.md or tasks.md exist, load them for additional context.

### 2. Ask Clarifying Questions (max 3)

If the user didn't specify focus areas, generate up to 3 targeted questions:

**Q1: Focus Area** — Which domain(s) to prioritize? Analyze the spec for:
- Constitution NON-NEGOTIABLE areas (always high priority)
- Complex interaction patterns (drag-drop, multi-step flows)
- Output format constraints (HTML generation, API contracts)
- Data integrity requirements (persistence, sync)

Present as a recommendation with a table of options.

**Q2: Depth** — How rigorous?

| Option | Depth        | Item Count |
|--------|--------------|------------|
| A      | Lightweight  | 15-20      |
| B      | Standard     | 25-35      |
| C      | Exhaustive   | 40+        |

**Q3: Audience & Timing** — Who uses this and when?

| Option | Audience       | Timing                |
|--------|----------------|-----------------------|
| A      | Reviewer (PR)  | During code review    |
| B      | Author (self)  | Before submitting PR  |
| C      | QA / Release   | Pre-release gate      |

Present recommendations for each. If the user says "recommended" or "yes",
accept the recommendation.

### 3. Build the Checklist

Organize items by quality dimensions:

**Standard category structure:**
- Requirement Completeness
- Requirement Clarity
- Requirement Consistency
- Acceptance Criteria Quality
- Scenario Coverage
- Edge Case Coverage
- Non-Functional Requirements
- Dependencies & Assumptions
- Ambiguities & Conflicts

**Item format:**
```markdown
- [ ] CHK001 - [Question about requirement quality]? [Dimension, Spec §X.Y]
```

**Traceability requirements:**
- ≥80% of items MUST include a reference: `[Spec §X.Y]`, `[Gap]`, `[Ambiguity]`, `[Conflict]`, `[Assumption]`
- Use `[Gap]` when checking for missing requirements
- Use `[Spec §X.Y]` when validating existing requirements

### 4. Write Correct Item Patterns

**Completeness examples:**
- "Are error handling requirements defined for all API failure modes? [Gap]"
- "Are loading states defined for asynchronous data? [Completeness]"

**Clarity examples:**
- "Is 'fast loading' quantified with specific timing thresholds? [Clarity, Spec §NFR-2]"
- "Is 'prominent' defined with measurable visual properties? [Ambiguity, Spec §FR-4]"

**Consistency examples:**
- "Do navigation requirements align across all pages? [Consistency, Spec §FR-10]"
- "Are card component requirements consistent between landing and detail pages? [Consistency]"

**Coverage examples:**
- "Are requirements defined for zero-state scenarios (no data)? [Coverage, Edge Case]"
- "Are concurrent user interaction scenarios addressed? [Coverage, Gap]"

**Measurability examples:**
- "Can 'balanced visual weight' be objectively verified? [Measurability, Spec §FR-2]"

### 5. Apply Content Controls

- **Soft cap**: If raw candidate items > 40, prioritize by risk/impact
- **Merge near-duplicates** checking the same requirement aspect
- **Consolidate edge cases**: If >5 low-impact, create one composite item
- **Reference constitution**: Items checking NON-NEGOTIABLE principles are always included

### 6. File Handling

- Create `FEATURE_DIR/checklists/` if it doesn't exist
- Use short descriptive filename: `[domain].md` (e.g., `print-and-dragdrop.md`, `ux.md`, `api.md`)
- If file does NOT exist: Create new, number from CHK001
- If file exists: Append, continuing from last CHK ID
- Never delete or replace existing content

### 7. Report

Output:
- File path and item count
- New file vs appended
- Category breakdown table
- Key `[Gap]` items that flag missing requirements

## Key Patterns

### Focus Area Selection Heuristic

Rank candidate areas by `Impact × Uncertainty`:
- **Impact**: How much would a requirement error cost? (NON-NEGOTIABLE > core UX > edge cases)
- **Uncertainty**: How likely is the requirement to be wrong? (complex interaction > simple display)

### Scenario Classification

Check if requirements exist for each class:
- Primary flows
- Alternate flows
- Exception/Error flows
- Recovery flows
- Non-Functional domains (performance, security, accessibility)

For each missing class: "Are [scenario type] requirements intentionally excluded or missing? [Gap]"

## Anti-Patterns

- ❌ Writing items that test implementation behavior ("Verify button works")
- ❌ Starting items with "Verify", "Test", "Confirm", "Check" + behavior
- ❌ Including test cases, test plans, or QA procedures
- ❌ Referencing code execution, user actions, or system behavior
- ❌ "Displays correctly", "works properly", "functions as expected"
- ❌ Hallucinating requirements that aren't in the spec to check against
