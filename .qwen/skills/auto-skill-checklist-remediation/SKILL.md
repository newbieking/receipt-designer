---
name: checklist-remediation
description: >
  Review incomplete checklist items against spec, contracts, data-model, and
  clarifications to determine which are already addressed — then mark complete
  with inline evidence notes, resolving checklist gates blocking implementation.
source: auto-skill
extracted_at: '2026-06-14T07:06:08.571Z'
---

# Checklist Remediation: Resolving Incomplete Items

## When to Use

When a checklist (e.g., `print-and-dragdrop.md`, `requirements.md`) has
incomplete `[ ]` items that block implementation, and you need to determine
whether each item is actually already addressed by the spec, contracts,
data model, or clarification session — then mark it complete with evidence.

This is distinct from **generating** a checklist (which creates items) or
**validating** a spec against a checklist (which checks spec quality).
This skill **remediates** a checklist by reviewing each item against all
available artifacts.

## Core Principle

Every checklist item marked complete MUST have an inline evidence note
explaining WHY it passes. Never mark items complete without citing the
artifact and section that addresses the concern.

## Procedure

### 1. Load All Available Artifacts

Read these files if they exist:

| Artifact | What to Look For |
|----------|------------------|
| `spec.md` | Functional requirements, acceptance scenarios, edge cases, clarifications |
| `contracts/` | Output format specs, validation rules, field output templates |
| `data-model.md` | Entity definitions, property schemas, default values |
| `plan.md` | Architecture decisions, technology constraints |
| `constitution.md` | NON-NEGOTIABLE principles, quality gates |

### 2. Read the Checklist

Load the checklist file. Count:
- Total items
- Already completed `[x]`
- Incomplete `[ ]`

### 3. Review Each Incomplete Item

For each `[ ]` item, determine its status:

**Category A: Already Addressed**
The concern IS covered by existing artifacts. Mark `[x]` with evidence.

**Category B: Acceptable Default**
The concern has a reasonable default that doesn't need explicit spec.
Mark `[x]` with a note explaining why the default is acceptable.

**Category C: Genuine Gap**
The concern is NOT addressed and has no reasonable default.
Leave `[ ]` and note what's missing.

### 4. Evidence Patterns

When marking an item complete, add an indented note below it:

```markdown
- [x] CHK001 Are requirements specified for how X is handled? [Completeness]
  — Contracts define `<table>` structure for X. Data model defines X fields.
```

**Evidence sources** (in order of strength):

| Source | Strength | Example |
|--------|----------|---------|
| Explicit spec text | Strongest | "FR-021a: px units for font size" |
| Contracts | Strong | "Contracts show `text-align:{align}`" |
| Clarification session | Strong | "Clarification session: both use `<img src>`" |
| Data model | Medium | "Data model confirms all colors in hex" |
| Implicit from architecture | Medium | "Same props object drives both rendering paths" |
| Reasonable default | Weakest | "Acceptable default: no-op when same position" |

### 5. Handle Common Checklist Item Types

#### Completeness Items
"Are requirements specified for X?"

Check: Does any FR mention X? Does any contract define X? Does the
data model include X?

If YES → mark complete with citation.
If NO → check if there's a reasonable default. If so, note it.

#### Clarity Items
"Is 'fast' quantified with specific metrics?"

Check: Does any SC provide the metric? Does the contract define the
threshold? Does the plan specify the target?

If YES → mark complete with the specific value.
If NO → leave incomplete (genuine ambiguity).

#### Consistency Items
"Are requirements consistent between A and B?"

Check: Do the referenced sections align? Does one cross-reference the other?

If YES → mark complete noting the cross-reference.
If NO → leave incomplete (genuine conflict).

#### Edge Case Items
"What happens when X fails?"

Check: Does the edge cases section address X? Does the contract define
fallback behavior? Does the data model handle null/empty?

If YES → mark complete with the edge case text.
If PARTIALLY → check if the partial coverage plus reasonable default
covers the concern.

#### Measurability Items
"Can Y be objectively verified?"

Check: Is there an automated test in the contracts? Is there a
validation check list?

If YES → mark complete citing the validation method.
If it's inherently manual (visual comparison) → mark complete noting
"Acceptable as manual verification."

### 6. Acceptable Defaults

Some items are "gaps" by the checklist's definition but have obvious
defaults that don't need explicit specification:

| Concern | Acceptable Default |
|---------|-------------------|
| Zero-state (empty data) | Empty container rendered |
| Same-position drag | No-op (no change) |
| Cancelled operation | State unchanged |
| Invalid input at export | Include as-is (no sanitization) |
| Standard browser behavior | Use platform default (ghost image, etc.) |
| Multi-select not mentioned | Single-select only (implicit) |

When using an acceptable default, always note: "Acceptable default: [explanation]"

### 7. Write Updated Checklist

Overwrite the checklist file with:
- All previously completed items preserved as-is
- Previously incomplete items marked `[x]` with evidence notes
- Genuine gaps left as `[ ]` with notes explaining what's missing
- Updated Notes section with review date and summary

### 8. Report

Output:
- Checklist file path
- Before/after completion counts
- Number of items marked complete (with count by evidence type)
- Number of items still incomplete (genuine gaps)
- Whether the checklist now passes (all items complete) or still has gaps

## Key Patterns

### Evidence Chain

When multiple artifacts support the same item, cite the strongest:

```
Weak:  "The spec probably handles this"
OK:    "FR-019 defines the output format"
Best:  "Contracts define 7 automated validation checks. FR-021a specifies px units."
```

### Handling Contradictory Evidence

If one artifact says YES and another says NO:
1. The more specific artifact wins (contract > spec > plan)
2. If still ambiguous, leave the item incomplete and note the conflict
3. Never mark complete if there's a genuine contradiction

### Checklist Gate Pattern

When the implementation command checks checklists and finds incomplete
items:

1. Display the status table
2. If items are review-type (not implementation blockers), offer to
   remediate: "These are requirements quality items. Shall I review
   and mark them complete where addressed?"
3. If user accepts, run this remediation workflow
4. If user declines, halt and wait for manual review

## Anti-Patterns

- ❌ Marking items complete without any evidence note
- ❌ Marking items complete because "it'll probably be fine"
- ❌ Leaving genuine gaps as complete to bypass the gate
- ❌ Citing artifacts you haven't actually read
- ❌ Deleting items from the checklist instead of marking them
- ❌ Changing the checklist question text to make it "pass"
