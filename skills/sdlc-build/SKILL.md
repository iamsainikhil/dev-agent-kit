---
name: sdlc-build
description: >-
  Execute a personal project's docs/sdlc/<feature-id>/plan.md one slice at a time with
  strict file boundaries, test and build verification, an independent read-only verifier
  pass, and explicit commit-gate confirmation. Resumable across sessions via git and
  .sdlc/scratchpad/. Start with /sdlc-build or pass a feature name.
argument-hint: "[feature]"
---

# /sdlc-build

Build a feature from `<docsDir>/<feature-id>/plan.md` one verified slice at a time.

**Shared rules:** `~/.agents/dev-agent-kit/shared/harness-adapter.md`, `~/.agents/dev-agent-kit/shared/commit-gate.md`, `~/.agents/dev-agent-kit/shared/code-comment-rules.md`, `~/.agents/dev-agent-kit/shared/core-rethink-gate.md`, `~/.agents/dev-agent-kit/shared/a11y-gate.md`, `~/.agents/dev-agent-kit/shared/i18n-gate.md`, `~/.agents/dev-agent-kit/shared/build-gate.md`, `~/.agents/dev-agent-kit/shared/writing-style.md`.

**Verifier brief:** `references/verifier.md` (relative to this skill directory).

## Ground rules

1. **Start conversationally.** Users can type just `/sdlc-build` or `/sdlc-build <feature> [slice]`. Infer the feature from `$ARGUMENTS`, the conversation, or the current git branch. If missing or ambiguous, offer a single choice of features with a `plan.md` (including resumable in-progress work). Skip the choice if already named. One slice per run; choosing a feature or slice is never approval to write code on the default branch or commit.
2. **The plan is the contract.** Implement only the current slice's `Files:` and `Done when:` criteria. If you need to edit a file outside the slice's `Files:` list, pause and confirm first.
3. **Never code blindly on the default branch.** Unless `.sdlc/config.json` sets `"workflow": "direct"` or the user explicitly confirms, refuse to write feature edits on `main`/`master` and create or switch to a feature branch (`<feature-id>` or `<user>/<feature-id>`) first.
4. **Never silently decide an open question.** If implementation hits an ambiguity not settled by `spec.md` or `plan.md`, record it as `Q<n>` in `.sdlc/scratchpad/<feature-id>/build-state.md`, ask the user if it blocks the slice, or state the reversible interim assumption plainly.
5. **Never auto-commit or auto-push.** Every commit goes through `commit-gate.md` (show diff, 3 subject options, explicit approval).
6. **No patch loops.** If validation fails repeatedly or the approach feels overcooked, stop and run `core-rethink-gate.md`.

## Step 1: Preflight (parallel)

Run read-only checks:

1. Read `.sdlc/config.json` (defaults: `docsDir = docs/sdlc`, `scratchpadDir = .sdlc/scratchpad`, `workflow = branch-and-pr`).
2. Read `<docsDir>/<feature-id>/spec.md`, `<docsDir>/<feature-id>/plan.md`, `<docsDir>/<feature-id>/decisions/*.md`, and `<scratchpadDir>/<feature-id>/build-state.md` (if present).
   - If `plan.md` does not exist, stop and recommend `/sdlc-plan <feature-id>`.
   - Check `plan.md` `planned_against.spec_version` vs `spec.md` `version`. If `spec.md` is newer, inspect what changed and warn before coding; offer `/sdlc-plan <feature-id>` if the slice is affected.
3. Check git state:
   ```bash
   git rev-parse --abbrev-ref HEAD
   git status --short
   ```
   - If uncommitted edits belong to unrelated work, stop and ask how to proceed (never auto-stash or discard).
   - If on the default branch and `workflow` is not `"direct"`, propose creating/switching to branch `<feature-id>` (or offer a dedicated `git worktree` via `worktree-parallel`) and confirm before editing.

## Step 2: Select the next slice

1. Read `## Progress` in `plan.md` and `<scratchpadDir>/<feature-id>/build-state.md`.
2. Pick the requested `[slice-number]`, or else the first slice with status `todo` or `in-progress`.
3. Present a 5-line pre-build summary:
   - Slice title, covered `AC-*` IDs, exact files to touch, verification commands, and any relevant drift since `planned_against.commit`.
4. Confirm `Start Slice <N>?` before writing code (skip confirmation if the user already explicitly said to build Slice N in this turn).

## Step 3: Implement the slice

1. Record `in_progress` slice + base commit SHA in `<scratchpadDir>/<feature-id>/build-state.md` (ephemeral, gitignored).
2. Implement the slice's core tasks cleanly:
   - Follow `code-comment-rules.md` (rare terse invariant comments in core code; no new comments in tests).
   - Apply `a11y-gate.md` and `i18n-gate.md` when touching user-facing UI/copy.
   - Keep tests focused on the slice's `AC-*` behavior and real edge cases (no trivial existence-only tests).
3. Run the slice's `Verify:` commands plus relevant lint/typecheck/build commands from `.sdlc/config.json`. Fix any failure in code (never weaken lint configs or test baselines).

## Step 4: Independent verification pass

Before asking to commit the slice, verify the diff against the contract:

1. Spawn a fresh, read-only verifier subagent (`harness-adapter.md`) using `references/verifier.md` as its instructions.
2. Give it **only**:
   - Repo path and diff range (`git diff <base-sha>` including working tree changes)
   - Paths to `spec.md`, `plan.md`, and `decisions/`
   - Current slice number, covered `AC-*` IDs, planned `Files:` list, and any user-approved scope additions
   - Do **not** pass your conversation history or scratchpad reasoning.
3. If the host runtime does not support subagents, perform an explicit second-pass read-only verification against the actual diff and re-run the slice's tests; disclose that it ran in-session.
4. **Grind every verifier finding** against the actual code and tests. Present only verified findings with proposed fixes.
5. Apply fixes only after explicit approval (Gate 1). Re-run affected tests after fixes.

## Step 5: Checkpoint and commit gate

1. Report concisely:
   - Covered `AC-*` criteria verified by automated tests (with exact command + result).
   - Any UI or manual checks from `plan.md` that could not run automatically (mark explicitly as **unverified / manual**).
   - Any new build-time open questions (`Q<n>`) logged in `<scratchpadDir>/<feature-id>/build-state.md`.
2. Update `plan.md` `## Progress` row for this slice (`verified` before commit, `done` with commit SHA or clean status) and `spec.md` `status: building` if still `planned`.
3. Follow **`~/.agents/dev-agent-kit/shared/commit-gate.md`** (show `git diff`, propose 3 subject options, confirm `Commit?`, stage explicit paths only). Never auto-push.
4. Tell the user the next slice number (or suggest `/sdlc-ship <feature-id>` if all slices are complete). If `plan.md` progress lags behind merged PRs or commits, suggest asking `/sdlc-plan <feature-id>` to update progress.
