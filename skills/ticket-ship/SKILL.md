---
name: ticket-ship
description: >-
  Ship a verified feature branch (phases 7 to 8): premise re-check, 15-file PR size
  check with /split-to-prs handoff, documented build and test gates, grouped commits
  with commit-gate confirmation, multi-angle review, merge default branch, push
  confirmation, and GitHub PR creation.
---

# Ticket ship (phases 7 to 8)

Mechanical checks -> grouped commits -> multi-angle review -> merge latest default -> push -> GitHub pull request.

**Deep reference (read § ticket-ship only if stuck):** `~/.agents/dev-agent-kit/docs/implement-ticket-reference.md`.

**Shared rules:** `~/.agents/dev-agent-kit/shared/harness-adapter.md`, `writing-style.md`, `commit-gate.md`, `review-gate.md`, `pr-quality-gate.md`, `pr-parity-gate.md`, `pr-title-convention.md`, `build-gate.md`, `workflow-speed.md`, `code-comment-rules.md`, `core-rethink-gate.md`.

Never auto-commit, auto-push, force-push, or open a PR without explicit confirmation gates.

---

### Pipeline

```text
7-pre (premise check) -> 7 (15-file check) -> 7a (local tests + lint + build)
  -> 7b/7c (grouped commits, clean tree)
  -> 7f-pre A+B+C (parallel reviewers + self-verify grind + parity checklist)
  -> [if fixes] Gate 1 apply -> Gate 2 commit (separate from feature commits)
  -> 7d (merge origin/<default>) -> 7e (confirm + push)
  -> [optional] 7f-pre D (draft PR + external automated review)
  -> 7f (confirm + ready PR)
```

### Fix discipline (mandatory)

1. **Gate 1 (`Apply fixes?`):** present verified findings with proposed fixes; edit nothing until approved.
2. **Gate 2 (`Commit fix(es)?`):** follow `commit-gate.md` (re-run checks, show diff, 3 subjects, confirm).
3. Never mix review fixes with uncommitted feature work. Finish §7b/§7c commits first, then land review fixes as separate commit(s).
4. If the user says the core design is overcooked, halt review patches and run `core-rethink-gate.md`.

---

### 7-pre. Premise re-check (30 seconds)

Quickly sanity-check the diff before running heavy gates:
1. **API & symbol names:** do endpoints, functions, and types accurately match what they mutate?
2. **Payload semantics:** do collection-mutating endpoints avoid deleting omitted rows when callers send partial/paginated slices?
3. **Terminology & data parity:** do names match existing codebase terms and data formats?

Skip for pure bugfixes or simple refactors.

### 7. PR size check

```bash
git diff --name-only <default> | wc -l
```

- **<=15 files:** continue to §7a.
- **>15 files:** do not open a monolithic PR by default. Confirm end-to-end validation (and demo media if UI), then confirm handing off to **`/split-to-prs`** (defaulting chained slices to sequential draft PRs; `gh stack` is opt-in).

### 7a. Mechanical gate

Run in parallel: affected unit/integration tests, linter, typechecker, and the repository's documented production build commands (`build-gate.md`). All must exit 0. Prune redundant tests (`pr-quality-gate.md` §1) and enforce `code-comment-rules.md` within edited hunks.

### 7b. Grouping

Run in parallel: `git status --short`, `git diff --name-only <default>`, `git diff --stat <default>`, `git log -n 10 --oneline`.

Propose numbered commit groups (core code before tests, migrations separate). Confirm `Commit groups?`: Approve all | Single commit | Adjust.

### 7c. Commits

For each group: `git add <explicit paths>` -> show `git diff --cached` -> propose **3 subject options** (`pr-title-convention.md`) -> confirm `Commit?` (`commit-gate.md`) -> `git commit -m "<subject>"`. Never `git add -A` or `--no-verify`.

### 7f-pre (Tracks A+B+C: local review on committed diff)

Follow `pr-parity-gate.md` and `review-gate.md`:
1. Launch tiered parallel read-only reviewers in **one turn** on `git diff <default>...HEAD` alongside Track C parity checklist.
2. Run self-verify grind and sibling test verification for behavioral findings.
3. Show one consolidated verified table with proposed fixes.
4. Apply fixes only via Gate 1 + Gate 2 (max 2 rounds).

### 7d. Merge latest default branch (merge, never rebase)

```bash
git fetch origin
git merge origin/<default>
git merge-base --is-ancestor origin/<default> HEAD
```

- On conflicts: halt, resolve with user, confirm merge commit message (`commit-gate.md`).
- If the merge touched overlapping files or shared config, re-run §7a checks.

### 7e. Push (separate confirmation)

Confirm `Push branch?`: **Push** | **Wait**. Only after approval run `git push -u origin <branch>` (or `git push`). Never force-push.

### 7f. Open or mark PR ready

1. Run in parallel: `gh repo view --json nameWithOwner,defaultBranchRef`, `git status --short`, `gh pr list --head "$(git rev-parse --abbrev-ref HEAD)" --json number,url,state,isDraft`.
2. Draft 3 title options (`pr-title-convention.md`: `type: subject`, or `type(ID): subject` only when an id already exists) and PR body (`### Summary`, `### Testing` with unchecked `- [ ]` steps, optional `### Demo` using `gh --attach` per `pr-quality-gate.md` §5a; preserve existing `### Demo` verbatim per §5b on edits).
3. Confirm `Open PR` (pick title + ready | draft | edit).
4. Create with `gh pr create --repo <slug> --base <default> --head <branch> --title "<title>" --body-file .git/PR_BODY.md [--attach ...] [--draft]` or mark an existing draft ready with `gh pr ready <num>`.

### 8. Wrap

Print the PR URL, check summary, and suggest `/pr-triage` if follow-up CI or review comments arrive. If shipped through `/split-to-prs`, include the §4f file-parity verification counts.
