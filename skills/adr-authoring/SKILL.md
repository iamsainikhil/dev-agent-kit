---
name: adr-authoring
description: >-
  Drafts an Architecture Decision Record (ADR) with an executive metadata table,
  Problem Statement, Current State, Decision, Architecture Overview, Alternatives
  Considered, Addendum, and Open Items. Use for major architectural decisions and
  migrations.
---

# ADR authoring

## Purpose

Produce a grounded Architecture Decision Record with: metadata table, concrete Problem Statement, explicit Decision and trade-offs, Alternatives Considered with pros/cons tables, Architecture Overview, and an Addendum (observability, accessibility, rollout, links, future work).

Prefer grounding current state in a prior [technical exploration](../technical-exploration/SKILL.md) (`~/.agents/skills/technical-exploration/SKILL.md`) when one exists; otherwise inspect the repository directly. For small feature-level choices during active work, consider `/sdlc-decision` instead.

## Collect inputs (ask once if missing)

| Input | Required | Notes |
| :--- | :---: | :--- |
| **Project / feature name** | Yes | Used in title and file slug (`docs/adr/adr-<slug>.md`). |
| **Design / diagram links** | No | Optional Figma, Excalidraw, or screenshot links under Related Documents. |
| **Requirements / spec link** | No | Local `docs/sdlc/<feature>/spec.md`, GitHub issue, or pasted notes. |
| **Author / reviewers** | No | Leave placeholders if unknown; never invent people or links. |

If the repository already has ADRs under `docs/adr/`, match their existing numbering, depth, and conventions.

## Deliverable

Write `docs/adr/adr-<slug>.md` (create `docs/adr/` if missing) after user confirmation. Do not auto-commit (follow `~/.agents/dev-agent-kit/shared/commit-gate.md`).

## Quality bar

- **Problem Statement:** Concrete pain points grounded in actual repository paths, limits, or bottlenecks.
- **Current State (when relevant):** Verifiable model/API names, ordering/data constraints, and current flows.
- **Decision:** Clear approach in plain language with explicit trade-offs.
- **Architecture Overview:** Nested `###` subsections (Backend/Core, Frontend/CLI, Data Model, Data Flow) citing real patterns in the repository.
- **Alternatives Considered:** At least 2 options with honest Pros/Cons tables.
- **Addendum:** Observability, accessibility (if UI), rollout/migration plan, related links, and explicit future work.
- **Heading hierarchy:** One `#` title, `##` for major sections, `###` nested under `##` (never skip levels; avoid `---` horizontal rules between sections).

## ADR template

```markdown
# ADR: [Feature or Architecture Title]

| |
| :--- |
| **Author:** [Name] |
| **Status:** [Proposed / Accepted / Superseded] |
| **Created:** [YYYY-MM-DD] |
| **Last Updated:** [YYYY-MM-DD] |
| **Related Spec / Issue:** [Link or N/A] |

## Scope

[What this ADR covers and what is explicitly out of scope.]

## Problem Statement

[Concrete why: current constraints, failure modes, and real paths in the codebase.]

## Current State

[Optional for greenfield; recommended for refactors/migrations. Summarize data model, key constraints, and current flows.]

## Goals

1. [Measurable technical or product outcome.]

## Decision

[Chosen approach and primary trade-off in plain language.]

## Architecture Overview

### Core / Backend

[Modules, interfaces, storage/schema changes, migrations, failure handling.]

### Frontend / Client (if applicable)

[Components, state flow, accessibility, interaction model.]

### Data Model / Contracts

| Field | Type | Notes |
| :--- | :--- | :--- |
| ... | ... | ... |

## Alternatives Considered

### Option A (Chosen): [Short name]

| Pros | Cons |
| :--- | :--- |
| ... | ... |

### Option B: [Short name]

| Pros | Cons |
| :--- | :--- |
| ... | ... |

## Addendum

### Implementation Details

**Observability:** [Logs, metrics, traces, or error handling.]

**Accessibility (if UI):** [Keyboard flow, accessible names, focus management.]

**Rollout / Migration:** [Feature flags, schema migration order, rollback plan.]

### Related Documents

- [Technical exploration, spec, issues, or prior ADRs]

### Future Work

- [Follow-ups intentionally deferred]

## Open Items, Dependencies & Risks

- **Open questions:** ...
- **Risks & mitigations:** ...
```

End with a one-line **ADR readiness** note if any critical question remains open.
