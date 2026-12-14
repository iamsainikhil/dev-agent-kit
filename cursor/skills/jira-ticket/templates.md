# Jira description templates

Project: the key the user gives. Browse URL: `https://<your-jira-host>/browse/<KEY>`.

Issue types: **Story**, **Bug**, **Task**, **Epic**.

## Writing for humans (required)

Tickets are read in Jira by people who were **not** in your chat. Optimize for their scan path, not for the agent.

**Goal:** a teammate opens the ticket and knows *what*, *why*, and *done* without asking you.

| Principle | Guidance |
|-----------|----------|
| **Scannable** | Short sections, short bullets, blank line between sections in markdown preview |
| **Plain language** | User-visible outcomes and business words in `What` / `Why`; no file paths or commands in Story descriptions |
| **No duplication** | Do not repeat the same sentence in `What`, `Why`, and `How` — each section adds new information |
| **Testable AC** | Each AC bullet = one observable outcome ("Admin sees toast after save"), not a task ("Add unit tests") unless tests are the deliverable |
| **Links that help** | `[Figma: Reorder modal](url)`, `[PROJ-1234 parent](url)` — not raw URLs alone |
| **Tables sparingly** | Prefer bullets for ≤6 items; tables only when comparison columns genuinely help humans |

**Anti-patterns (rewrite before Phase 4):**

- Chat transcript pasted into description ("As discussed, we should…")
- Implementation plan disguised as acceptance criteria
- `- [ ]` checklists in description (use plain `-` bullets — see below)
- Code fences in Story descriptions (use `/implement-ticket` for file paths and commands)
- Every section maxed out when a short bug needs only Issue Description

## Heading rules (required)

- Draft in **markdown** for user preview.
- Section titles start at **`##` (h2)** — never `#` (h1). Jira ADF uses heading level 2+ so content renders as formatted prose, not a monospace/code block.
- Subsections: `###` (h3), `####` (h4) when needed.
- On create/edit, convert markdown → **ADF JSON** before `acli` (see SKILL.md Phase 5). **Do not** pass raw `.md` to `--description-file` — acli stores it as a single plain-text paragraph (markdown symbols show literally).

---

## Story

**Summary:** `As a <role>, I <want/can> <goal> so <benefit>.` — or a concise `[WEB]` / `[Backend]` imperative title when the user provides one. Must read clearly on the backlog without opening the description.

```markdown
## Context

<2–4 short sentences: problem, who is affected, why now. Link related tickets or docs.>

## Acceptance Criteria

- <one observable outcome per bullet>
- <another testable outcome>
```

Optional (only when boundaries are unclear or the user asks): `### Out of scope` under Acceptance Criteria (not a top-level `##`). **Do not** add this section by default on every ticket.

---

## Technical Story (in-depth)

Use for frontend/backend implementation stories with ADR backing, API contracts, and component trees. **Canonical example:** [PROJ-1493](https://<your-org>.atlassian.net/browse/PROJ-1493) (see also [PROJ-1356](https://<your-org>.atlassian.net/browse/PROJ-1356), [PROJ-1357](https://<your-org>.atlassian.net/browse/PROJ-1357), [PROJ-1358](https://<your-org>.atlassian.net/browse/PROJ-1358)).

### Section order (required)

1. `## What`
2. `## Why`
3. `## How` (omit only when the approach is trivial and fully covered by Acceptance Criteria)
4. `## Acceptance Criteria`

**Do not** add `## References` or `## Implementation notes` to Story descriptions. Related links belong inline in `Why` or `How`. File paths, test commands, and file-level how-to belong in `/implement-ticket <KEY>`, not the Jira body.

The top three sections map to the pointing conversation:

- `## What` = 2-3 sentence pointing summary the assignee can read aloud during refinement — **no code, no file paths**
- `## Why` = the problem, current state, who is affected, and any prior tickets or ADRs that led here — **plain language for a new reader; inline links to related tickets, prototypes, ADRs**
- `## How` = the chosen approach, alternatives considered with concrete trade-offs, and the scope boundary for this ticket — **decisions a human would care about at planning time**

**Optional** (only when boundaries are unclear or the user asks): `### Out of scope` as h3 bullets directly under `## Acceptance Criteria`, never a top-level `## Out of scope`. **Do not** include on every ticket.

### What goes where

| Section | Include | Omit (unless user asks) |
|---------|---------|-------------------------|
| **What** | 2-3 sentence pointing summary; one line on what the ticket does; follow-up parent link when relevant | Long context, alternatives, code snippets, tables |
| **Why** | Problem statement, current-state facts, who is affected, inline links to prior tickets / ADR / prototype / gates and experiments | Chosen approach details, trade-off tables, code snippets |
| **How** | Chosen approach with reasoning, alternatives considered with concrete trade-offs, `### Scope` for this ticket, `###` subsections for divergence tables, component tree, API contracts, data flow | File-level implementation how-to, `### Files to touch`, test commands |
| **Acceptance Criteria** | Plain `-` bullets; one line for unit test coverage; gate/telemetry criteria when relevant | `- [ ]` checklists; default `### Out of scope` |
| **Out of scope** | `### Out of scope` bullets directly under AC, only when user asks or boundaries are ambiguous | Routine inclusion on every story |

### Skeleton

**## What** — 2-3 sentence pointing summary at the very top

**## Why** — problem, current state, who is affected, inline links to prior tickets / ADR / prototype

**## How** — chosen approach, alternatives considered, `### Scope` for this ticket. Add `###` subsections for divergence tables, component structure, API contracts, accessibility, observability.

**## Acceptance Criteria** — plain `-` bullets including unit test line

**### Out of scope** *(optional, only if needed)* — bullets under AC (h3, not h2)

**What vs Why vs How:** `What` is what you say aloud at refinement. `Why` is the motivation someone new to the area needs (including related links inline). `How` explains the chosen approach and scope. **Do not repeat the same content across sections** — if two sections say the same thing, delete one.

**Human check:** After drafting, does What + Why explain the ticket to a PM without scrolling? After hiding How, does What + Why still stand alone?

---

## Bug

**Summary:** Imperative one-liner — what is wrong.

```markdown
## Issue Description

<what happens vs expected; repro if known>

## Steps to Reproduce

1. …
2. …

## Expected

…

## Actual

…
```

Small bugs: **Issue Description** only.

---

## Task

### A — Why / What

```markdown
## Why

<context, data, decision>

## What

- <change 1>
- <change 2>

## References

- Parent: <PROJ-####>
- <links>

## Acceptance criteria

- …
```

### B — Summary / Background

```markdown
## Summary

<one paragraph>

## Background

<why now>

## Relevant Code

<paths, GitHub links>

## Acceptance Criteria

- …
```

---

## Epic

```markdown
## Goal

<outcome>

## Scope

- <in>
- <out>

## Links

- <docs / tickets>
```

---

## Parent linking

`--parent <PROJ-####>` on create for sub-tasks. For **Story**, mention parent inline in `What` or `Why`. For **Task**, use a `## References` section.

---

## Custom fields

If create fails on required fields:

```bash
acli jira workitem create --generate-json > /tmp/jira-workitem-schema.json
```

Fill `additionalAttributes` from schema — do not guess IDs.
