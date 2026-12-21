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

2 to 4 sentences explaining the design, data flow, and why this shape fits the existing codebase.

## Codebase anchors

Real files, modules, and patterns this feature builds on:

- `path/to/file`: <role in existing code>

## Slices

Each slice is an independently testable milestone (and a clean commit or <=15-file PR slice).

### Slice 1: <Short title>

- **Goal:** <What works after this slice>
- **Covers:** `AC-1`
- **Files:**
  - `path/to/file` (modify / create)
  - `path/to/test` (modify / create)
- **Tasks:**
  1. <Concrete implementation step>
  2. <Focused tests covering AC-1>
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
