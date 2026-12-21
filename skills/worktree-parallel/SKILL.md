---
name: worktree-parallel
description: >-
  Run parallel agent sessions on the same repository using isolated git worktrees
  (Claude Code --worktree, OpenCode parallel sessions/tabs, or manual git worktree
  add). Use when juggling multiple features, branches, or agents without file collisions.
---

# Parallel work with git worktrees

A **git worktree** is a second checkout of the same repository (shared git history and remotes) in another directory on its own branch. Edits in worktree A never touch worktree B, keeping `main` clean while multiple agents or tasks run in parallel.

## Approaches at a glance

| Goal | Approach |
| :--- | :--- |
| Claude Code CLI isolation | `claude --worktree <name>` spins up an isolated worktree and branch in one flag |
| Claude Code subagents | Set `isolation: worktree` on a subagent so parallel agents cannot overwrite each other |
| OpenCode parallel work | Create a worktree with `git worktree add <path> -b <branch>`, then run `opencode <path>` (or open a new tab in OpenCode Desktop / split terminal in VS Code) |
| Any editor or terminal | `git worktree add ../<repo>-<feature> -b <branch> origin/main`, then open that folder |

## Claude Code: `claude --worktree`

From the repo root:

```bash
claude --worktree feature-auth
claude --worktree fix-export
claude --worktree   # auto-generated name
```

Claude creates a worktree under `.claude/worktrees/<name>/` on branch `worktree-<name>`.

- Add `.claude/worktrees/` to `.gitignore` so your main checkout stays clean.
- Branch from a PR directly: `claude --worktree "#42"`.
- Copy gitignored local config (like `.env` or `.env.local`) into new worktrees using a repo-root `.worktreeinclude` file (`.gitignore`-style patterns).

Reference: [Claude Code worktrees documentation](https://code.claude.com/docs/en/worktrees).

## OpenCode + plain Git worktrees

Create a sibling directory per feature or branch:

```bash
git fetch origin
git worktree add ../myrepo-dark-mode -b you/dark-mode origin/main

# Run OpenCode CLI directly against the new worktree
opencode ../myrepo-dark-mode

# Or open in VS Code alongside your main window
code ../myrepo-dark-mode
```

To reuse an existing branch:

```bash
git worktree add ../myrepo-fix-export you/fix-export
```

If the project needs local `.env` files in the new worktree, copy them once after `git worktree add`.

## Scope discipline

Parallel worktrees prevent file-level collisions while agents run, but two branches modifying the same files will still produce merge conflicts later. Split parallel work by distinct features or modules.

## Listing and cleanup

```bash
git worktree list
git worktree remove ../myrepo-dark-mode
```

Never pass `--force` unless you explicitly intend to discard uncommitted edits in that worktree. After removing, prune stale metadata if needed (`git worktree prune`).
