---
name: implement-ticket
description: >-
  Entry-point router for implementing a tracked issue (phases 1 to 3: read issue,
  clarify requirements, verify branch, and present a file-grounded plan). Stops after
  plan approval so you can invoke /ticket-build next. Optional: personal work with no
  tracker can use /sdlc-* or /commit + /pull-request directly.
---

# Implement ticket (entry point)

Runs **Phases 1 to 3 only** (same workflow as `/ticket-plan`), then **stops**.

**Execute:** Read and follow **`~/.agents/skills/ticket-plan/SKILL.md`** end to end.

## Full pipeline (user invokes each stage)

| Phase | Command | Purpose |
| :--- | :--- | :--- |
| 1 to 3 | `/ticket-plan` (or `/implement-ticket`) | Read issue, clarify requirements, branch check, plan approval |
| 4 to 6 | `/ticket-build` | Branch pre-check, core implementation, user validation, focused tests |
| 7 to 8 | `/ticket-ship` | Review gate, grouped commits, merge default, push, pull request |

For personal work without an external issue tracker, prefer **`/sdlc-spec` -> `/sdlc-plan` -> `/sdlc-build` -> `/sdlc-ship`** or **`/commit` + `/pull-request`**.

## Shared rules

`~/.agents/dev-agent-kit/shared/harness-adapter.md`, `writing-style.md`, `commit-gate.md`, `pr-quality-gate.md`, `code-comment-rules.md`, `a11y-gate.md`, `i18n-gate.md`, and `core-rethink-gate.md`.
