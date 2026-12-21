# Commands catalog

Complete index of all 28 slash commands installed to **Claude Code** (`~/.claude/commands/`) and **OpenCode** (`~/.config/opencode/commands/`), backed by 26 canonical Agent Skills in `~/.agents/skills/`.

## Personal SDLC

| Command | Skill | Use when |
| :--- | :--- | :--- |
| `/sdlc-init` | `sdlc-init` | Bootstrapping `.sdlc/config.json` and `docs/sdlc/` in a personal repo |
| `/sdlc-spec` | `sdlc-spec` | Turning an idea, notes, or GitHub issue into a reviewable, testable `spec.md` (with UI state walkthroughs) |
| `/sdlc-plan` | `sdlc-plan` | Creating a codebase-researched `plan.md` (end-to-end flow, AC coverage, slices) or updating progress |
| `/sdlc-review` | `sdlc-review` | Read-only review: find gaps, one-screen brief (`brief`), diff since a prior review (`since`), or fresh-reader check (`deep`) |
| `/sdlc-build` | `sdlc-build` | Implementing one slice at a time with tests, fresh verifier, and commit gate |
| `/sdlc-status` | `sdlc-status` | Viewing feature stages, slice counts, open questions, branches, and next steps |
| `/sdlc-decision` | `sdlc-decision` | Recording an immutable technical, product, scope, or design decision |
| `/sdlc-ship` | `sdlc-ship` | Auditing acceptance criteria, running review/build gates, and shipping |

## Git & pull requests

| Command | Skill | Use when |
| :--- | :--- | :--- |
| `/commit` | `commit` | Staging and creating conventional commits (single or focused split when >15 files) |
| `/pull-request` | `pull-request` | Opening a GitHub PR with conventional title, Summary/Testing/optional Demo (`--attach`) |
| `/review` | `review` | Running a parallel multi-angle read-only review on your branch before PR |
| `/split-to-prs` | `split-to-prs` | Cutting a validated >15-file branch into independently testable PR slices |
| `/review-pr` | `review-pr` | Reviewing any GitHub PR by URL/number and drafting copy-paste review comments |
| `/pr-review-artifact` | `pr-review-artifact` | Creating a self-contained HTML decision-risk walkthrough for a large PR |
| `/pr-triage` | `pr-triage` | Triaging comments, conflicts, and CI failures on your open PR until merge-ready |
| `/fix-pr-conflicts` | `fix-pr-conflicts` | Resolving PR merge conflicts inside an isolated git worktree |

## Architecture & documentation

| Command | Skill | Use when |
| :--- | :--- | :--- |
| `/technical-exploration` | `technical-exploration` | Documenting existing routes, data models, APIs, and gotchas before an ADR |
| `/adr` | `adr-authoring` | Drafting an Architecture Decision Record under `docs/adr/adr-<slug>.md` |
| `/linkify-code-refs` | `linkify-code-refs` | Turning bare `file.ext:line` references in markdown into verified GitHub links |

## Workspace & discovery

| Command | Skill | Use when |
| :--- | :--- | :--- |
| `/worktree-parallel` | `worktree-parallel` | Running parallel Claude Code or OpenCode sessions via `git worktree` |
| `/session-start` | `session-facilitator` | Starting a metered work session bracket |
| `/session-stop` | `session-facilitator` | Closing a session bracket with surface, models, commands, and optional cost delta |
| `/find-skills` | *(external)* | Searching [skills.sh](https://skills.sh/) for additional open-source Agent Skills |

## Optional issue-tracker pipeline

| Command | Skill | Use when |
| :--- | :--- | :--- |
| `/implement-ticket` | `implement-ticket` | Entry-point alias for `/ticket-plan` (phases 1 to 3) |
| `/ticket-plan` | `ticket-plan` | Planning from a GitHub Issue (`gh`) or Jira issue (`acli`) |
| `/ticket-build` | `ticket-build` | Implementing an approved issue plan with branch guard and rethink gate |
| `/ticket-ship` | `ticket-ship` | Shipping a tracked branch through review, grouped commits, merge default, and PR |
| `/jira-ticket` | `jira-ticket` | Creating or editing Jira work items via `acli` and ADF scripts |
