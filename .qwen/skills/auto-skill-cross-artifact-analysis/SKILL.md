---
name: cross-artifact-analysis
description: >
  Perform read-only consistency analysis across spec.md, plan.md, and tasks.md —
  detecting duplications, ambiguities, coverage gaps, constitution violations,
  and terminology drift with severity-ranked findings.
source: auto-skill
extracted_at: '2026-06-14T06:27:46.980Z'
---

# Cross-Artifact Consistency Analysis

## When to Use

After `/speckit.tasks` has produced a complete `tasks.md`, before
implementation begins. This is the final quality gate that catches
inconsistencies across the three core artifacts.

## Core Principle

This is a **read-only** analysis. Never modify files. Output a structured
report. Offer optional remediation only after the user explicitly approves.

The project constitution is **non-negotiable** — constitution conflicts
are automatically CRITICAL.

## Procedure

### 1. Load All Artifacts

Load progressively (don't dump everything at once):

**From spec.md:**
- Functional Requirements (FR-xxx)
- Success Criteria (SC-xxx)
- User Stories with priorities
- Edge Cases

**From plan.md:**
- Architecture/stack choices
- Technical constraints
- Project structure

**From tasks.md:**
- Task IDs, descriptions, phases
- Parallel markers [P]
- Referenced file paths

**From constitution.md:**
- Principle names and MUST/SHOULD normative statements

### 2. Build Semantic Models (Internal)

**Requirements inventory**: Map each FR-xxx and SC-xxx to a stable key.
Include only SC items requiring buildable work (not post-launch KPIs).

**Task coverage mapping**: Map each task to one or more requirements
by keyword matching or explicit FR/US references.

**Constitution rule set**: Extract principle names and MUST statements.

### 3. Run Detection Passes

#### A. Duplication Detection

- Near-duplicate requirements (same concept, different wording)
- Tasks that implement the same component (T007 vs T014 overlap)
- Mark lower-quality phrasing for consolidation

#### B. Ambiguity Detection

- Vague adjectives without measurable criteria: "fast", "scalable",
  "intuitive", "robust"
- Unresolved placeholders: TODO, TKTK, ???, `<placeholder>`
- Success criteria with no enforcement mechanism

#### C. Underspecification

- Requirements with verbs but missing object or measurable outcome
- User stories missing acceptance criteria alignment
- Tasks referencing files/components not defined in spec/plan

#### D. Constitution Alignment

- Any requirement or plan element conflicting with a MUST principle
- Missing mandated sections or quality gates
- Technology choices that deviate from constitution without justification

**Severity rule**: Constitution conflicts are ALWAYS CRITICAL, even if
the deviation is justified — it requires an explicit constitution
amendment, not silent acceptance.

#### E. Coverage Gaps

- Requirements (FR-xxx) with zero associated tasks
- Tasks with no mapped requirement or user story
- Success Criteria requiring buildable work not reflected in tasks
- Acceptance scenarios with no task coverage

#### F. Inconsistency

- **Terminology drift**: Same concept named differently across files
  (e.g., "guide underline" vs "guide line")
- **Data model gaps**: Entities in plan but absent from spec
- **Task ordering contradictions**: Integration tasks before setup
- **Header mismatches**: Task count in header vs actual count
- **File path conflicts**: Two tasks modifying the same file in the
  same phase without dependency note

### 4. Severity Assignment

| Severity | Criteria |
|----------|----------|
| CRITICAL | Violates constitution MUST; missing core artifact; zero coverage on blocking requirement |
| HIGH | Duplicate/conflicting requirement; ambiguous security/performance; untestable acceptance criterion; wrong metadata (task count) |
| MEDIUM | Terminology drift; missing non-functional task coverage; underspecified edge case |
| LOW | Style/wording; minor redundancy not affecting execution |

### 5. Produce Analysis Report

Output a Markdown report with:

**Findings Table:**
```markdown
| ID | Category | Severity | Location(s) | Summary | Recommendation |
|----|----------|----------|-------------|---------|----------------|
| D1 | Constitution | CRITICAL | constitution.md §V, plan.md | ... | ... |
```

Prefix IDs by category initial: D (Duplication), A (Ambiguity), U (Underspec),
C (Constitution), E (Coverage), F (Inconsistency).

**Coverage Summary Table:**
```markdown
| Requirement | Has Task? | Task IDs | Notes |
|-------------|-----------|----------|-------|
| FR-001      | ✅        | T007     |       |
| SC-005      | ⚠️        | —        | Performance target |
```

**Metrics:**
- Total Requirements / Total Tasks
- FR Coverage % (requirements with ≥1 task)
- SC Coverage % (success criteria with ≥1 task)
- Ambiguity / Duplication / Critical counts

### 6. Provide Next Actions

| Situation | Recommendation |
|-----------|----------------|
| CRITICAL issues exist | Resolve before `/speckit.implement` |
| Only LOW/MEDIUM | User may proceed; improvement suggestions offered |
| Zero issues | Success report with coverage statistics |

### 7. Offer Remediation

Ask: "Would you like me to suggest concrete remediation edits for
the top N issues?" Do NOT apply automatically.

## Key Patterns

### Constitution Violation Handling

When a constitution conflict is found:

1. Determine if the constitution is correct or if the plan is correct
2. If the **constitution needs updating** (e.g., wrong technology name):
   - Recommend a PATCH amendment to the constitution
   - This is the common case when the constitution was drafted from
     user input that contained an error
3. If the **plan needs updating**:
   - Recommend changes to plan.md
   - This is the common case when the plan chose something that
     violates a genuine principle

Never silently ignore a constitution violation.

### Coverage Gap Classification

Not all coverage gaps are equal:

| Gap Type | Severity | Example |
|----------|----------|---------|
| Core FR with no task | CRITICAL | FR-001 (three-panel layout) has no task |
| Performance SC with no task | MEDIUM | SC-005 (<50ms) is a UX target |
| Edge case with no task | LOW | "What happens on mobile" is out of scope |

### Terminology Drift Detection

Scan for the same concept expressed differently:
- "guide underline" vs "guide line" vs "insertion indicator"
- "template" vs "receipt design" vs "layout"
- "field" vs "component" vs "element"

Report each instance with the files where each variant appears.

## Anti-Patterns

- ❌ Modifying files during analysis (this is READ-ONLY)
- ❌ Hallucinating requirements that aren't in the spec
- ❌ Downgrading constitution violations to MEDIUM
- ❌ Reporting findings without specific file/line references
- ❌ Auto-applying remediation without user approval
- ❌ Skipping the coverage summary table
- ❌ Treating all gaps as equal severity
