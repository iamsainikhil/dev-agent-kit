# Commands

Each `*.md` file in `commands/` becomes a `/<name>` slash command in both **Claude Code** (`~/.claude/commands/`) and **OpenCode** (`~/.config/opencode/commands/`) after running `./scripts/install.sh` (plus `~/.codex/prompts/` when installed with `--with-codex`).

Every command is a thin router pointing to a canonical Agent Skill under `skills/<name>/SKILL.md` (installed to `~/.agents/skills/`). Shared gates live in [`shared/`](../shared/README.md).

## Personal SDLC (spec -> plan -> build -> ship)

Built from scratch for solo and personal repositories. Specs, plans, and decisions live right inside your repo under `docs/sdlc/` with zero external tracker required.

| Command | Purpose |
| :--- | :--- |
| `/sdlc-init` | Create `.sdlc/config.json` + `docs/sdlc/` and auto-detect test, lint, typecheck, and build commands |
| `/sdlc-spec` | Conversational discovery interview grounded in the repo -> `docs/sdlc/<feature>/spec.md` (first-read Summary, UI states, testable `AC-*`) |
| `/sdlc-plan` | Codebase-researched slice plan with end-to-end flow, `AC coverage`, and verify commands -> `docs/sdlc/<feature>/plan.md` |
| `/sdlc-review` | Read-only 4-mode review: find gaps, one-screen brief (`brief`), changes since a commit/PR (`since`), or fresh-reader check (`deep`) |
| `/sdlc-build` | Implement one slice at a time with tests, independent read-only verifier, and commit gate |
| `/sdlc-status` | Read-only dashboard across `docs/sdlc/` showing stage, slice progress, open questions, branches, and next step |
| `/sdlc-decision` | Record a lightweight immutable decision under `docs/sdlc/<feature>/decisions/YYYY-MM-DD-<slug>.md` |
| `/sdlc-ship` | Audit acceptance criteria, run review/build gates, update docs to shipped, and optionally open a PR |

Full walkthrough: [`docs/sdlc-guide.md`](../docs/sdlc-guide.md).

## Git & GitHub delivery (no tracker needed)

| Command | Purpose |
| :--- | :--- |
| `/commit` | Conventional commit (`type: subject`), single or focused multi-commit plan (>15 files), 3 subject options |
| `/pull-request` | `gh pr create` with Summary, Testing, optional Demo (`--attach`), 15-file check, and build gate |
| `/review` | Multi-angle read-only branch review with parallel reviewers, self-verify grind, and two-gate fix loop |
| `/split-to-prs` | Split a validated >15-file branch into independently testable PR slices (sequential drafts default; `gh stack` opt-in) |
| `/review-pr` | Review any GitHub PR by URL or number, verify findings against code, and draft copy-paste comments |
| `/pr-review-artifact` | Generate one self-contained HTML decision-risk walkthrough for a large or high-risk PR |
| `/pr-triage` | Triage an open PR's review comments, conflicts, and CI failures until merge-ready |
| `/fix-pr-conflicts` | Resolve PR merge conflicts in an isolated git worktree without touching your active checkout |

## Architecture & docs

| Command | Purpose |
| :--- | :--- |
| `/technical-exploration` | Grounded inventory of existing code, routes, data models, tests, and gotchas before an ADR |
| `/adr` | Draft an Architecture Decision Record under `docs/adr/adr-<slug>.md` |
| `/linkify-code-refs` | Convert bare `file.ext:line` citations in markdown docs into verified GitHub permalinks |

## Sessions, worktrees, and discovery

| Command | Purpose |
| :--- | :--- |
| `/session-start` / `/session-stop` | Bracket a session and print a receipt of surface, models, commands, and optional usage delta |
| `/worktree-parallel` | Run parallel Claude Code or OpenCode sessions in isolated git worktrees |
| `/find-skills` | Search and install additional Agent Skills from [skills.sh](https://skills.sh/) |

## Optional: external issue tracker

| Command | Purpose |
| :--- | :--- |
| `/implement-ticket` / `/ticket-plan` | Read a GitHub Issue (`gh`) or Jira issue (`acli`), clarify, check branch, present file-grounded plan |
| `/ticket-build` | Branch guard, core implementation, user validation (with holistic rethink gate), and focused tests |
| `/ticket-ship` | Premise check, 15-file check, grouped commits, review gate, merge default, push, and PR |
| `/jira-ticket` | Create or edit Jira issues via `acli` with human-readable ADF formatting |
