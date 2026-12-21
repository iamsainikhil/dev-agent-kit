---
name: sdlc-ship
description: >-
  Close out a built personal-project SDLC feature: audit every spec acceptance criterion
  against code and tests, settle build-time open questions, run the pre-PR quality and
  review gates (with 15-file split check), update SDLC docs to shipped, and optionally
  push and open a GitHub pull request. Start with /sdlc-ship or pass a feature name.
argument-hint: "[feature]"
---

# /sdlc-ship

Verify and ship a completed SDLC feature cleanly, whether you merge solo or open a GitHub pull request.

**Shared rules:** `~/.agents/dev-agent-kit/shared/harness-adapter.md`, `~/.agents/dev-agent-kit/shared/commit-gate.md`, `~/.agents/dev-agent-kit/shared/review-gate.md`, `~/.agents/dev-agent-kit/shared/pr-quality-gate.md`, `~/.agents/dev-agent-kit/shared/pr-parity-gate.md`, `~/.agents/dev-agent-kit/shared/pr-title-convention.md`, `~/.agents/dev-agent-kit/shared/build-gate.md`, `~/.agents/dev-agent-kit/shared/workflow-speed.md`, `~/.agents/dev-agent-kit/shared/writing-style.md`.

## Ground rules

1. **Start conversationally.** Users can type just `/sdlc-ship`. Infer the feature from `$ARGUMENTS`, the conversation, or the current branch; if unclear, list features under `<docsDir>/` and ask which one. Selecting a feature is never permission to commit, push, merge, or open a PR.
2. **Never commit, push, or open a PR without explicit confirmation.** Follow `commit-gate.md` for every commit and ask separately before `git push` or `gh pr create`.
3. **Never claim unverified UI/manual checks passed.** Carry any unchecked items from `plan.md` into the Testing checklist verbatim.
4. **Never silently drop unresolved build questions.** Surface every open `Q<n>` so the docs reflect what was actually built.
5. **Respect the 15-file PR limit** when shipping via GitHub PRs (`pr-quality-gate.md` §2 -> hand off to `/split-to-prs` if >15 files).

## Step 1: Inventory and contract audit (parallel)

1. Read `.sdlc/config.json` (`docsDir`, `scratchpadDir`, `defaultBranch`, `workflow`, `maxPrFiles`, `commands`).
2. Read `<docsDir>/<feature-id>/spec.md`, `plan.md`, `decisions/*.md`, and `<scratchpadDir>/<feature-id>/build-state.md` (if present).
3. Run git checks:
   ```bash
   git rev-parse --abbrev-ref HEAD
   git status --short
   git diff --name-only <defaultBranch>
   git diff --stat <defaultBranch>
   ```
4. Check every `AC-*` in `spec.md` and every row in `plan.md` `## Progress`:
   - Flag any incomplete slice (`todo` / `in-progress`).
   - Flag any open questions in `spec.md` or `build-state.md`.
   - If any open questions were answered during build, offer to fold the answers into `spec.md` (or record via `/sdlc-decision`) before shipping.

## Step 2: Run mechanical checks and review gate

1. **Uncommitted feature work:** if code edits are still uncommitted, finish committing them cleanly via `commit-gate.md` first (never mix review fixes with unstaged feature work).
2. **Mechanical checks (parallel):** run the repository's configured `test`, `lint`, `typecheck`, and `build` commands from `.sdlc/config.json` (`build-gate.md`). All must exit 0.
3. **Multi-angle review (`review-gate.md`):** run tiered parallel read-only reviewers on `git diff <defaultBranch>...HEAD`, grind every finding against actual code/tests, and present only verified findings.
   - If verified issues exist: **Gate 1** `Apply fixes?` -> apply approved fixes -> re-run checks -> **Gate 2** `commit-gate.md`. (Max 2 fix rounds.)

## Step 3: Close out SDLC artifacts

Propose updating the feature's SDLC docs so the repo stays truthful:
- Set `status: "shipped"` in `<docsDir>/<feature-id>/spec.md` and `plan.md` (or `"verified"` until the PR merges, per user preference).
- Ensure all completed rows in `plan.md` `## Progress` are marked `done`.
- Update `<docsDir>/README.md` status table if present.

Confirm doc updates, then commit them through `commit-gate.md` (or skip if the user prefers updating status after merge).

## Step 4: Ship according to `workflow`

### Case A: `workflow` is `branch-and-pr` (default when `gh` + remote exist)

1. **PR size check:** count `git diff --name-only <defaultBranch> | wc -l`.
   - If `> maxPrFiles` (default 15): pause and offer **`/split-to-prs`** (`~/.agents/skills/split-to-prs/SKILL.md`) or an explicit single-PR override.
2. **Sync with default branch:** `git fetch origin` and merge `origin/<defaultBranch>` into the feature branch (verify `git merge-base --is-ancestor origin/<defaultBranch> HEAD`; never rebase/force-push). Re-run checks if the merge touched overlapping files.
3. **Push (separate confirmation):** confirm `Push branch?` before `git push -u origin <branch>`.
4. **Open PR:** draft PR title (`pr-title-convention.md`: `type: subject`, or `type(ID): subject` only if an ID already exists) and body (`### Summary`, `### Testing` with unchecked `- [ ]` steps including any manual checks from `plan.md`, and optional `### Demo` using `gh --attach` per `pr-quality-gate.md` §5a). Link `<docsDir>/<feature-id>/spec.md` in Summary. Confirm `Open PR` (draft | ready | edit) before running `gh pr create`.

### Case B: `workflow` is `branch-only` or `direct`

1. Summarize commits, verified `AC-*` coverage, and remaining manual checks.
2. If on a feature branch with `branch-only`, offer the exact `git checkout <defaultBranch> && git merge --no-ff <branch>` command (or execute only after explicit confirmation).
3. Ask separately before any `git push`.

## Step 5: Clean up ephemeral scratchpad

Once the PR is opened or the branch is shipped, offer to remove `<scratchpadDir>/<feature-id>/` (only if empty of unsaved notes; never delete `docs/sdlc/`). Print the final summary (PR URL or commit range, verified criteria count, and any remaining manual checks).
