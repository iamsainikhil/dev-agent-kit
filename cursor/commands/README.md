# Commands

Each `*.md` here becomes `/<name>`. Claude copies live in `claude/commands/`.

## Start here

| I want to… | Command |
|------------|---------|
| Deliver a Jira ticket | `/implement-ticket` or plan, then build, then ship |
| Draft or edit a Jira ticket | `/jira-ticket` |
| Commit staged work | `/commit` |
| Open a pull request only | `/pull-request` |
| Review before the pull request | `/review` |
| Split oversized work | `/split-to-prs` (at most 15 files each) |
| Review someone else's pull request | `/review-pr` |
| HTML walkthrough for reviewers | `/pr-review-artifact` |
| Fix comments or CI | `/pr-triage` |
| Fix merge conflicts without switching your current checkout | `/fix-pr-conflicts` |

## Delivery

```
/ticket-plan PROJ-####  →  plan in chat  →  Approve | Revise | Decline
/ticket-build           →  confirm the core works
/ticket-ship            →  commits → merge latest default → push → pull request
/pr-triage              →  optional; CI and comments
```

Build the full feature first. Opened pull requests stay at or under 15 files. Shared rules: `_shared/pr-quality-gate.md`.

Bracket usage with `/session-start` and `/session-stop`.

## By category

### Jira

| Command | One line |
|---------|----------|
| `/implement-ticket` | Router for the plan phase |
| `/ticket-plan` | Read Jira, clarify, branch, plan |
| `/ticket-build` | Implement, then tests |
| `/ticket-ship` | Review, commits, merge, push, pull request |
| `/jira-ticket` | Draft markdown or apply it in Jira (`acli`) |

### Git

| Command | One line |
|---------|----------|
| `/commit` | Conventional commit. Asks before a multi-commit split |
| `/pull-request` | `gh pr create` with Summary, Ticket, Testing, optional Demo |
| `/split-to-prs` | Split a validated branch into small pull requests |
| `/review` | Pre-commit review on your branch |
| `/review-pr` | Review someone else's pull request |
| `/pr-review-artifact` | HTML: summary, tabs, annotated diffs |
| `/pr-triage` | Your open pull request: comments and CI |
| `/fix-pr-conflicts` | Conflicts in an isolated worktree |

### Docs

| Command | One line |
|---------|----------|
| `/technical-exploration` | Pre-ADR discovery |
| `/adr` | Architecture decision record |
| `/linkify-code-refs` | Permalink file:line references |

### Meta

| Command | One line |
|---------|----------|
| `/session-start` / `/session-stop` | Usage bracket |
| `/worktree-parallel` | One worktree per ticket |
| `/find-skills` | Discover installable skills |

Deep reference, one section at a time: `docs/implement-ticket-reference.md`.

Skills: `cursor/skills/README.md`.

Workflow map: `docs/PERSONAL_AI_WORKFLOWS.md`.
