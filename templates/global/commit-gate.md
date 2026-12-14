## Git commits (global — always)

**Applies everywhere:** `/ticket-ship`, `/commit`, `/pr-triage`, `/fix-pr-conflicts`, `/split-to-prs`, and **ad-hoc chat** ("fix the tests", "fix the build", "fix CI", "fix phpstan", etc.).

Detail: **`~/.cursor/commands/_shared/commit-gate.md`** (or `~/.claude/commands/_shared/commit-gate.md`).

### Hard rule

**Never `git commit` without explicit user approval and an agreed commit message.**

A request to fix tests, build, lint, or CI is permission to **edit and re-run checks**. It is **not** permission to commit or push.

### Required flow (after any code change you might commit)

1. Re-run affected tests/build gates when relevant.
2. Show `git diff` (or `git diff --cached` if staged).
3. Propose **3 subject options** (`type: summary` per `pr-title-convention.md`). Use `type(ID): summary` only when an id is already known. Do not ask for one.
4. **AskQuestion** `Commit?` → **Commit** (pick subject) | **Adjust message** | **Skip** — **stop until answered**.
5. Only after **Commit**: `git add <explicit paths>` · `git commit -m "<chosen subject>"`.
6. **Push** is a separate **AskQuestion** — never bundled with commit approval.

### No exceptions

- Mid-session "fix tests" / "fix build" → still ask before commit.
- Review gate 1 approved apply → still ask message + permission before commit (gate 2).
- Pre-commit hook restaged files → re-show diff + **AskQuestion** (no auto-commit).
- Merge commits (`git merge`, conflict resolution) → propose message → **AskQuestion** before `git commit` (no silent `--no-edit`).

### Forbidden

- Committing because tests passed or the user asked only to fix something.
- Inferring and using a commit message without showing options and getting approval.
- `git push` without a separate **AskQuestion** after commit.
