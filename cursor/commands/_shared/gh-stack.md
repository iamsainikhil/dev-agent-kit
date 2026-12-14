# GitHub stacked pull requests (`gh stack`)

**Opt-in only.** `/split-to-prs` §2 asks the user explicitly before using this tool for an **Ordered chain** or **Hybrid** chained group — the default for chained slices is **sequential-draft PRs** (`split-to-prs` §4d-i: plain branches, plain `gh pr create --base <prior-branch>`, no `gh stack`). Reach for `gh stack` only when the user picks it; it has caused real rebase friction in practice, so don't default to it or assume it's wanted just because slices are ordered. Requires the **`github/gh-stack`** GitHub CLI extension — installed by **`./scripts/install.sh`** when `gh` is available, or install on demand once the user opts in.

**Docs:** [GitHub stacked PRs changelog](https://github.blog/changelog/2026-07-30-stacked-pull-requests-are-now-in-public-preview/) · `gh stack --help` · https://gh.io/stacks

## When to use

| Merge strategy | Tooling |
|----------------|---------|
| **Independent to master** | Normal `gh pr create --base <default>` per slice — **not** a GitHub stack |
| **Ordered chain** | **Default:** sequential-draft PRs (`split-to-prs` §4d-i, no `gh stack`). **Opt-in:** `gh stack` — ordered PR chain; each PR targets the layer below |
| **Hybrid** | Independent slices → normal PRs; each chained group → sequential drafts by default, `gh stack` only if the user opted in for that group |

Prefer **Independent** when slices have no ordering dependency. Within an ordered chain, prefer **sequential drafts** unless the user asks for `gh stack` specifically.

## PR titles (required — CI)

**Canonical rules:** **`pr-title-convention.md`** — every PR (including each stack slice) must use `<type>(<JIRA-ISSUE>): <subject>`.

**Stack-specific:** infer type per slice diff · same JIRA for all slices unless user says otherwise · never leave `gh stack submit --auto` titles unchanged.

## Prerequisite check

```bash
command -v gh >/dev/null || { echo "Install gh first"; exit 1; }
gh stack --help >/dev/null 2>&1 || gh extension install github/gh-stack
```

## Core workflow (split-to-prs)

0. **Integration branch push is optional** (`split-to-prs` §3.5) — not a prerequisite for `gh stack`. Push only if the user wants a remote demo reference or compare link; the local integration branch (or its backup ref) is enough for the file-list source of truth used when verifying the split.

1. **Plan slices** — branch names bottom → top; **PR title per slice** (`pr-title-convention.md`); ≤15 files each; **dependency map** per `split-to-prs` §3.0 (`provides` / `depends-on` · foundation before consumers).
2. **Build slice branches** — each slice branch contains only its files/commits; order foundation → consumer; **sequential** for stacks.
3. **Build gate each slice** — checkout slice branch tip · run `build-gate.md` (+ phpstan/lint) · **halt next slice until green** (`split-to-prs` §4b). Wrong order shows up here as import/module errors on middle layers.
4. **Initialize local stack** (optional, bottom → top):
   ```bash
   gh stack init --base <default> slice-1-branch slice-2-branch slice-3-branch
   ```
5. **Review each slice** — §7f-pre before opening PRs / marking ready (after §4b build green).
6. **Create draft PRs with proper titles** (preferred — CI-safe), bottom → top:
   ```bash
   # Slice 1 → default
   gh pr create --draft --base <default> --head slice-1-branch \
     --title "feat(PROJ-123): add reorder API contract" \
     --body-file .git/PR_BODY_slice1.md

   # Slice 2 → slice 1 branch (stack base)
   gh pr create --draft --base slice-1-branch --head slice-2-branch \
     --title "feat(PROJ-123): wire admin reorder UI" \
     --body-file .git/PR_BODY_slice2.md
   ```
7. **Link into GitHub stack** (PR numbers or branch names, bottom → top):
   ```bash
   gh stack link --base <default> <pr-or-branch-1> <pr-or-branch-2> <pr-or-branch-3>
   ```
8. **AskQuestion** before marking ready · report with `gh stack view`.

**Alternative (interactive terminal only):** `gh stack submit` **without** `--auto` — set each PR title in the TUI to `pr-title-convention.md` format before Ctrl+S.

**If `gh stack submit --auto` was used:** immediately fix every new PR before ready:
```bash
gh pr edit <num> --title "feat(PROJ-123): …"
```

Add `--open` / `gh pr ready` only after titles pass the convention above and §7f-pre is done.

## Existing PRs / branches (no local stack yet)

When slice branches or PRs already exist but are not linked as a stack:

```bash
gh stack link --base <default> branch-or-pr-1 branch-or-pr-2 branch-or-pr-3
# or: gh stack link 41 42 43
```

**Before link:** verify each PR title matches **`pr-title-convention.md`** — `gh pr edit` if not. `link` may create PRs with auto titles for branches without PRs; prefer **`gh pr create --title`** first, then link by PR number.

## Merge (user-driven)

Agents **do not** auto-merge stacks. When user asks to land the stack:

```bash
gh stack merge              # interactive — current stack
gh stack merge 42           # merge through PR #42
gh stack merge --yes --squash   # non-interactive
```

Merge queue support is progressive on GitHub — see changelog.

## Sync / rebase (after default moves)

After **`/ticket-ship` §7d** or when `origin/<default>` advances:

```bash
gh stack sync    # sync current stack with remote
gh stack rebase  # rebase stack when user asks or conflicts require it
```

Re-run §7f-pre on affected slices after rebase.

## Agent rules

- **PR title CI** — every stack PR title matches **`pr-title-convention.md`** before draft is marked ready.
- **Never** leave auto-generated `gh stack submit --auto` titles unchanged.
- **Never** manually set `--base` on stacked slice PRs incorrectly — slice 1 → `<default>`; slice *n* → slice *n−1* branch (or let `gh stack link` fix bases).
- **Never** force-push stack branches unless user explicitly approves (prefer `gh stack rebase` / `sync`).
- **Independent slices** stay out of `gh stack` — mixing one stack + independent PRs is fine (Hybrid).
- **AskQuestion** before `gh stack submit`, `gh stack link`, `gh stack merge`, and `gh stack unstack`.
- **Confirm the user actually opted into `gh stack`** for this chained group before using it — default is sequential drafts (`split-to-prs` §4d-i). Don't reach for this tool just because a chain exists.
- **Build gate before link** — every slice branch passed `build-gate.md` (and phpstan/lint) on its tip in stack order (`split-to-prs` §4b). Do not open a stack when a middle layer fails CI because a provider landed in a higher slice.
- Prefer **`gh stack view`** over hand-maintained “Stack: #41 → #42” notes in PR bodies (GitHub shows stack map).
