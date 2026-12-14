---
name: pr-triage
description: >-
  Keep a PR merge-ready by triaging comments, resolving conflicts, fixing CI,
  and fixing CI.
  Use when the user invokes /pr-triage or asks to triage a PR after /ticket-ship.
---
# PR triage

Your job is to get this PR to a merge-ready state.

Check PR status, comments, and CI. Resolve issues until the PR is ready to merge.

## 1. GitHub PR + CI

**One shell batch:** `gh pr view --json number,url,state,mergeable,reviewDecision,comments` · `gh pr checks` · `gh pr diff --name-only` · `git fetch origin` · `git status -short`

- Conflicts (`mergeable: CONFLICTING`): only resolve in place when this PR's branch is already the current local checkout. If it isn't (or you're unsure — e.g. triaging a PR from a previous session, or a teammate's), don't `git checkout`/`git switch` the primary working directory to it — hand off to **`fix-pr-conflicts`** for worktree-isolated resolution, then resume triage here. Either way: abort and ask if the two sides' intents genuinely conflict, don't guess.
- Review **unresolved** comments (including Bugbot). Read only comment bodies and locations needed to act — not full JSON dumps. Validate Bugbot findings; skip invalid ones with a short reason.
- **PR description updates:** if fixing body text, **`pr-quality-gate.md` §5b** — never modify `### Demo` when it contains screenshots, video links, or user media; fetch current body and preserve Demo verbatim. To add media on explicit request: **AskQuestion `Demo files`** (attach in chat) → agent resolves path → `gh pr edit <num> --attach './file.png#alt'`.
- Fix **in-scope** CI failures from this PR's changes. Never weaken CI/workflows to greenwash. If failure looks unrelated, merge latest base branch first. Push fixes and re-watch until mergeable + green.

## 2. CI

Fix failures caused by this pull request. Do not weaken CI to force a green check. If the failure looks unrelated, merge the latest base branch first.

Present each verified fix, wait for approval, then commit with `commit-gate.md` before pushing.

## 3. Done

PR is merge-ready when: no conflicts, CI green, and actionable comments addressed.
