---
name: constitution-from-principles
description: >
  Create or update a project constitution from user-provided principles,
  with semver versioning, governance scaffolding, and propagation checks
  across dependent templates.
source: auto-skill
extracted_at: '2026-06-14T06:00:04.965Z'
---

# Creating a Project Constitution from Principles

## When to Use

When the user provides a list of project principles, constraints, or
rules and you need to produce a structured constitution file that
serves as the authoritative governance reference for the project.

## Procedure

### 1. Parse User-Provided Principles

Extract from the user's input:

| Signal             | Look For                                             |
|--------------------|------------------------------------------------------|
| Tech stack         | Framework, language, CSS approach, tooling           |
| Output constraints | Format, rendering rules, integration requirements    |
| Data rules         | Storage, persistence, serialization format           |
| Interaction rules  | UI behaviors, feedback mechanisms                     |
| Quality gates      | Testing, linting, type checking requirements         |
| Scope boundaries   | What's in/out, platform constraints                  |

If the user provides two versions (e.g., correcting "React" to "Vue3"),
always use the **last/most recent** version.

### 2. Load the Constitution Template

Read `.specify/templates/constitution-template.md`. Identify all
placeholder tokens of the form `[ALL_CAPS_IDENTIFIER]`.

If the constitution file `.specify/memory/constitution.md` already
exists with content (not just the template), this is an **amendment**,
not a creation. Load it and identify the current version.

### 3. Map Principles to Template Sections

Each user principle maps to one or more template sections:

| User Input Category     | Template Section                  |
|------------------------|-----------------------------------|
| Tech stack             | Principle section                 |
| Output constraints     | Principle section (mark NON-NEGOTIABLE if absolute) |
| Data rules             | Principle section                 |
| Interaction rules      | Principle section                 |
| Quality gates          | Principle section + Development Workflow |
| Scope boundaries       | Additional Constraints            |

**NON-NEGOTIABLE tagging**: If a principle represents an absolute
constraint (e.g., "output must be pure HTML with no external deps"),
mark it as NON-NEGOTIABLE in the heading. This signals to all future
contributors that violations are never acceptable.

### 4. Draft Each Principle Section

For each principle, write:

1. **Succinct name** as the heading (e.g., "Pure HTML Output")
2. **Body** with non-negotiable rules using MUST/MUST NOT language
3. **Rationale** paragraph explaining why this principle exists

Structure rules as bullet lists for scannability. Each rule MUST be
testable — a reviewer must be able to determine compliance.

### 5. Version the Constitution

Apply semantic versioning:

| Change Type                          | Bump     |
|--------------------------------------|----------|
| New principles added                 | MINOR    |
| Principle removed or redefined       | MAJOR    |
| Wording clarification, typo fix      | PATCH    |
| Governance section changes           | MINOR    |

For initial creation: version is always `1.0.0`.

Set dates:
- `RATIFICATION_DATE`: today (for new) or original date (for amendments)
- `LAST_AMENDED_DATE`: today
- `CONSTITUTION_VERSION`: computed from the rules above

### 6. Write the Governance Section

The governance section MUST include:

1. **Amendment Procedure** — how changes are proposed and approved
2. **Versioning Policy** — the semver rules from step 5
3. **Compliance Review** — expectations for PR reviews and code review

### 7. Consistency Propagation Check

After writing the constitution, check dependent artifacts:

| File                                          | What to Check                              |
|-----------------------------------------------|--------------------------------------------|
| `.specify/templates/plan-template.md`         | Constitution Check section aligns           |
| `.specify/templates/spec-template.md`         | Scope/requirements sections compatible      |
| `.specify/templates/tasks-template.md`        | Task categories reflect new principles       |
| `.specify/templates/commands/*.md`            | No outdated agent-specific references        |
| `README.md` (if exists)                       | References to principles updated             |

Most templates use generic placeholders that resolve dynamically —
these typically need no changes. Only update if a template hard-codes
a reference to a specific principle that changed.

### 8. Produce a Sync Impact Report

Prepend an HTML comment at the top of the constitution file:

```html
<!--
  Sync Impact Report
  ==================
  Version change: old → new
  Modified principles: list old title → new title if renamed
  Added sections: list
  Removed sections: list
  Templates requiring updates: ✅ updated / ⚠ pending with paths
  Follow-up TODOs: if any placeholders intentionally deferred
-->
```

### 9. Validate Before Writing

Checklist:
- No remaining unexplained `[BRACKET_TOKEN]` placeholders
- Version line matches the Sync Impact Report
- Dates in ISO format `YYYY-MM-DD`
- Principles use MUST/SHOULD language, not vague "should"
- Each principle has a rationale

### 10. Write and Report

Write the completed constitution to `.specify/memory/constitution.md`.
Output a summary with:
- New version and bump rationale
- Files flagged for manual follow-up
- Suggested commit message

## Key Patterns

### Handling Conflicting Principles

If two principles appear to conflict (e.g., "use Tailwind" vs
"no external CSS in output"), resolve by scope:
- Principle about the **designer UI** can use Tailwind
- Principle about the **exported output** forbids it

Document both with clear scope boundaries rather than removing one.

### Adjusting Principle Count

The user may provide more or fewer principles than the template
expects. Follow the template structure but add/remove principle
sections as needed. The template is a guide, not a rigid constraint.

### Multilingual Input

If principles are provided in a non-English language:
- Parse the intent regardless of language
- Write the constitution in the project's working language
- Preserve domain-specific terms from the original as-is if they
  are the standard terminology (e.g., "CLODOP", "LODOP")

## Anti-Patterns

- ❌ Writing principles as suggestions ("could", "might", "consider")
- ❌ Skipping the governance section (principles without enforcement
  are just documentation)
- ❌ Hard-coding agent-specific names (CLAUDE, Copilot) in the
  constitution body — use generic language
- ❌ Forgetting the Sync Impact Report — downstream artifacts need
  to know what changed
- ❌ Setting version to 0.x for a real project constitution — use
  1.0.0 for initial ratification
