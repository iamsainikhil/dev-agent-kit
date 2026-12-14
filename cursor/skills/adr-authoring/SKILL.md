---
name: adr-authoring
description: >-
  Drafts an Architecture Decision Record (ADR) with an executive metadata
  table and optional deep markdown (Scope, current state, nested architecture,
  Open Items). Uses the project name, optional Figma or screenshots, and an
  optional requirements note. Use for ADR drafts and large migrations.
---

# ADR authoring (Google Docs format + deep markdown)

## Purpose

Produce an ADR with: executive metadata table, concrete **Problem Statement**, explicit **Decision** and trade-offs, **Alternatives** with pros/cons tables, and a structured **Addendum** (observability, accessibility, rollout, links, future work).

For **large migrations** (new surfaces, APIs, data model, cross-platform ownership), also use the **deep markdown pattern**: **Scope**, **Current State — How It Works Today (Research Findings)**, nested `###` sections under **Architecture Overview** (backend / frontend / data flow / screenshots), **companion ADR** callouts, and **Open Items, Dependencies & Risks** after the addendum. Ground every claim in repo paths, migrations, or API behavior — see quality bar.

Prefer a **grounded** doc: pull facts from a prior [technical exploration](../technical-exploration/SKILL.md) when one exists; otherwise research the codebase or ask the user for missing constraints.

Ground current state in this repository. If the user pastes a requirements note or a doc URL they want cited, use that text and link it under **Related Documents**. Do not invent internal doc links.

## When invoked — collect inputs (ask once if missing)

| Input | Required | Notes |
| :--- | :---: | :--- |
| **Project / feature name** | Yes | Used in title and file slug. |
| **Figma** | Preferred | Full `figma.com` URL under **Related Documents**. If the user says **screenshots are authoritative** (Figma stale), say so explicitly and lean on Drive + prose. |
| **Google Drive folder** (screenshots, exports) | No | Strongly recommended for UI-heavy ADRs. List files; add **Reference screenshots** tables under Architecture (see template). |
| **One-pager / requirements** | No | Google Doc URL, Doc ID, or pasted scope; ingest via Google Workspace read path below. |
| **Companion ADR / mobile** | No | If web + native (or split ADRs), capture **who owns backend vs presentation** and which doc wins on conflicts. |
| **Author / approver / teams** | No | Use placeholders if unknown; do not invent real people. **Contributor(s)** may be multiple, separated by ` \| ` in the metadata table. |

## Calibration

If the repository already has an ADR under `docs/adr/`, match its depth. Otherwise use the template below. Do not fetch private documents the user did not provide.

## Deliverables (pick based on user preference; default both)

1. **Repository markdown (default):** Write `docs/adr/adr-<slug>.md` (create `docs/adr/` if missing). Use the **verbatim template** below (include optional sections when the feature warrants depth). Slug: lowercase, hyphens, from project name.
2. **Google Doc (optional, explicit user request only):** Confirm the title and destination before any write. If you cannot update the doc from here, the user can paste the markdown.

## Quality bar

- **Problem Statement:** Bold lead-ins per pain theme; concrete legacy paths (templates, controllers, JS); platform and product risks — not generic "we need X."
- **Current State (when used):** Verifiable terminology (API vs DB names), **ordering / data constraints** called out if they drive the design, endpoint inventory tables, legacy payload shapes when replacing endpoints.
- **Decision:** Name the feature flag when gating; call out **reuse vs new build** of other epics' UI; state canonical owner for shared backend vs companion ADR.
- **Architecture:** Under `## Architecture Overview`, use `###` subsections (and `####` only when nesting under a `###` is warranted); include **cross-platform backend ownership** when multiple clients exist; **screenshot tables** when Drive assets exist; ASCII/component trees when they clarify navigation; cite patterns already used in the repository.
- **Alternatives:** 2+ top-level options with **Pros \| Cons**; add **Sub-decision** tables for persistence/routing forks.
- **Addendum:** Observability with **event names + payload shape hints**; accessibility with **component- or pattern-level** behaviors (focus trap, live regions, keyboard paths); rollout with **flag name, deprecation of legacy routes, verification of shared helpers before delete**.
- **Open Items (when used):** Numbered open questions, dependencies (other ADRs/tickets), risks + mitigations, suggested reviewer domains.
- **Related Documents:** Figma, Drive, companion Google Docs, tickets, **GitHub file links** with line anchors where helpful — all **full URLs**.

## Chain with technical exploration

If no exploration exists, recommend running **technical exploration** first (`~/.cursor/skills/technical-exploration/SKILL.md`) and linking that file under **Related Documents**.

## ADR document template (verbatim structure and headings)

The fenced block below follows the **heading hierarchy** rules above (one `#`, `##` for each major section, `###` / `####` only nested—never skip a level).

Use this structure for the **body**. Omit optional sections only when the scope is truly small; for migrations touching backend + web + rollout, include **Scope**, **Current State**, and **Open Items**.

- **Do not** use markdown horizontal rules (`---` on its own line) between sections—they render as heavy dividers and are awkward in Google Doc paste workflows. Separate sections with **blank lines** and headings only.
- **Heading hierarchy (required):** Use exactly **one** `#` for the document title. Every major section (**Scope**, **Problem Statement**, **Current State**, **Goal**, **Decision**, **Architecture Overview**, **Alternatives Considered**, **Addendum**, **Open Items…**) is a **`##`**. Use **`###`** only as a child of a `##` (e.g. architecture subtopics, each alternative option). Use **`####`** only as a child of a `###`. **Never skip a level** (e.g. do not use `###` immediately after `#`; do not jump from `##` to `####` without a `###` in between).
- After the closing metadata table, start with optional **Scope** (not inside the table).

```markdown
# [Title: ADR: Feature Name]

| |
| :--- |
| **Author and Driver:** [Name/Email] |
| **Approver:** [Name/Email] |
| **Contributor(s):** [Name \| Name \| …] |
| **Informed:** [Team or Name/Email] |
| **Impacted Team(s):** [List Teams] |
| **Created:** [YYYY-MM-DD] |
| **Last Updated:** [YYYY-MM-DD] |
| **Theme:** [e.g., System Architecture / Coding / Project] |
| **Status:** [Proposed / Approved / Deprecated] |

## Scope

[What this ADR covers vs out of scope. Link **companion ADRs** (e.g. mobile vs web). State **authoritative doc** when two ADRs overlap (backend vs presentation).]

## Problem Statement

[Concrete "why": user pain, legacy stack, undiscoverable UX, missing capabilities, platform divergence. Use bold mini-headings per theme. Cite legacy entrypoints with repo links.]

## Current State — How It Works Today (Research Findings)

[Optional but recommended for migrations. Ground the decision in verified behavior:]

- **Data model:** tables for DB columns / semantics; note API field names vs DB names.
- **Ordering / constraints:** quote or cite `ORDER BY`, legacy payload shapes, invariants carried forward.
- **Legacy flow:** template + JS + classic `action=` endpoints; what gets replaced.
- **API inventory:** route/method table for relevant controllers; note disabled routes or missing capabilities.
- **Related surfaces:** where settings or preview live today; iframe vs Pylon if relevant.

## Goal

[Numbered list of what success looks like — product and technical outcomes.]

## Decision

[Final approach in plain language. Hybrid / trade-offs in one paragraph. Reference feature flags, reuse of other epics' components, and **canonical backend** for cross-platform work.]

## Architecture Overview

[Use `###` subsections under this heading. Typical blocks:]

### Cross-platform backend ownership (when applicable)

[Who consumes which endpoints; which ADR wins; deprecation of legacy mirrors.]

### Parallel work / reuse (when applicable)

[Other experiments or epics; which components are reused; independence under separate flags.]

### Reference screenshots (when Drive assets exist)

| Screenshot | Shows |
| :--- | :--- |
| [link](URL) | … |

### Backend

[Endpoints (new/changed), transactions, 403 when flag off, reuse of service layer, bulk patterns. SQL for new tables with migration + purge-table notes if .]

### Frontend

[Pages, the design system primitives, Redux slices, feature gate, URL construction per CLAUDE.md.]

### Data model / API field mapping (when helpful)

| Field | Used for |
| :--- | :--- |

[Component tree or layout pseudocode in fenced blocks when it clarifies UX.]

## Alternatives Considered

### Option A (Chosen): [Short name]

| Pros | Cons |
| :--- | :--- |
| … | … |

#### Sub-decision: [e.g. persistence strategy] (when applicable)

| Option | Pros | Cons |
| :--- | :--- | :--- |
| … | … | … |

### Option B: [Short name]

| Pros | Cons |
| :--- | :--- |
| … | … |

### Option C: [Short name]

| Pros | Cons |
| :--- | :--- |
| … | … |

## Addendum

### Implementation Details

**Observability:**

- `[event.name]` — `{ payload hints }` …

**Accessibility:**

- [Concrete behaviors: table semantics, accordion keys, focus trap, drag live region, non-color cues.]

**Rollout:**

1. [Behind a feature flag experiment …]
2. [Deprecation of legacy routes / shared helper audit …]

[Optional bullets: dependencies like npm packages, code-splitting notes.]

### Related Documents

- **Companion ADR:** …
- **Figma:** …
- **Screenshots (authoritative UX):** [Drive folder](…)
- **Tickets / epics:** …
- **Pattern references:** …

### Future Work

- [Follow-ups explicitly out of scope for v1.]

## Open Items, Dependencies & Risks

**Open questions:**

- …

**Dependencies:**

- …

**Risks:**

- …

**Suggested reviewers:** [Teams or domains]
```

After the body, add a one-line **ADR readiness** note if anything is still ambiguous (optional).

### Finding other Google Workspace skills

If you need Sheets, Gmail, or other Workspace flows, use **`~/.claude/skills/find-skills/SKILL.md`** (`npx skills find …`) to discover installable skills — do not guess tool names.
