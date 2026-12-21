---
name: sdlc-plan
description: >-
  Turn docs/sdlc/<feature-id>/spec.md (or a brief feature description) into an
  executable, codebase-researched implementation plan at docs/sdlc/<feature-id>/plan.md
  with ordered slices, exact files, acceptance criteria coverage, and verification
  commands. Also syncs plan progress or revises plans mid-build.
---

# /sdlc-plan

Produce a grounded, slice-by-slice implementation plan at `<docsDir>/<feature-id>/plan.md` pinned to the spec version and current git commit.

**Shared rules:** `~/.agents/dev-agent-kit/shared/harness-adapter.md`, `~/.agents/dev-agent-kit/shared/commit-gate.md`, `~/.agents/dev-agent-kit/shared/pr-quality-gate.md`, `~/.agents/dev-agent-kit/shared/writing-style.md`.

**Template:** `~/.agents/dev-agent-kit/templates/sdlc/plan.md`.

## Ground rules

1. **Every path and symbol must be verified.** Read the repository before writing a single task. Never invent file paths, CLI scripts, or APIs.
2. **Never silently decide an open spec question.** Record it in `## Risks and assumptions` with an interim assumption, or ask the user to settle it (and patch `spec.md` with confirmation).
3. **Keep slices small and independently verifiable.** Each slice should have a clear goal, an explicit file list, covered `AC-*` IDs, and concrete test/lint/build commands. When `workflow` is `branch-and-pr`, target <=15 files per slice (or note when slices will be split via `/split-to-prs`).
4. **Never edit application code here.** `/sdlc-plan` writes only `<docsDir>/<feature-id>/plan.md` (and optional confirmed spec patches / `<docsDir>/README.md` status updates).
5. **Never auto-commit.** Follow `commit-gate.md` only when the user asks to commit.

## Modes

- **`/sdlc-plan <feature-id>`** (default): create or revise `<docsDir>/<feature-id>/plan.md`.
- **`/sdlc-plan <feature-id> status`**: inspect git log, open PRs (`gh pr list` if available), and `.sdlc/scratchpad/<feature-id>/build-state.md` to update the `## Progress` table in `plan.md` cleanly.

## Step 1: Load context (parallel)

1. Read `.sdlc/config.json` (fallback `docsDir = docs/sdlc`).
2. If no `<feature-id>` was given, list folders in `<docsDir>/` and ask which feature to plan.
3. Read `<docsDir>/<feature-id>/spec.md`, any existing `plan.md`, and all files in `<docsDir>/<feature-id>/decisions/`.
   - If `spec.md` is missing, offer `/sdlc-spec <feature-id>` first, or allow planning directly from a short brief for small changes (note `spec_version: null` in frontmatter).
4. Record the current HEAD short SHA (`git rev-parse --short HEAD`) for `planned_against.commit`.

## Step 2: Codebase research (read-only)

Trace every acceptance criterion through the existing codebase:

- Entry points, data models, state stores, API handlers, UI components, and config files.
- Existing test patterns and exact commands from `.sdlc/config.json` (or `package.json` / `pyproject.toml` / `Cargo.toml` / `go.mod` / `Makefile`).
- UI changes: note keyboard flow, accessible names, focus behavior (`a11y-gate.md`), and translation wrappers (`i18n-gate.md`) when applicable.
- Check if any assumption in `spec.md` contradicts actual code behavior; flag discrepancies plainly before locking the plan.

## Step 3: Ask only architecture-shaping questions

Ask the user **only** when the answer would change the slice list, architecture, or file boundaries (for example, choosing between two real design trade-offs). State your recommendation and trade-off in one line. If the codebase makes the approach clear, skip straight to drafting the plan and highlight your assumptions.

## Step 4: Draft and present the plan

Write the draft structure following `~/.agents/dev-agent-kit/templates/sdlc/plan.md`:

- **Frontmatter:** `planned_against.spec_version`, `planned_against.commit`, `version` (increment on revision).
- **Approach:** short explanation of the chosen design.
- **Codebase anchors:** real files and their role.
- **Slices:** ordered bottom-up (foundation -> behavior -> integration/UI). Every `AC-*` from `spec.md` must appear in at least one slice's `Covers:` field. Every slice lists exact `Files:`, numbered `Tasks:`, and runnable `Verify:` commands.
- **Risks and assumptions:** include any unresolved spec open questions and technical traps.
- **Manual and UI verification:** list anything automated tests cannot cover (visual checks, keyboard flow, live external services).
- **Progress table:** one row per slice initialized to `todo` (or preserving existing `done` rows on revision).

**Plan-before-approval rule (`harness-adapter.md`):** Output the full plan in the assistant message and let the user read it **before** running any confirmation gate.

## Step 5: Optional independent review and save

After the user reviews the plan, offer (via host question tool):
- **Save plan (Recommended)**
- **Run independent review first** (runs `/sdlc-review <feature-id> plan deep` using a fresh read-only subagent against the spec and actual repo files before finalizing)
- **Revise**

When saving:
1. Write `<docsDir>/<feature-id>/plan.md`.
2. Update `status` in `spec.md` (`spec` -> `planned`, if still `spec`) and `<docsDir>/README.md` if present.
3. Suggest next step: `/sdlc-build <feature-id>` (or `/sdlc-review <feature-id> plan deep`).

## Status mode (`/sdlc-plan <feature-id> status`)

1. Read `plan.md`, check `git log --oneline -n 30`, `.sdlc/scratchpad/<feature-id>/build-state.md` (if present), and `gh pr list --state all --limit 20` (if `gh` is configured).
2. Propose updates to `## Progress` (`todo`, `in-progress`, `verified`, `done`) with commit SHAs or PR links.
3. Confirm before writing `plan.md`.

## Revising mid-build

When `/sdlc-build` surfaces build questions (`Q1`, `Q2`, ...) or scope adjustments:
1. Read `.sdlc/scratchpad/<feature-id>/build-state.md` for recorded questions and deviations.
2. Settle answered questions into `spec.md` (incrementing spec version) or record a decision via `/sdlc-decision`.
3. Update only affected slices in `plan.md`, refresh `planned_against`, increment `plan.md` `version`, and keep completed slice rows intact.
