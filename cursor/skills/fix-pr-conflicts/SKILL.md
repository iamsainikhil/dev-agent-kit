---
name: fix-pr-conflicts
description: >-
  Resolve merge conflicts on a GitHub PR inside an isolated git worktree, so the
  user's current local checkout (likely a different ticket/branch) is never
  touched. Use when a PR shows "This branch has conflicts that must be
  resolved" / mergeable: CONFLICTING, or the user asks to fix/resolve conflicts
  on a PR by number or URL. Not for triaging comments/CI/CI on your own
  just-shipped PR (see pr-triage) — this skill only resolves conflicts and
  pushes, then hands back to pr-triage or the user for the rest.
---

# Fix PR conflicts

Resolve merge conflicts on a PR without disturbing whatever the user has checked out locally right now.

**The whole point of this skill:** the user may be mid-work on a completely different ticket/branch in their primary checkout. `git checkout`-ing that away to fix someone else's (or an older) PR's conflicts — even temporarily — risks losing uncommitted work or leaving them on the wrong branch when they come back. **Isolate in a worktree, always, unless the PR's branch is already what's currently checked out.**

## Hard rules

- **Never `git checkout` / `git switch` the primary working directory to the PR's branch** unless it's already what's checked out there. Default is: leave the primary checkout exactly as found.
- **Never force-push, never `--no-verify`, never `git add -A`.** Stage only the files you resolved.
- **Prefer merge over rebase** to finish the conflict (same reasoning as `ticket-ship.md` §7d: merge preserves existing commit SHAs; a rebase would force a force-push, which is forbidden here too).
- **AskQuestion before every push.**
- **Never resolve a hunk by blindly taking `--ours` or `--theirs` wholesale without reading it.** That's how someone's real work quietly disappears — same failure mode as dropping files during a PR split (see `split-to-prs` §4f). Read both sides, understand what each was trying to do, and combine intentionally.
- **If the two sides changed the same behavior in genuinely incompatible ways** (not just textual overlap — actual conflicting intent), **halt and AskQuestion**. Summarize both sides in one or two lines each and let the user decide. Don't guess which side "wins."
- **Never delete the worktree without asking** — same caution as any destructive git op elsewhere in this kit.

## 1. Identify the PR and check whether isolation is even needed

```bash
gh pr view <number-or-url> --json number,url,headRefName,baseRefName,mergeable,mergeStateStatus,isCrossRepository,headRepositoryOwner
git rev-parse --abbrev-ref HEAD
git status -short
```

- No PR number/URL given → AskQuestion, or infer from current branch only if the user explicitly says "this PR" / "the PR I just opened."
- `mergeable` already `MERGEABLE` → nothing to do, tell the user and stop.
- `mergeable: UNKNOWN` → GitHub hasn't computed it yet; wait a few seconds and re-check once, or ask the user to confirm conflicts actually exist.
- **Current branch equals `headRefName` and working tree is clean:** isolation isn't buying anything — the user is already on this branch. Skip §2, operate directly in the current checkout, and proceed from §3.
- **Current branch equals `headRefName` but working tree is dirty:** that dirt might be unrelated in-progress work — AskQuestion before merging over it (stash first if the user confirms it's safe, never auto-stash).
- **Anything else (different branch, or same branch checked out in another worktree the user has open elsewhere):** go to §2 — always isolate.

## 2. Create the isolated worktree

**Never build a worktree by hand-picking `headRefName` for the git ref when the PR might be from a fork** (`isCrossRepository: true`) — `gh pr checkout` already knows how to add the fork remote and track it correctly. Use it from inside a fresh worktree:

```bash
REPO_NAME="$(basename "$(git rev-parse --show-toplevel)")"
WT_PATH="../${REPO_NAME}-pr-<number>-conflicts"

git fetch origin
git worktree add --detach "$WT_PATH" "origin/$(gh repo view --json defaultBranchRef -q .defaultBranchRef.name)"
(cd "$WT_PATH" && gh pr checkout <number>)
```

- If `git worktree add` refuses because the branch is already checked out elsewhere: that confirms the user already has this exact PR open in another window — tell them, and ask whether to work there instead or proceed anyway with a differently-named local branch (`gh pr checkout <number> --branch <alt-name>`) inside the new worktree.
- Wrap any `gh` command that must run from inside the worktree in a subshell — `(cd "$WT_PATH" && gh ...)` — rather than a bare `cd`, so the assistant's shell cwd doesn't silently drift away from the repo root for later, unrelated commands. Plain `git` commands can instead use `git -C "$WT_PATH" ...` throughout §3–§5.
- Log the path clearly in chat so the user can `cd` there themselves if they want to look.

## 3. Merge the base and surface conflicts

```bash
git -C "$WT_PATH" fetch origin
git -C "$WT_PATH" merge "origin/<baseRefName>"
```

(Use the resolved `baseRefName` from §1 — usually the repo default, but respect the PR's actual base, e.g. a stacked PR's base branch.)

No conflicts after all (merge completes clean) → skip to §5 push.

## 4. Resolve conflicts intelligently

```bash
git -C "$WT_PATH" diff --name-only --diff-filter=U
```

Per conflicted file:

1. **Understand both sides before touching markers** — `git -C "$WT_PATH" log --oneline <baseRefName>..<headRefName> -- <file>` and the reverse (`<headRefName>..<baseRefName> -- <file>`) to see what each branch was actually trying to do to this file.
2. Read the conflict markers in full context (not just the hunk) — open the file, don't grep-and-guess.
3. Resolve by combining both intents where they're compatible. Only pick one side wholesale when the other side's change to this exact hunk was fully superseded (e.g., a rename that already encompasses the other edit) — and say so in the summary, don't do it silently.
4. Genuinely incompatible changes (see Hard rules) → halt, AskQuestion with both sides summarized.
5. `git -C "$WT_PATH" add <file>` per resolved file — never a blanket `git add .`.

**Build/test gate before finishing the merge** — same bar as any other change in this kit:

- `the repository`: `build-gate.md` builds on the resolved tree.
- Changed PHP/TS: `phpstan analyze` on changed PHP · `npm run lint:errors` · `npx tsc --noEmit` if `.ts/.tsx` touched.
- Run the narrowest relevant tests for the conflicted files (sibling test suite, not the full suite).

Fix any failures from the resolution itself before continuing — a conflict "resolved" into a red build is not resolved.

**Commit merge (AskQuestion first — `commit-gate.md`):**

Show `git -C "$WT_PATH" diff --cached` · propose **3 subject options** (default: `chore(TICKET): merge <base> into <branch>`) → **AskQuestion** `Commit merge?` → **Commit** | **Adjust message** | **Skip** — stop until answered.

```bash
git -C "$WT_PATH" commit -m "<chosen subject>"
```

Never `git commit --no-edit` without this gate.

## 5. Push (AskQuestion first)

**AskQuestion** `Push resolved conflicts?` → **Push** | **Wait** — stop until answered, same as every other push gate in this kit.

```bash
git -C "$WT_PATH" push
```

Verify:
```bash
gh pr view <number> --json mergeable,mergeStateStatus
```
Confirm `mergeable: MERGEABLE`. If still `CONFLICTING`, something else moved the base since §3 — re-fetch and re-merge before reporting done.

## 6. Clean up (AskQuestion — don't auto-delete)

**AskQuestion** `Remove the worktree now that conflicts are pushed?` → **Remove** (`git worktree remove "$WT_PATH"`) | **Keep** (leave it — useful if `/pr-triage` or further review will follow up on this same PR).

Never remove with `--force` unless the user confirms there's nothing uncommitted left in it.

## 7. Report back

Keep it short:
- PR number/URL, base and head branches.
- Files that had conflicts, and one line each on how they were resolved (combined / one side superseded — never just "resolved").
- Build/test gate result.
- Push result + confirmed `mergeable: MERGEABLE`.
- Worktree path — kept or removed.
- Confirm the user's original checkout was never touched (state what branch it's still on).

**Handoff:** if CI, review comments, or CI still need attention on this PR, point to **`/pr-triage`** next — this skill only owns the conflict, not the rest of merge-readiness.
