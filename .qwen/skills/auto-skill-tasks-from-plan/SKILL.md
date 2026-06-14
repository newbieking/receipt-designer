---
name: tasks-from-plan
description: >
  Generate a dependency-ordered, user-story-driven tasks.md from plan.md,
  spec.md, and data-model.md — with strict checklist formatting, parallel
  execution markers, and MVP scope identification.
source: auto-skill
extracted_at: '2026-06-14T06:27:46.980Z'
---

# Generating Tasks from Implementation Plan

## When to Use

When the implementation plan and spec are complete and you need to
produce an executable task list organized by user story, with clear
file paths, priorities, and dependency ordering.

## Prerequisites

- `spec.md` exists with prioritized user stories (P1, P2, P3...)
- `plan.md` exists with tech stack, project structure, and phases
- `data-model.md` exists (optional but recommended)
- `contracts/` exists (optional)

## Procedure

### 1. Load and Extract Context

From **spec.md**, extract:
- User stories with priorities (P1, P2, P3...)
- Acceptance scenarios per story
- Functional requirements (FR-xxx)

From **plan.md**, extract:
- Tech stack and dependencies
- Project structure (directory tree)
- Phase structure

From **data-model.md**, extract:
- Entity definitions and their relationships
- Which entities serve which user stories

From **contracts/**, extract:
- Interface contracts mapped to user stories

### 2. Determine Phase Structure

Standard phase ordering:

| Phase | Content | Story Label |
|-------|---------|-------------|
| Phase 1 | Setup (project scaffolding) | None |
| Phase 2 | Foundational (shared prerequisites) | None |
| Phase 3+ | User stories in priority order | [US1], [US2], etc. |
| Final | Polish & cross-cutting | None |

**Rule**: Foundational phase MUST include everything that blocks
multiple user stories (types, stores, registries, shared composables).

### 3. Generate Tasks Per Phase

#### Phase 1: Setup Tasks

Map from plan's project structure and tech context:
- Project initialization (Vite, CRA, etc.)
- TypeScript config (strict mode)
- CSS framework setup
- State management installation
- Test infrastructure setup
- Directory structure creation
- Base layout shell

#### Phase 2: Foundational Tasks

Map from data model and plan:
- Core type definitions
- Entity interfaces
- Default values / mock data
- Registry/factory patterns
- Global store implementation
- Shared composables/utilities

#### User Story Phases

For each user story, in priority order:

1. **Identify components needed**: Which renderers, editors, panels
2. **Map FRs to tasks**: Each FR should have at least one task
3. **Order by dependency**: Types → Models → Services → UI → Integration
4. **Mark parallelizable**: Tasks touching different files with no interdependency

Within each story phase, order as:
- Components/models needed for this story
- Services/logic for this story
- UI wiring for this story
- Tests (if requested)

#### Final Phase: Polish

- Type checking pass
- Contract compliance verification
- Documentation (README)
- Performance validation

### 4. Apply Strict Task Format

Every task MUST follow this exact format:

```markdown
- [ ] [TaskID] [P?] [Story?] Description with file path
```

Components:
1. `- [ ]` — markdown checkbox (ALWAYS)
2. `T001` — sequential ID in execution order
3. `[P]` — ONLY if parallelizable (different files, no dependencies)
4. `[US1]` — REQUIRED for user story phase tasks only
5. Description with exact file path

**Valid examples:**
```
- [ ] T001 [P0] Initialize Vite project with Vue 3 + TypeScript template
- [ ] T020 [P] [US1] Implement TextFieldRenderer in src/components/fields/TextFieldRenderer.vue
```

**Invalid examples:**
```
- [ ] Create model                    ← missing ID
T001 [US1] Create model               ← missing checkbox
- [ ] [US1] Create model              ← missing ID
- [ ] T001 [US1] Create model         ← missing file path
```

### 5. Assign Priorities

Map from spec priorities and task criticality:

| Priority | Meaning | When to Use |
|----------|---------|-------------|
| P0 | Blocking / Must-have | Setup, foundational, core P1 story tasks |
| P1 | Important | P2 story tasks, test tasks, secondary features |
| P2 | Nice-to-have | Polish, integration tests, documentation |

**Rule**: All tasks in P1 user stories should be P0 (they're the core
value). P2 story tasks get P1. Polish gets P2.

### 6. Identify Parallel Opportunities

After generating all tasks, scan for:
- Tasks in the same phase touching different files
- Renderer implementations (all independent)
- Editor implementations (all independent)
- Test files (all independent)
- Independent user stories (US3 and US4 if they don't share files)

Document parallel groups in a dedicated section.

### 7. Build Dependency Graph

Create a text-art dependency graph:

```text
Phase 1 (Setup)
  └─→ Phase 2 (Foundational)
        └─→ Phase 3 (US1)
              ├─→ Phase 4 (US2)
              ├─→ Phase 5 (US3)
              └─→ Phase 6 (US4)
        └─→ Phase 7 (US5)
              └─→ Phase 8 (Tests)
                    └─→ Phase 9 (Polish)
```

### 8. Define MVP Scope

Identify the minimum set of phases that deliver user value:
- Usually Phase 1–3 + any P0 deliverable (e.g., print export)
- This should be independently deployable and demonstrable

### 9. Validate Completeness

For each user story:
- ✅ Every acceptance scenario has at least one task
- ✅ Every FR has at least one task
- ✅ Each task has a clear file path
- ✅ No task depends on a task in a later phase
- ✅ Parallel markers only on truly independent tasks

For the whole task list:
- ✅ Task count in header matches actual count
- ✅ IDs are sequential with no gaps
- ✅ All user stories from spec are covered

### 10. Report

Output:
- Total task count (verify matches header)
- Tasks per user story (table)
- Parallel opportunities identified
- MVP scope
- Format validation confirmation

## Key Patterns

### Entity-to-Story Mapping

When an entity serves multiple stories:
- Put entity definition in Phase 2 (Foundational)
- Put entity-specific features in the earliest story that needs them

### Shared Component Handling

When a component is used by multiple stories:
- Implement in the earliest story phase
- Note the shared dependency in later story phases
- Do NOT duplicate implementation tasks

### File Path Accuracy

Every task MUST reference a real file path from the plan's project
structure. If the plan doesn't define a path for a component, derive
it from the naming convention (e.g., `TextFieldRenderer.vue` →
`src/components/fields/TextFieldRenderer.vue`).

## Anti-Patterns

- ❌ Tasks without file paths ("Implement the store")
- ❌ Tasks that span multiple files ("Implement all renderers")
- ❌ Integration tests before unit tests (unless explicitly requested)
- ❌ Story-labeled tasks in Setup or Foundational phases
- ❌ Missing story labels in User Story phases
- ❌ Wrong task count in header (causes confusion during execution)
- ❌ Circular dependencies between phases
- ❌ Parallel markers on tasks that share files
