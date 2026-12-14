---
name: worktree-parallel
description: "Run parallel work on the same repo in isolated git worktrees — Claude Code --worktree, Cursor Agent Worktree sessions, manual git worktree, one Jira ticket per branch, baseRef and cleanup. Use when juggling multiple tickets, agents, or terminals without file collisions."
---

# Parallel work with git worktrees

Official Claude Code reference: **[Run parallel sessions with worktrees](https://code.claude.com/docs/en/worktrees)**.

A **git worktree** is a second checkout of the **same** repo (shared history, shared `origin`) in another directory, usually on its **own branch**. Edits in worktree A never touch the working tree of B — ideal for **one Jira ticket per branch** while you keep `main` clean or keep another ticket open elsewhere.

---

## Mental model

| Goal | Approach |
| :--- | :--- |
| Two tickets, two branches, no collisions | **Two directories** — each is a worktree (or one is “main” checkout, one is `git worktree add …`). |
| Claude Code CLI in isolation | **`claude --worktree <name>`** — one terminal flag spins an isolated tree (see below). |
| Cursor parallel agents | **Agent / Plan chat** with session location **Worktree** + branch — Cursor creates the worktree and merges back on **Apply** (see **Cursor IDE** section below). |
| Cursor / VS Code “manual” | **`git worktree add`** yourself; **File → New Window** on each folder. |
| Subagents that must not stomp files | Claude Code: **`isolation: worktree`** on the subagent (see upstream docs). |

---

## Claude Code: `claude --worktree`

From the repo root:

```bash
claude --worktree feature-auth
claude --worktree bugfix-1234
claude --worktree   # auto name, e.g. bright-running-fox
```

By default Claude creates a worktree under **`.claude/worktrees/<value>/`** on a new branch **`worktree-<value>`**. Omitting the name generates one.

- **Trust:** First time in a repo, run **`claude`** once and accept workspace trust; otherwise **`--worktree`** may exit with an error (non-interactive **`-p`** skips trust per upstream security docs).
- **Ignore noise:** Add **`.claude/worktrees/`** to **`.gitignore`** so your main checkout does not show those paths as untracked (upstream tip).

**Branch from PR:**

```bash
claude --worktree "#1234"
```

Uses **`pull/<number>/head`** from **`origin`** (per upstream docs).

**Base for new worktrees:** Defaults to **`origin/HEAD`** (clean match to remote). To branch from **local HEAD** (carry unpushed / in-progress state), set in Claude Code settings:

```json
{
  "worktree": {
    "baseRef": "head"
  }
}
```

Only **`"fresh"`** or **`"head"`** — not arbitrary refs. See [worktree settings](https://code.claude.com/docs/en/worktrees#choose-the-base-branch).

**Custom creation:** Replace default behavior with a **`WorktreeCreate`** hook (see [hooks](https://code.claude.com/docs/en/hooks#worktreecreate)).

---

## Cursor IDE: built-in worktree sessions (parallel agents)

Cursor can run **multiple agents at once**, each in its **own git worktree**, without you running `git worktree add` by hand for every session. Practical walkthrough (session context **Worktree**, **Apply** / **Reject**, Plan + Agent, `.cursor/plans`):

**[Running parallel agents in Cursor with Git Worktree](https://engincanveske.substack.com/p/running-parallel-agents-in-cursor)** — Engincan Veske (Substack).

### Typical flow (matches the article)

1. **New chat** → set agent / session context to **Worktree** (and pick or let Cursor derive a **branch**).
2. Cursor **creates a branch + worktree** (often under a temp-style path), runs the agent on that **isolated copy**.
3. When the run finishes, you get a **full diff** → **Apply** (merge into your working branch) or **Reject** (discard worktree/branch). You can **review per file** before applying.
4. Open **another chat** with **Worktree** again for a second ticket — runs **in parallel** with the first.

**Plan + Agent:** Use **Plan** mode in one worktree chat for larger work, **Agent** mode in another for quick fixes — both support worktree context. **Save to Workspace** on a plan writes **`.cursor/plans/*.md`** so the agent (or you) can reference it during execution.

### Scope discipline

Parallel worktrees avoid **file-level** collisions while agents run, but if two agents touch the **same files**, you can still get **merge conflicts** when applying. Split work by **area** or **ticket** (same guidance as the article).

### “Automatic” like **`claude --worktree`**?

| Surface | What “automatic” means |
| :--- | :--- |
| **Claude Code** | **`claude --worktree <name>`** from the repo root creates the tree + branch in one shot ([docs](https://code.claude.com/docs/en/worktrees)). |
| **Cursor** | There is **no identical one-line CLI** shipped as part of this kit: parallel isolation is **built into the Agent/Plan UI** when you choose **Worktree** as the session location ([Substack guide](https://engincanveske.substack.com/p/running-parallel-agents-in-cursor)). “Automatic” = **one chat per ticket**, each configured once to **Worktree**, then run agents in parallel. |
| **Scriptable hybrid** | If you want **shell-driven** trees without Claude Code, use **`git worktree add …`** then **`cursor <path>`** (or **File → Open Folder**) so each ticket is a real directory you control — same isolation, more setup per tree. |

Cursor’s product UI evolves; if **Worktree** moves in settings, use in-app help for the current label.

---

## Plain Git (any tool — Cursor, VS Code, terminal)

Full control over path and branch name (`<user>/<TICKET>-<slug>`):

```bash
# New branch in a sibling directory
git fetch origin
git worktree add ../myrepo-PROJ-752-rate-limits -b you/PROJ-752-rate-limits origin/main

# Existing branch
git worktree add ../myrepo-PROJ-680-bugfix you/PROJ-680-bugfix
```

Then **`cd ../myrepo-PROJ-752-rate-limits`** and open that folder in the IDE / run **`claude`** there.

List / remove:

```bash
git worktree list
git worktree remove ../myrepo-PROJ-752-rate-limits
```

Use **`--force`** only when you intend to discard uncommitted work in that worktree (see [Git worktree](https://git-scm.com/docs/git-worktree)).

---

## Jira-style: one ticket → one branch → one directory

1. **Main checkout** (or a “stable” worktree): stay on **`main`**, pull, no ticket work — or use only for docs / small fixes.
2. **Per ticket:** create worktree + branch (Claude **`--worktree`** *or* **`git worktree add … -b <user>/<KEY>-<slug>`**).
3. **Naming:** `<username>/<TICKET_ID>-<description>`.
4. **Ship from that worktree:** run your usual **`/ticket-build`**, **`/ticket-ship`**, or **`gh pr create`** **from inside that directory** so `git` / `gh` see the correct branch.

### Fetching ticket / PR / doc info — use the right tool

| Need | Tool |
| :--- | :--- |
| Jira ticket title/fields (known ID) | `acli jira workitem view <ID> --json --fields summary` |
| GitHub PR details (known number/URL) | `gh pr view <number>` or `gh pr list` |
| Google Doc content (known URL) | `/-docs` skill |

When you already have a Jira key, pull request number, or doc URL, use that tool directly.

**Branch slug from Jira:**

```bash
acli jira workitem view PROJ-1366 --json --fields summary \
  | python3 -c “import sys,json; s=json.load(sys.stdin)['fields']['summary']; print(s)”
```

Kebab-case the summary, keep it short (3–5 words), prefix with username: `you/PROJ-1366-<slug>`.

---

## Copy gitignored config into new worktrees (`.worktreeinclude`)

Fresh worktrees do not copy untracked files. Add **`.worktreeinclude`** at repo root (**.gitignore**-style patterns) so matching **gitignored** files (e.g. **`.env`**, **`.env.local`**) are copied when Claude creates a worktree. Tracked files are not duplicated.

See [Copy gitignored files into worktrees](https://code.claude.com/docs/en/worktrees#copy-gitignored-files-into-worktrees).

---

## Cleanup (Claude vs manual)

- **Claude-managed sessions:** Cleanup rules depend on uncommitted / untracked / new commits; interactive exit may prompt. **`--worktree` + `-p`:** worktrees may **not** auto-remove — use **`git worktree remove`**. See [Clean up worktrees](https://code.claude.com/docs/en/worktrees#clean-up-worktrees).
- **Manual `git worktree add`:** You remove with **`git worktree remove <path>`** when done (after merge or abandon).

---

## See also (upstream)

- [Run parallel sessions with worktrees](https://code.claude.com/docs/en/worktrees) (Claude Code)
- [Running parallel agents in Cursor with Git Worktree](https://engincanveske.substack.com/p/running-parallel-agents-in-cursor) (Cursor UI — Plan / Agent, Apply / Reject)
- [Subagents + worktrees](https://code.claude.com/docs/en/worktrees#isolate-subagents-with-worktrees)
- [Run agents in parallel](https://code.claude.com/docs/en/agents) (compare isolation options)
