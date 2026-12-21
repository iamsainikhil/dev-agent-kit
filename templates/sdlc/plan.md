---
feature: "<feature-id>"
title: "<Feature Title>"
status: "planned" # planned | building | verified | shipped
version: 1
planned_against:
  spec_version: 1
  commit: "<short-sha>"
updated: "<YYYY-MM-DD>"
---

# Plan: <Feature Title>

> Contract: derived from [`spec.md`](./spec.md) v1 at commit `<short-sha>`. Keep slices small and verifiable.

## Approach

Lead with the core design choice and trade-off, then trace one representative flow end to end: what each component receives, changes, or hands off, and who handles a critical failure (add a compact diagram if clearer than prose). Flag shared risks, rollout limits, and unresolved spec questions here, linking to detail sections below.

## Codebase anchors

Real files, modules, and patterns this feature builds on:

- `path/to/file`: <role in existing code>

## AC coverage

Compact index mapping each `AC-*` from `spec.md` to its owning slice (do not restate full spec prose here):

| Criterion | Slice | Notes |
| :--- | :--- | :--- |
| `AC-1` | Slice 1 | <optional short note if split or deferred> |

## Slices

Each slice is an independently testable milestone (and a clean commit or <=15-file PR slice). Keep exact boundaries, traps, outcomes, and commands; omit routine edit walkthroughs. Keep exact schema or sequencing only where guessing risks breaking compatibility or losing data.

### Slice 1: <Short title>

- **Goal:** <What works after this slice and where its boundary ends>
- **Covers:** `AC-1` (or `enabling: <why needed>`)
- **Files:**
  - `path/to/file` (modify / create)
  - `path/to/test` (modify / create)
- **Pitfalls:** *(include only concrete traps that prevent a likely mistake)*
  - <Non-obvious constraint or existing invariant to preserve>
- **Done when:**
  - <Observable behavior and test outcome proving AC-1>
- **Verify:**
  - `<narrow test command>`
  - `<lint / typecheck command>`

## Risks and assumptions

| Item | Type | Mitigation or fallback |
| :--- | :--- | :--- |
| <Spec open question or codebase risk> | assumption / risk | <How we keep it reversible or verify early> |

## Manual and UI verification

Checks that automated tests cannot prove (keyboard flow, visual layout, live external API):

- [ ] <Manual check 1>

## Progress

| Slice | Title | Status | Commit / PR |
| :--- | :--- | :--- | :--- |
| 1 | <Short title> | todo | - |
