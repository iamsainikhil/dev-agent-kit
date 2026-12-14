# Commit Staged Changes

Optional detail: `~/.claude/docs/implement-ticket-reference.md` § ticket-ship (Phase 7c)

Conventional commit. Wins over `caveman-commit`, HEREDOC user rules, and diff summaries.

**Standalone `/commit` only** — **`/ticket-ship` uses inline §7c** (never load this file). **During ship:** skip §2b CI (`review-gate.md` — already in §7f-pre A).

## Cursor

- **`commit-gate.md`** — **always** AskQuestion for commit message + permission before `git commit` (including ad-hoc "fix tests/build" that led here)
- **AskQuestion** for staging, **commit strategy** (single vs focused), subjects (3 options), body, co-author
- **Never** infer subject and commit without approval
- Subject options: `label` = exact subject line only (no descriptions)
- **Never** HEREDOC / editor

## Steps

### 1. Staged set

Parallel: `git status --short`, `git diff --cached --stat`, `git log -n 10 --oneline`, `git rev-parse --abbrev-ref HEAD`.

**No staged files** → AskQuestion `Stage files`: all (`git add -A`) | tracked (`git add -u`) | pick paths (`allow_multiple`) | Cancel.

Unstaged alongside staged → mention; commit staged only unless user chose `git add -A`.

Count staged paths: `git diff --cached --name-only | wc -l`.

### 1b. Commit strategy (AskQuestion)

**Always ask** when **>15 staged files** or when the diff clearly mixes unrelated concerns (e.g. new `_shared/` gates + `install.sh` + unrelated skill edits).

| Option | When |
|--------|------|
| **Focused commits (Recommended)** | >15 files · mixed concerns · user said one big commit does not make sense |
| **Single commit** | ≤15 files and one concern · or user explicitly wants one commit |
| **Cancel** | Stop |

**>15 files + user picks Single commit:** warn that review/PR gates use 15-file slices · confirm they accept one large commit.

**Focused commits** → **§ Focused commits** below (skip §3 single-commit subject gate until per-group).

**Single commit** → continue **§2** → **§ Single commit** (§3–6).

### 2. Type

- Title: `type: subject`. If the branch already contains `[A-Z]{2,}-\d+`, you may use `type(<ID>): subject`. Do not ask for an id. Do not invent one.
- Type: branch hint or **staged diff**; hint ≠ diff → trust diff

### 2b. CI preflight (analyzable paths)

Run on paths about to be committed (single commit: all staged; focused: **per group** before each `git commit`).

**`~/.claude/commands/_shared/review-gate.md`** on analyzable sources only. Skip docs/config-only groups. One-line `CI preflight: pass` per group or once for single commit.

---

## Focused commits

Turn one large staged/unstaged set into **several small commits** (target **≤15 files each**, one concern each).

### F1. Reset and inventory

If everything was staged for one giant commit:

```bash
git reset HEAD
```

Inventory working tree:

```bash
git status --short
git diff --name-only          # unstaged
git diff --cached --name-only # if anything still staged
```

Use **all paths the user intended to commit** (from §1 staging choice).

### F2. Propose groups (plan table)

Cluster paths by **one concern per commit**. Apply in order:

| Heuristic | Group together |
|-----------|----------------|
| **New `_shared/` snippet** | Each new gate/doc pair (`cursor` + `claude` mirrors) · e.g. `gh-stack.md`, `pr-parity-gate.md` |
| **Same command/skill pair** | `cursor/commands/X` + `claude/commands/X` · one skill folder |
| **Ship pipeline** | `ticket-ship`, `review-gate`, `pr-quality-gate`, `pr-parity-gate` when one §7f-pre change |
| **Feature slice** | `split-to-prs` skill + command · `jira-ticket` skill + templates + script + command |
| **Global install / docs last** | `scripts/install.sh`, `INSTALL.md`, `README.md`, `docs/*`, `templates/global/*`, `cursor/rules/*` after the code they install |
| **Dependency order** | Shared gates before commands that reference them · source before install script |
| **Top-level dir** (generic repos) | `libs/` · `react/` · `tests/` · `migrations/` when no finer split |

**Do not** mix unrelated product areas in one commit. **Do not** exceed **~15 files** per group when a clean split exists.

Show plan in chat:

```text
# | label | files | paths (summary) | proposed subject
1 | gh-stack shared | 2 | cursor+claude _shared/gh-stack.md | docs(_shared): add gh-stack guide for stacked pull requests
2 | ticket-ship §7f-pre | 2 | ticket-ship.md ×2 | docs(ticket-ship): §7f-pre pipeline and fix discipline
…
```

Draft **`proposed subject`** per row: `type(scope): imperative summary` · scope = folder or feature · match repo `git log` style · no ticket id unless branch has one.

### F3. Approve plan (AskQuestion)

`Approve commit plan?`

| Option | Action |
|--------|--------|
| **Approve all** | Execute **F4** in table order |
| **Adjust** | User names merge/split/reorder or new subjects · revise table · re-ask |
| **Single commit instead** | `git add` all paths · **§ Single commit** |
| **Cancel** | Stop · leave unstaged |

### F4. Execute each group (in order)

For each approved row:

1. `git add <explicit paths>` — **never** `git add -A`
2. **§2b** CI on this group's analyzable files (if any)
3. **3 subject options** → **AskQuestion** `Commit?` for **this group** (**`commit-gate.md`** — always, even when subjects seem obvious)
4. **Default:** no body · no co-author unless user asks
5. `git commit -m "<subject>"` — **§6 Verify** for this commit
6. Hook fail → fix · new commit · do not `--no-verify` unless asked

After last group: `git status --short` should be clean (for the intended commit set). Print summary: commit SHAs + subjects (newest first).

**No push.**

---

## Single commit (§3–6)

Use after **§1b Single commit** or **§ Focused F3 Single commit instead**.

### 3. Subject

3 options → AskQuestion `Commit msg` (full subject lines only).

### 4. Body (optional)

AskQuestion `Include body?`: **No** (default) | **Yes**

**Yes:** draft short body (why, not what) · preview → AskQuestion Apply | Revise | Cancel.

### 5. Co-author (optional)

AskQuestion `Add co-author?`:

| Option | Trailer |
|--------|---------|
| **No** (default) | — |
| **Cursor Agent** | `Co-authored-by: Cursor <cursoragent@cursor.com>` |
| **Other** | User provides `Name <email@example.com>` · confirm before commit |

**Commit command shape:**

- Subject only: `git commit -m "<subject>"`
- Subject + body: `git commit -m "<subject>" -m "<body>"`
- Subject + co-author: `git commit -m "<subject>" -m "Co-authored-by: …"`
- Subject + body + co-author: second `-m` with blank line before trailer

Use **one or two** `-m` flags total.

### 6. Verify

```bash
git log -1 --format=%s   # equals chosen subject
git log -1 --format=%B   # empty when no body/co-author
```

Hook fail → report · no `--no-verify` unless asked. **No push.**

## Constraints

`/ticket-ship` stays subject-only unless user overrides during ship | no amend (except approved reset) | no silent `git add` | no push | focused commits: **explicit paths per group only**
