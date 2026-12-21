---
name: sdlc-plan
description: >-
  Turn docs/sdlc/<feature-id>/spec.md (or a brief feature description) into an
  executable, codebase-researched implementation plan at docs/sdlc/<feature-id>/plan.md
  with an end-to-end architecture walkthrough, compact AC coverage index, ordered slices,
  and verify commands. Also updates progress or revises plans mid-build. Start with
  /sdlc-plan or pass a feature name.
argument-hint: "[feature]"
---

# /sdlc-plan

Produce a grounded, slice-by-slice implementation plan at `<docsDir>/<feature-id>/plan.md` pinned to the spec version and current git commit.

**Shared rules:** `~/.agents/dev-agent-kit/shared/harness-adapter.md`, `~/.agents/dev-agent-kit/shared/commit-gate.md`, `~/.agents/dev-agent-kit/shared/pr-quality-gate.md`, `~/.agents/dev-agent-kit/shared/writing-style.md`.

**Template:** `~/.agents/dev-agent-kit/templates/sdlc/plan.md`.

## Ground rules

1. **Start conversationally.** Users can type just `/sdlc-plan` or `/sdlc-plan <feature>`. Infer the feature and goal from the request, conversation, or current git branch. Ask only for what is missing, one choice at a time, offering matching features. Keep earlier shortcuts (`status`, slice numbers) working without requiring anyone to memorize them.
2. **Every path and symbol must be verified.** Read the repository before writing a single task. Never invent file paths, CLI scripts, or APIs.
3. **Never silently decide an open spec question.** Record it in `## Risks and assumptions` with an interim assumption, or ask the user to settle it. **Downstream finds:** if planning uncovers unsettled user behavior not in `spec.md`, propose adding a linked open question to `spec.md` instead of turning an interim choice into a requirement, and flag its consequence in `## Approach`.
4. **Write for review, not implementation narrated in advance.**
   - In `## Approach`, lead with the design choice and trade-off, then trace **one representative flow end to end** (what each component receives, changes, or hands off, and who handles a critical failure) before splitting into slices. Use a compact diagram if clearer than prose.
   - In each slice, keep files, interfaces, order, non-obvious `Pitfalls`, `Done when` outcomes, and `Verify` commands. Omit routine edit walkthroughs, formatting predictions, and research trails. Keep exact schema or sequencing only where guessing risks breaking compatibility or losing data.
   - Avoid repeated evidence: maintain one compact `## AC coverage` table (`AC-* -> Slice`) and reference `AC-*` IDs in slice `Covers:` without restating full spec text.
5. **Keep slices small and independently verifiable.** When `workflow` is `branch-and-pr`, target <=15 files per slice (or note when slices will be split via `/split-to-prs`).
6. **Never edit application code here.** `/sdlc-plan` writes only `<docsDir>/<feature-id>/plan.md` (and optional confirmed spec patches / `<docsDir>/README.md` status updates).
7. **Never auto-commit.** Follow `commit-gate.md` only when the user asks to commit.

## Step 1: Resolve feature and intent (parallel)

1. Read `.sdlc/config.json` (fallback `docsDir = docs/sdlc`).
2. **Feature:** match a feature title or folder ID from `$ARGUMENTS`, the conversation, or the current branch name. If missing or ambiguous, list folders in `<docsDir>/` with their current status and ask which feature.
3. **Intent:** use what the user asked first:
   - `"update progress"` or `status` -> go to [Updating progress](#updating-progress). If there is no `plan.md` yet, say so and offer to create it instead.
   - Simply asking *"where do things stand?"* calls for a read-only report (like `/sdlc-status`), not a plan edit.
   - If `plan.md` does not exist yet, start creating it.
   - If `plan.md` already exists and the goal is unclear, ask once: `"Work on the plan, revise a slice, or update progress?"`
4. Read `<docsDir>/<feature-id>/spec.md`, any existing `plan.md`, and all files in `<docsDir>/<feature-id>/decisions/`.
   - If `spec.md` is missing, offer `/sdlc-spec <feature-id>` first, or allow planning directly from a short brief for small changes (note `spec_version: null` in frontmatter).
5. Record the current HEAD short SHA (`git rev-parse --short HEAD`) for `planned_against.commit`.

## Step 2: Codebase research (read-only)

Trace every acceptance criterion through the existing codebase:

- Entry points, data models, state stores, API handlers, UI components, and config files.
- Existing test patterns and exact commands from `.sdlc/config.json` (or `package.json` / `pyproject.toml` / `Cargo.toml` / `go.mod` / `Makefile`).
- UI changes: note keyboard flow, accessible names, focus behavior (`a11y-gate.md`), and translation wrappers (`i18n-gate.md`) when applicable.
- Check if any assumption in `spec.md` contradicts actual code behavior; flag discrepancies plainly before locking the plan.

## Step 3: Ask only architecture-shaping questions

Ask the user **only** when the answer would change the slice list, architecture, or file boundaries (for example, choosing between two real design trade-offs). State your recommendation and trade-off in one line. If the codebase makes the approach clear, skip straight to drafting the plan and highlight the most consequential assumptions.

## Step 4: Draft and present the plan

Write the draft following `~/.agents/dev-agent-kit/templates/sdlc/plan.md`:

- **Frontmatter:** `planned_against.spec_version`, `planned_against.commit`, `version` (increment on revision).
- **Approach:** design choice, trade-off, one end-to-end flow trace (including critical handoffs and failure handling), and rollout or verification notes.
- **Codebase anchors:** real verified files and their roles.
- **AC coverage:** compact table mapping every `AC-*` from `spec.md` to its owning slice (or explicitly noting why one is out of scope/deferred).
- **Slices:** ordered bottom-up (foundation -> behavior -> integration/UI). Each slice lists `Goal`, `Covers`, exact `Files`, concrete `Pitfalls` (only when they prevent a real mistake), `Done when` observable outcomes, and runnable `Verify` commands.
- **Risks and assumptions:** include unresolved spec open questions, interim assumptions, and technical traps.
- **Manual and UI verification:** checks automated tests cannot prove.
- **Progress table:** one row per slice initialized to `todo` (or preserving existing `done` rows on revision).

**First-read check before presenting:** compare `## Approach` against the full slice list and `spec.md`. Flag any uncovered commitment, interim assumption, or rollout constraint in the opening so nothing surprising hides in a slice.

**Plan-before-approval rule (`harness-adapter.md`):** Output the full plan (or a focused diff on revision, highlighting the key decision and biggest uncertainty at the top) in the assistant message **before** asking to save it.

## Step 5: Optional independent review and save

After the user reviews the plan, offer (via host question tool):
- **Save plan (Recommended)**
- **Run independent review first** (runs `/sdlc-review <feature-id> plan deep` using a fresh read-only subagent against the spec and actual repo files before finalizing)
- **Revise**

When saving:
1. Write `<docsDir>/<feature-id>/plan.md`.
2. Update `status` in `spec.md` (`spec` -> `planned`, if still `spec`) and `<docsDir>/README.md` if present.
3. Suggest next step carrying `<feature-id>` forward: `/sdlc-build <feature-id>` (or `/sdlc-review <feature-id> plan`).

## Updating progress

When asked to update progress (or invoked with `status`):

1. Read `plan.md`, check `git log --oneline -n 30`, `.sdlc/scratchpad/<feature-id>/build-state.md` (if present), and `gh pr list --state all --limit 20` (if `gh` is configured).
2. Propose updates to `## Progress` (`todo`, `in-progress`, `verified`, `done`) with commit SHAs or PR links. Ask the user only to confirm loose matches.
3. Confirm before writing `plan.md`.

## Revising mid-build

When `/sdlc-build` surfaces build questions (`Q1`, `Q2`, ...) or scope adjustments:
1. Read `.sdlc/scratchpad/<feature-id>/build-state.md` for recorded questions and deviations.
2. Settle answered questions into `spec.md` (incrementing spec version) or record a decision via `/sdlc-decision`. Keep unsettled user behavior as linked open questions in `spec.md`, not silent slice rules.
3. Update only affected slices in `plan.md`, refresh `planned_against`, increment `plan.md` `version`, and keep completed slice rows intact.
