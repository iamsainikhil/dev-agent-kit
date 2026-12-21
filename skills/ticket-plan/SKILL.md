---
name: ticket-plan
description: >-
  Plan a tracked issue implementation (phases 1 to 3): read GitHub Issue (gh) or Jira
  work item (acli), run clarifying questions, check or create a feature branch, and
  present a file-grounded plan before waiting for explicit approval.
---

# Ticket plan (phases 1 to 3)

Read issue -> clarify -> branch + plan. **Next:** after explicit approval, run `/ticket-build`.

**Also invoked by:** `/implement-ticket`.

**Deep reference (read § ticket-plan only if stuck):** `~/.agents/dev-agent-kit/docs/implement-ticket-reference.md`.

**Shared rules:** `~/.agents/dev-agent-kit/shared/harness-adapter.md`, `writing-style.md`, `a11y-gate.md`, `i18n-gate.md`. No implementation before plan approval; never skip Phase 2.

---

### 1. Read the issue (GitHub Issue or Jira)

Accept a GitHub issue number/URL (`#42`, `github.com/.../issues/42`), a Jira key (`[A-Z]{2,}-\d+`), or a pasted issue brief. If none was provided, ask once.

- **GitHub Issue (`gh`):**
  ```bash
  gh issue view <num> --json number,title,state,body,labels,comments,url
  ```
- **Jira (`acli`, optional):**
  ```bash
  acli jira workitem view <ID> --json --fields '*all'
  acli jira workitem comment list <ID> --json
  ```
  If `acli` is not authenticated, tell the user to run `acli jira auth login` and stop.

Summarize in <=6 lines: title, URL, intent, numbered acceptance criteria, and any open blockers. If the issue is already closed/done or has open blockers, confirm whether to proceed or stop.

### 2. Clarify (mandatory)

Ask 2 to 4 focused questions (`harness-adapter.md`) covering scope, edge cases, dependencies, and definition of done. If everything is genuinely unambiguous, say why in one line and confirm before drafting the plan. No plan or code yet.

### 3. Branch and plan

Run in parallel: `git rev-parse --abbrev-ref HEAD`, `gh repo view --json defaultBranchRef` (or `git symbolic-ref refs/remotes/origin/HEAD`), `git fetch origin`, `git status --short`.

| Case | Action |
| :--- | :--- |
| On default branch | Check commits behind `origin/<default>`, confirm branch name (`<user>/<ID>-<slug>` or `<user>/<slug>`), create with `git checkout -b <branch> origin/<default>` (never `-B`) |
| On feature branch | Confirm reuse; offer `git pull --ff-only` if behind `@{u}` |
| Dirty tree | Surface modified files and ask before switching; never auto-stash |

Research the codebase first (`Read`/`Grep`/`Glob`). Build the plan around **real file paths** split into **Core** and **Tests** sections.

**3a. Present plan (turn 1 only, mandatory):** Write the **full plan in the assistant message** and **end the turn**. Include:
- Branch and issue link
- Intent (1 to 2 sentences)
- Numbered **Core** steps with real file paths
- **Tests** (sibling test files and commands)
- **Accessibility** (`a11y-gate.md`) and **i18n** (`i18n-gate.md`) when UI or user-visible copy is touched
- Risks, open items, and estimated file count

**Never hide the plan behind a confirmation modal in the same turn.** Output the full plan text first so the user can read it.

**3b. Approval gate (turn 2+):** Confirm `Plan approval`: **Approve (proceed to /ticket-build)** | **Revise** | **Decline**. If the user already replied explicitly in chat (`approve`, `revise: ...`, `decline`), honor it without re-prompting.

**Stop here.** If >15 files or multiple unrelated surfaces are involved, note that `/split-to-prs` can split the validated branch at ship time.
