# GitHub stacked pull requests (`gh stack`)

**Opt-in only.** `/split-to-prs` §2 asks the user explicitly before using `gh stack` for an **Ordered chain** or **Hybrid** chained group. The default for chained slices is **sequential-draft PRs** (plain branches and plain `gh pr create --base <prior-branch>`). Reach for `gh stack` only when the user asks for it. Requires the `github/gh-stack` GitHub CLI extension.

## When to use

| Merge strategy | Tooling |
| :--- | :--- |
| **Independent to default** | Normal `gh pr create --base <default>` per slice (not a stack) |
| **Ordered chain** | **Default:** sequential-draft PRs (no `gh stack`). **Opt-in:** `gh stack` |
| **Hybrid** | Independent slices use normal PRs; chained groups use sequential drafts by default or `gh stack` if opted in |

## PR titles

Follow `pr-title-convention.md`: `<type>: <subject>` by default, or `<type>(<ID>): <subject>` only when an issue id already exists in the branch or user input. Never leave auto-generated `gh stack submit --auto` titles unchanged.

## Prerequisite check

```bash
command -v gh >/dev/null || { echo "Install gh first"; exit 1; }
gh stack --help >/dev/null 2>&1 || gh extension install github/gh-stack
```

## Core workflow (with `/split-to-prs`)

1. **Plan slices** bottom to top with PR titles (`pr-title-convention.md`), <=15 files each, and a dependency map (`provides` / `depends-on`).
2. **Build slice branches** sequentially in foundation-to-consumer order.
3. **Verify each slice** on its branch tip: run `build-gate.md`, lint, typecheck, and affected tests. Halt the next slice until green.
4. **Initialize local stack** (optional, bottom to top):
   ```bash
   gh stack init --base <default> slice-1-branch slice-2-branch slice-3-branch
   ```
5. **Create draft PRs with proper titles** bottom to top:
   ```bash
   gh pr create --draft --base <default> --head slice-1-branch \
     --title "feat: add export schema and serializer" \
     --body-file .git/PR_BODY_slice1.md

   gh pr create --draft --base slice-1-branch --head slice-2-branch \
     --title "feat: wire export CLI command" \
     --body-file .git/PR_BODY_slice2.md
   ```
6. **Link into GitHub stack** (after user confirms):
   ```bash
   gh stack link --base <default> <pr-or-branch-1> <pr-or-branch-2>
   ```
7. **Confirm** before marking PRs ready; inspect with `gh stack view`.

## Sync, rebase, and merge

- Sync/rebase when default moves: `gh stack sync` or `gh stack rebase` (re-run checks on affected slices after rebase).
- Never auto-merge stacks. When the user explicitly asks to merge: `gh stack merge` (or `gh stack merge <num>`).

## Agent rules

- Confirm before `gh stack submit`, `gh stack link`, `gh stack merge`, and `gh stack unstack`.
- Never force-push stack branches without explicit user approval.
- Every slice branch must pass `build-gate.md` and affected tests on its tip before linking.
