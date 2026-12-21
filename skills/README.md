# Skills

Canonical Agent Skills in this repository. Each directory contains a `SKILL.md` (plus optional `references/` or `scripts/`) following the open Agent Skills specification.

Running `./scripts/install.sh` symlinks every skill into:
- `~/.agents/skills/<name>/` (cross-harness standard: OpenCode, Codex, Gemini CLI, Amp, Windsurf)
- `~/.claude/skills/<name>/` (Claude Code CLI and VS Code extension)
- `~/.config/opencode/skills/<name>/` (OpenCode CLI, Desktop, and VS Code extension)

## Personal SDLC

| Skill | Command | Purpose |
| :--- | :--- | :--- |
| `sdlc-init` | `/sdlc-init` | Bootstrap `.sdlc/config.json` and `docs/sdlc/` with auto-detected verification commands |
| `sdlc-spec` | `/sdlc-spec` | Conversational codebase-grounded interview -> `docs/sdlc/<feature>/spec.md` (first-read Summary + UI states + testable `AC-*`) |
| `sdlc-plan` | `/sdlc-plan` | Researched slice plan -> `docs/sdlc/<feature>/plan.md` (end-to-end flow, AC coverage, progress updates, mid-build revisions) |
| `sdlc-review` | `/sdlc-review` | Read-only 4-mode review: gaps, one-screen brief (`brief`), changes (`since`), or fresh-reader check (`deep`) |
| `sdlc-build` | `/sdlc-build` | Slice-by-slice build, tests, independent verifier (`references/verifier.md`), commit gate |
| `sdlc-status` | `/sdlc-status` | Cross-feature progress dashboard, branch/PR state, and next-step router |
| `sdlc-decision` | `/sdlc-decision` | Immutable feature or repo-wide decision records under `decisions/` |
| `sdlc-ship` | `/sdlc-ship` | Acceptance criteria audit, review/build gates, doc closeout, optional PR |

## Git & pull request workflows

| Skill | Command | Purpose |
| :--- | :--- | :--- |
| `commit` | `/commit` | Conventional commits, single vs focused multi-commit split, 3 subject options |
| `pull-request` | `/pull-request` | PR creation with conventional title, Summary/Testing/optional Demo (`--attach`), 15-file check |
| `review` | `/review` | Multi-angle read-only branch review with parallel reviewers and self-verify grind |
| `split-to-prs` | `/split-to-prs` | Slice a validated >15-file branch into independently testable PRs |
| `review-pr` | `/review-pr` | Review someone else's PR, verify findings against code, draft copy-paste comments |
| `pr-review-artifact` | `/pr-review-artifact` | Build a self-contained HTML decision-risk walkthrough for large PRs |
| `pr-triage` | `/pr-triage` | Resolve comments, conflicts, and CI on an open PR until merge-ready |
| `fix-pr-conflicts` | `/fix-pr-conflicts` | Resolve PR merge conflicts in an isolated git worktree |

## Architecture, docs & workspace

| Skill | Command | Purpose |
| :--- | :--- | :--- |
| `technical-exploration` | `/technical-exploration` | Grounded codebase inventory before writing an ADR |
| `adr-authoring` | `/adr` | Draft an Architecture Decision Record (`docs/adr/adr-<slug>.md`) |
| `linkify-code-refs` | `/linkify-code-refs` | Convert bare `file.ext:line` references into verified GitHub permalinks |
| `worktree-parallel` | `/worktree-parallel` | Parallel Claude Code (`--worktree`) and OpenCode (`git worktree`) workflows |
| `session-facilitator` | `/session-start`, `/session-stop` | Session usage and command receipt without inventing dollar amounts |

## Optional issue-tracker workflows

| Skill | Command | Purpose |
| :--- | :--- | :--- |
| `implement-ticket` | `/implement-ticket` | Entry-point router to `/ticket-plan` (phases 1 to 3) |
| `ticket-plan` | `/ticket-plan` | GitHub Issue or Jira planning (phases 1 to 3) |
| `ticket-build` | `/ticket-build` | Branch guard, core implementation, validation, focused tests (phases 4 to 6) |
| `ticket-ship` | `/ticket-ship` | Review, grouped commits, merge default, push, PR (phases 7 to 8) |
| `jira-ticket` | `/jira-ticket` | Create or edit Jira work items via `acli` and ADF conversion scripts |

## Adding a skill

1. Create `skills/<kebab-name>/SKILL.md` with YAML frontmatter (`name` matching folder name, `description` explaining when to trigger).
2. Add a thin router at `commands/<kebab-name>.md` if it should also be a `/slash` command.
3. Run `python3 scripts/validate-skills.py` and `./scripts/install.sh`.
