# Fix PR conflicts

Resolve merge conflicts on a PR **in an isolated git worktree** — never touches the user's current local checkout, which may be a different ticket/branch entirely.

Read and follow: `~/.cursor/skills/fix-pr-conflicts/SKILL.md`

**Triggers:** `/fix-pr-conflicts <PR-number|URL>`, "fix the conflicts on PR #1234", "this PR has conflicts, resolve them", `mergeable: CONFLICTING` noticed during `/pr-triage`

**Isolation:** worktree at `../<repo>-pr-<number>-conflicts` via `gh pr checkout` (handles forks) · skip the worktree only when the PR's branch is already what's checked out locally · **AskQuestion** before push · **AskQuestion** before removing the worktree.

**Not for:** general PR triage (comments/CI/CI) — that's `/pr-triage`, which should hand off here for the conflict itself, then resume. Not for opening a new PR (`/ticket-ship`, `/pull-request`).
