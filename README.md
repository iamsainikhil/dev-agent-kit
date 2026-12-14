# dev-agent-kit

Cursor commands, Claude Code commands, and agent skills for documentation, Jira, and GitHub pull requests.

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="#what-you-get">What you get</a> ·
  <a href="#repository-layout">Layout</a> ·
  <a href="#workflows">Workflows</a>
</p>

## Quick start

```bash
git clone https://github.com/iamsainikhil/dev-agent-kit.git
cd dev-agent-kit
chmod +x scripts/install.sh
./scripts/install.sh
```

Then in Cursor, type `/` and pick a command such as `/adr`, `/ticket-plan`, or `/pull-request`. The same command files are linked into `~/.claude/commands/` for Claude Code.

**Claude Code extension (Cursor / VS Code):**

```json
{
  "claude-code.diff.autoOpen": true,
  "claude-code.diagnostics.includeInContext": true,
  "claude-code.statusLine.show": true
}
```

<details>
<summary><strong>First-time checklist</strong></summary>

1. Clone this repo to a stable path. Symlinks point here.
2. Run `./scripts/install.sh` (`DRY_RUN=1` previews the links).
3. Install [GitHub CLI](https://cli.github.com/) (`gh`) for pull requests. Install the Atlassian CLI (`acli`) if you create Jira issues from the agent.
4. Browse [cursor/commands/README.md](cursor/commands/README.md), [docs/cursor-commands-catalog.md](docs/cursor-commands-catalog.md), and [docs/claude-commands-catalog.md](docs/claude-commands-catalog.md).
5. Skills: [cursor/skills/README.md](cursor/skills/README.md).

</details>

## Caveman (optional)

Global writing rules are generated from `templates/global/writing-style.md` into:

- `~/.claude/CLAUDE.md`
- `~/.cursor/CURSOR.md`
- `~/.cursor/rules/writing-style.mdc`

Edit the template, then re-run `./scripts/install.sh`.

## What you get

| Area | Contents |
| :--- | :--- |
| **Documentation** | `/technical-exploration`, `/adr` |
| **Jira** | `/jira-ticket`, `/implement-ticket`, `/ticket-plan`, `/ticket-build`, `/ticket-ship` |
| **Git / GitHub** | `/commit`, `/pull-request`, `/split-to-prs`, `/review`, `/review-pr`, `/pr-review-artifact`, `/pr-triage`, `/fix-pr-conflicts` |
| **Meta** | `/session-start`, `/session-stop`, `/find-skills`, `/worktree-parallel`, `/linkify-code-refs` |
| **Reference** | [docs/implement-ticket-reference.md](docs/implement-ticket-reference.md) |

<details>
<summary><strong>Command cheat sheet</strong></summary>

| Command | Role |
| :--- | :--- |
| `/technical-exploration` | Markdown notes on what exists today, before an ADR |
| `/adr` | Architecture decision record |
| `/jira-ticket` | Create or edit a Jira issue from markdown |
| `/implement-ticket` | Router: plan, then stop for approval |
| `/ticket-plan` | Read the ticket, clarify, name a branch, write a plan |
| `/ticket-build` | Implement, verify, add tests |
| `/ticket-ship` | Commits, merge latest default branch, push, open a PR |
| `/review` | Pre-commit review without shipping |
| `/pr-triage` | Comments, CI, and conflicts until the PR is merge-ready |
| `/fix-pr-conflicts` | Resolve a PR's conflicts in a separate git worktree |
| `/commit` | Conventional commit. More than 15 files asks for a split plan |
| `/pull-request` | `gh pr create` with a generic body |
| `/split-to-prs` | Split a validated branch into pull requests of at most 15 files |
| `/review-pr` | Review someone else's pull request |
| `/pr-review-artifact` | One HTML file that walks reviewers through decision points |
| `/session-start` / `/session-stop` | Bracket a session and summarize usage |
| `/find-skills` | Discover skills via [skills.sh](https://skills.sh/) when that skill is installed |
| `/worktree-parallel` | Parallel branches in separate worktrees |
| `/linkify-code-refs` | Turn `File.php:67` mentions into GitHub permalinks |

</details>

## Repository layout

```
dev-agent-kit/
├── README.md
├── INSTALL.md
├── LICENSE
├── scripts/install.sh
├── docs/
├── .github/PULL_REQUEST_TEMPLATE.md
├── cursor/commands/
├── cursor/skills/
└── claude/commands/
```

## Workflows

### Documentation

```mermaid
flowchart LR
  A["/technical-exploration"] --> B["docs/explorations/*.md"]
  B --> C["/adr"]
  C --> D["docs/adr/*.md"]
```

### Ticket: plan, build, ship

```mermaid
flowchart LR
  P["/ticket-plan"] --> B["/ticket-build"]
  B --> S["/ticket-ship"]
  S --> Size{">15 files?"}
  Size -->|no| PR["Pull request"]
  Size -->|yes| Split["/split-to-prs"]
  Split --> PR
  PR --> T["/pr-triage"]
```

### Review someone else's PR

```mermaid
flowchart LR
  URL["PR URL or number"] --> R["/review-pr"]
  R --> Post["Line comments or a summary, after you approve"]
```

Pull request bodies use [`.github/PULL_REQUEST_TEMPLATE.md`](.github/PULL_REQUEST_TEMPLATE.md): Summary, Ticket, Testing, and an optional Demo. Titles follow `type(TICKET): subject` (`pr-title-convention.md`).

## Customizing

Edit markdown under `cursor/commands/` or `claude/commands/`, then re-run `./scripts/install.sh`. Skills live in `cursor/skills/<name>/SKILL.md`.

## License

[MIT](LICENSE)
