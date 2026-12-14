# PR triage

Keep the **current branch's PR** merge-ready: triage comments, fix CI, resolve conflicts, **monitor CI** via MCP.

Read and follow: `~/.cursor/skills/pr-triage/SKILL.md`

**Triggers:** `/pr-triage`, "triage this PR", after `/ticket-ship` when PR needs follow-up

**Typical loop:** check PR + CI → **CI MCP** (`the pull request list` → `the issue search` + `the quality gate`) → present finding + proposed fix → **AskQuestion** apply → **AskQuestion** commit → push → repeat until green + comments addressed + CI acceptable.

**PR body edits:** **`pr-quality-gate.md` §5b** — never modify `### Demo` when it has screenshots, video links, or user media; preserve that section verbatim. To add media on explicit request: auto-scan `~/Desktop` → **AskQuestion `Demo files`** (scanned picks or attach in chat) → resolve path → `gh pr edit <num> --attach './file.png#alt'`.

**CI MCP:** requires Docker + token per [CI MCP Setup](). Project key for : `:the repository`. Kit mirror: `the CI docs` in dev-agent-kit. **If MCP fails:** run `~/.claude/commands/_shared/review-gate.md` before skipping CI.

**Conflicts on a PR that isn't your current checkout:** hand off to **`/fix-pr-conflicts`** (worktree-isolated) rather than switching branches in place.

**Not for:** opening a new PR (use `/ticket-ship` or `/pull-request`). Pre-PR CI checks live in `/ticket-ship` §7f-pre.
