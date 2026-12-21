# Commit gate (shared)

**Global rule** also synced into `~/.claude/CLAUDE.md`, `~/.config/opencode/AGENTS.md`, and `~/.agents/AGENTS.md`.

**Applies to every workflow and ad-hoc request:** `/commit`, `/sdlc-build`, `/sdlc-ship`, `/ticket-ship`, `/pr-triage`, `/fix-pr-conflicts`, `/split-to-prs`, `/review`, and ad-hoc chat like "fix the tests", "fix the build", "fix CI", "fix lint".

**Edit source:** `templates/global/commit-gate.md`, then re-run `./scripts/install.sh`.

## Hard rule

**Never `git commit` without explicit user approval and an agreed commit message.**

"Fix the tests", "fix the build", or "fix CI" is permission to **edit code and re-run checks**. It does **not** imply commit or push.

## Required flow

After any fix or change set you might commit:

1. Re-run affected tests and build gates when relevant.
2. Show `git diff` (or `git diff --cached` if staged).
3. Propose **3 subject options** formatted as `type: summary` per `pr-title-convention.md`. Use `type(ID): summary` only when an id already exists in the branch or the user supplied one. Do not ask for an id.
4. **Confirm** (`harness-adapter.md` structured question tool or chat prompt) `Commit?`: **Commit** (pick one subject) | **Adjust message** | **Skip**. **Stop until answered.**
5. Only after **Commit**: `git add <explicit paths>` and `git commit -m "<chosen subject>"` (subject only unless user asked for body or co-author).
6. **Push:** separate confirmation gate `Push?`. Never bundle push with step 4.

## Relationship to fix discipline

| Step | Gate | What |
| :--- | :--- | :--- |
| Review or mechanical issue | **Gate 1** `Apply fixes?` | No edits until approved |
| After fixes applied | **Gate 2** `Commit fix(es)?` | Same as steps 2 to 5 above |

Gate 2 **is** this commit gate. Do not skip message options or permission because gate 1 already ran.

## No exceptions

- User said "fix tests" or "fix build" later in the same session: still run steps 2 to 5 before any commit.
- User approved applying a fix: still run steps 2 to 5 before commit.
- Pre-commit hook restaged files: re-show diff and ask again (no auto-commit on retry).
- Per-group commits in `/commit`, `/sdlc-build`, `/ticket-ship`: always confirm subject before each `git commit` (no silent inference from group labels).
- Merge or conflict-resolution commits: propose message and confirm before `git commit` (no silent `--no-edit`).

## Forbidden

- Running `git commit` because tests passed.
- Inferring a commit message without showing 3 options and getting approval.
- Bundling commit approval with fix approval unless the user explicitly asked for one combined gate.
- Running `git push` without a separate confirmation after commit.

## Callers

| Workflow | Notes |
| :--- | :--- |
| `/commit` | Full staging and strategy flow; step 4 here is the subject gate |
| `/sdlc-build` / `/sdlc-ship` | Per-slice and final closeout commits |
| `/ticket-ship` §7c and Fix discipline | Per-group commits and Gate 2 |
| `/review` | Apply gate is separate; commit uses this gate |
| `/pr-triage` | After CI or review comment fixes |
| `/fix-pr-conflicts` | Before merge commit and before push |
| `/split-to-prs` | Per-slice commits |
| Ad-hoc fixes | Always this gate before commit |
