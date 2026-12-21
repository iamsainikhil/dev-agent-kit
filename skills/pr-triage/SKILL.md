---
name: pr-triage
description: >-
  Keep an open GitHub pull request merge-ready by triaging review comments, resolving
  merge conflicts (in an isolated worktree if needed), and fixing in-scope CI failures.
  Use when a PR has feedback, failing checks, or conflicts.
---

# PR triage

Bring an open pull request to a merge-ready state.

**Shared rules:** `~/.agents/dev-agent-kit/shared/harness-adapter.md`, `~/.agents/dev-agent-kit/shared/commit-gate.md`, `~/.agents/dev-agent-kit/shared/pr-quality-gate.md`.

## 1. Inspect PR, checks, and comments (parallel)

```bash
gh pr view --json number,url,state,mergeable,reviewDecision,comments
gh pr checks
gh pr diff --name-only
git fetch origin
git status --short
```

- **Merge conflicts (`mergeable: CONFLICTING`):** Resolve in place only when this PR's branch is already checked out in a clean working tree. Otherwise hand off to **`~/.agents/skills/fix-pr-conflicts/SKILL.md`** for isolated worktree resolution, then resume here. Never guess when two branches have genuinely incompatible intents.
- **Unresolved review comments (human or automated bots):** Read each cited location and verify whether the finding is real before acting. Skip false positives with a concise factual reply.
- **PR body edits:** Follow `pr-quality-gate.md` §5b. Never modify or drop an existing `### Demo` section containing screenshots, video embeds, or user media.

## 2. Fix verified issues and CI failures

- Fix in-scope CI failures caused by this PR's changes. Never weaken CI checks, linters, or tests to force a green build.
- If a failure looks unrelated to the diff, merge the latest base branch first and re-check.
- Present verified fixes with proposed changes, wait for **Gate 1** approval before editing, re-run affected checks, then follow **`commit-gate.md`** (Gate 2) before committing and ask separately before pushing.

## 3. Done

The PR is merge-ready when there are no merge conflicts, required CI checks are green, and every actionable review thread is resolved.
