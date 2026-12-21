---
name: commit
description: >-
  Create conventional git commits from staged or unstaged changes with explicit
  staging confirmation, single vs focused multi-commit planning when >15 files,
  three subject options, and optional body or co-author trailer. Never auto-commits
  or auto-pushes.
---

# Commit staged changes

Optional detail: `~/.agents/dev-agent-kit/docs/implement-ticket-reference.md` § ticket-ship (Phase 7c).

**Shared rules:** `~/.agents/dev-agent-kit/shared/harness-adapter.md`, `~/.agents/dev-agent-kit/shared/commit-gate.md`, `~/.agents/dev-agent-kit/shared/pr-title-convention.md`, `~/.agents/dev-agent-kit/shared/review-gate.md`.

**Standalone `/commit` only.** `/ticket-ship` uses inline §7c (do not load this file during ship).

## Rules

- **`commit-gate.md`:** always confirm commit message and permission before `git commit` (including ad-hoc "fix tests/build" requests).
- Use the host confirmation tool (`harness-adapter.md`) for staging, commit strategy (single vs focused), 3 subject options, optional body, and optional co-author.
- Never infer a subject and commit without explicit approval.
- Subject option labels must be exact subject lines only.
- Never use HEREDOC or interactive git editors.

## Steps

### 1. Staged set

Run in parallel: `git status --short`, `git diff --cached --stat`, `git log -n 10 --oneline`, `git rev-parse --abbrev-ref HEAD`.

- **No staged files:** confirm `Stage files`: all (`git add -A`) | tracked (`git add -u`) | pick explicit paths | Cancel.
- If unstaged changes exist alongside staged ones, mention them and commit staged files only unless the user chooses otherwise.
- Count staged paths: `git diff --cached --name-only | wc -l`.

### 1b. Commit strategy

Always confirm when **>15 staged files** or when the diff mixes unrelated concerns:

| Option | When |
| :--- | :--- |
| **Focused commits (Recommended)** | >15 files or mixed concerns |
| **Single commit** | <=15 files and one concern, or user explicitly wants one commit |
| **Cancel** | Stop |

If >15 files and the user picks **Single commit**, note that PR quality gates target 15-file slices and confirm they want one large commit.

- **Focused commits:** follow **§ Focused commits** below.
- **Single commit:** continue to **§2** and **§ Single commit** (§3 to §6).

### 2. Type and prefix

- Default format: `type: subject`. Include `(<ID>)` (`type(<ID>): subject`) only when `[A-Z]{2,}-\d+` or `#\d+` is already in the branch name or supplied by the user. Do not ask for or invent an id.
- Infer `type` from the staged diff (if a branch prefix disagrees with the diff, trust the diff).

### 2b. Quick check on analyzable files

Run the repository's fast lint/typecheck check (if documented) on paths about to be committed. Skip for docs/config-only groups.

---

## Focused commits

Turn a large change set into small, cohesive commits (target <=15 files and one concern each).

### F1. Reset and inventory

If everything was staged together:

```bash
git reset HEAD
```

Inventory working tree (`git status --short`, `git diff --name-only`).

### F2. Propose groups

Cluster paths by one concern per commit in dependency order (shared gates/core modules before callers, source before install/docs):

```text
# | label | files | paths (summary) | proposed subject
1 | shared gates | 3 | shared/*.md | feat(shared): add harness-agnostic workflow gates
...
```

### F3. Approve plan

Confirm `Approve commit plan?`: **Approve all (Recommended)** | **Adjust** | **Single commit instead** | **Cancel**.

### F4. Execute each group (in order)

For each approved row:
1. `git add <explicit paths>` (never `git add -A`)
2. Propose **3 subject options** and confirm `Commit?` for this group (`commit-gate.md`)
3. Default: subject only (no body, no co-author unless requested)
4. `git commit -m "<chosen subject>"` and verify with §6
5. If a pre-commit hook fails or restages files, fix, re-show diff, and re-confirm (never `--no-verify` unless asked)

Print commit SHAs and subjects after the last group. **No push.**

---

## Single commit (§3 to §6)

### 3. Subject

Propose 3 subject options (`pr-title-convention.md`) and confirm `Commit message` (exact subject lines only).

### 4. Body (optional)

Confirm `Include body?`: **No (Recommended)** | **Yes**. If Yes, draft a short "why" body and preview before committing.

### 5. Co-author (optional)

Confirm `Add co-author?`:

| Option | Trailer |
| :--- | :--- |
| **No (Recommended)** | none |
| **Claude** | `Co-authored-by: Claude <noreply@anthropic.com>` |
| **Other** | User supplies `Name <email@example.com>` |

Use at most two `-m` flags (`git commit -m "<subject>"` or `git commit -m "<subject>" -m "<body>"`).

### 6. Verify

```bash
git log -1 --format=%s
git log -1 --format=%B
```

**No push.**
