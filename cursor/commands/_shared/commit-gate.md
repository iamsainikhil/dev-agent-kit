# Commit gate (shared)

**Global rule** — also inlined in **`~/.cursor/CURSOR.md`**, **`~/.claude/CLAUDE.md`**, and **`~/.cursor/rules/commit-gate.mdc`**.

**Applies to every workflow and ad-hoc request:** `/ticket-ship`, `/commit`, `/pr-triage`, `/fix-pr-conflicts`, `/split-to-prs`, `/review`, and chat like "fix the tests", "fix the build", "fix CI", "fix phpstan".

**Edit source:** `templates/global/commit-gate.md` · then `./scripts/install.sh`.

## Hard rule

**Never `git commit` without explicit user approval and an agreed commit message.**

"Fix the tests" / "fix the build" / "fix CI" = permission to **edit code and re-run checks**. It does **not** imply commit or push.

## Required flow

After any fix or change set you might commit:

1. Re-run affected tests/build gates when relevant.
2. Show `git diff` (or `git diff --cached` if staged).
3. Propose **3 subject options** — `type: summary` per **`pr-title-convention.md`**. Use `type(ID): summary` only when an id is already in the branch or the user supplied one. Do not ask for an id.
4. **AskQuestion** `Commit?` → **Commit** (pick one subject) | **Adjust message** | **Skip** — **stop until answered**.
5. Only after **Commit**: `git add <explicit paths>` · `git commit -m "<chosen subject>"` — subject only unless user asked for body/co-author (`/commit` §4–5).
6. **Push:** separate **AskQuestion** `Push?` — see `/ticket-ship` §7e · never bundle with step 4.

## Relationship to `/ticket-ship` fix discipline

| Step | Gate | What |
|------|------|------|
| Review / mechanical issue | **Gate 1** `Apply fixes?` | No edits until approved |
| After fixes applied | **Gate 2** `Commit fix(es)?` | Same as this doc steps 2–5 |

Gate 2 **is** this commit gate. Do not skip message options or permission because gate 1 already ran.

## No exceptions

- User said "fix tests" or "fix build" later in the same session → still steps 2–5 before any commit.
- User approved applying a fix → still steps 2–5 before commit.
- Pre-commit hook restaged files → re-show diff + **AskQuestion** (no auto-commit on retry).
- `/ticket-ship` §7c feature commits → **always** AskQuestion for subject before each `git commit` (no silent infer from group labels).
- Merge / conflict-resolution commits → propose message → **AskQuestion** before `git commit` (no silent `--no-edit`).

## Forbidden

- `git commit` because tests passed.
- Inferring commit message without showing 3 options and getting approval.
- Bundling commit approval with fix approval unless user explicitly asked for one combined gate.
- `git push` without separate **AskQuestion** after commit.

## Callers

| Workflow | Notes |
|----------|--------|
| `/commit` | Full staging + strategy flow; step 4 here = §3 Subject AskQuestion |
| `/ticket-ship` §7c | Per-group commit; always subject AskQuestion |
| `/ticket-ship` § Fix discipline | Gate 2 = this gate |
| `/review` | Apply gate separate; commit = this gate |
| `/pr-triage` | After CI/CI/comment fixes |
| `/fix-pr-conflicts` | Before merge commit and before push |
| `/split-to-prs` | Per-slice commits |
| Ad-hoc fixes | Always this gate before commit |
