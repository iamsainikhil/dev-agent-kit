## Git commits (global, always)

**Applies everywhere:** `/commit`, `/sdlc-build`, `/sdlc-ship`, `/ticket-ship`, `/pr-triage`, `/fix-pr-conflicts`, `/split-to-prs`, `/review`, and **ad-hoc chat** ("fix the tests", "fix the build", "fix CI", "fix lint", etc.).

Detail: **`~/.agents/dev-agent-kit/shared/commit-gate.md`**. Host confirmation tool mapping: **`~/.agents/dev-agent-kit/shared/harness-adapter.md`**.

### Hard rule

**Never `git commit` without explicit user approval and an agreed commit message.**

A request to fix tests, build, lint, or CI is permission to **edit and re-run checks**. It is **not** permission to commit or push.

### Required flow (after any code change you might commit)

1. Re-run affected tests and build gates when relevant.
2. Show `git diff` (or `git diff --cached` if staged).
3. Propose **3 subject options** (`type: summary` per `pr-title-convention.md`). Use `type(ID): summary` only when an id already exists in the branch or the user supplied one. Do not ask for one.
4. **Confirm** (via the host's structured question tool, e.g. `AskUserQuestion` in Claude Code or `question` in OpenCode, or numbered options in chat) `Commit?`: **Commit** (pick subject) | **Adjust message** | **Skip**. **Stop until answered.**
5. Only after **Commit**: `git add <explicit paths>` and `git commit -m "<chosen subject>"`.
6. **Push** is a separate confirmation gate. Never bundle push with commit approval.

### No exceptions

- Mid-session "fix tests" or "fix build" still asks before commit.
- Review gate 1 approved apply still asks message and permission before commit (gate 2).
- Pre-commit hook restaged files: re-show diff and ask again (no auto-commit).
- Merge commits (`git merge`, conflict resolution): propose message and ask before `git commit` (no silent `--no-edit`).

### Forbidden

- Committing because tests passed or the user asked only to fix something.
- Inferring and using a commit message without showing options and getting approval.
- `git push` without a separate confirmation after commit.
