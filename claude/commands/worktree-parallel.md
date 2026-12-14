# Worktree parallel (multi-ticket / multi-branch)

Use when you want **several branches of the same repo at once** without edits colliding — e.g. **one Jira ticket per branch**, each in its **own directory** (git worktree).

Read and follow: **`~/.cursor/skills/worktree-parallel/SKILL.md`** (from this bundle: `cursor/skills/worktree-parallel/SKILL.md`).

**Canonical upstream:** [Run parallel sessions with worktrees](https://code.claude.com/docs/en/worktrees) (Claude Code **`claude --worktree`**, …). **Cursor UI:** [parallel agents + worktrees](https://engincanveske.substack.com/p/running-parallel-agents-in-cursor) (session **Worktree**, Apply / Reject).

**Branch naming with Jira:** `git worktree add … -b <user>/<TICKET>-<slug>`, one checkout per ticket.

**Fetching info:**
- Jira ticket (known ID): `acli jira workitem view <ID> --json --fields summary`
- GitHub PR (known number): `gh pr view <number>`
- A doc the user already linked: read that URL or the pasted text

**Quick picks (ask user which applies):**

1. **Claude Code CLI** — `claude --worktree <short-name>` for an isolated session under **`.claude/worktrees/`** (see skill for trust + `.gitignore`).
2. **Cursor Agent / Plan** — new chat → session context **Worktree** + branch; parallel chats for parallel tickets; **Apply** / **Reject** on diff ([guide](https://engincanveske.substack.com/p/running-parallel-agents-in-cursor)).
3. **Manual git** — `git worktree add <sibling-path> -b <branch> [start-point]` then open that folder in a **separate** window (full control, scriptable).
4. **Existing branch** — `git worktree add <path> <existing-branch>` to work that branch in two places (rare; know why you need it).

Do **not** run destructive **`git worktree remove --force`** without explicit user confirmation if they may lose work.
