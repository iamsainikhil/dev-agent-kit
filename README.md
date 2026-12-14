# dev-agent-kit

Slash commands for Cursor and Claude Code. They cover the moments an agent usually skips: reading what exists, waiting for a plan, and asking before the commit.

An agent can draft the ticket, name the branch, write the code, and open the pull request in one run. That is fast, and it is how you get a 40-file diff with a summary you did not write. This kit splits that run into commands you can refuse.

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="#pick-a-command">Pick a command</a> ·
  <a href="#workflows">Workflows</a> ·
  <a href="#repository-layout">Layout</a>
</p>

## Quick start

```bash
git clone https://github.com/iamsainikhil/dev-agent-kit.git
cd dev-agent-kit
chmod +x scripts/install.sh
./scripts/install.sh
```

Then type `/` in Cursor and pick a command. The same files are linked into `~/.claude/commands/` for Claude Code. `DRY_RUN=1 ./scripts/install.sh` prints the links and writes nothing.

<details>
<summary><strong>First-time checklist</strong></summary>

1. Clone this repo to a path you will keep. The install uses symlinks, so moving the clone breaks every command.
2. Run `./scripts/install.sh`.
3. Install [GitHub CLI](https://cli.github.com/) (`gh`) before any command that opens a pull request. Install the Atlassian CLI (`acli`) if the agent should read or write Jira.
4. Skim [Pick a command](#pick-a-command), then the longer maps: [commands](cursor/commands/README.md), [skills](cursor/skills/README.md), [workflows](docs/PERSONAL_AI_WORKFLOWS.md).

</details>

## Pick a command

| You are here | Type this |
| :--- | :--- |
| The diff is ready and you want to read the message before it lands | `/commit` |
| The branch is committed and you want a pull request | `/pull-request` |
| You want eyes on the branch before any commit | `/review` |
| The branch is past 15 files and the review would be a novel | `/split-to-prs` |
| The pull request is open, CI is red, comments are waiting | `/pr-triage` |
| GitHub says conflicts, and your checkout is a different branch | `/fix-pr-conflicts` |
| Someone else's pull request needs a real review | `/review-pr` |
| The diff is large and reviewers need a map, not a wall of files | `/pr-review-artifact` |
| An ADR would be a guess until you list what the code does today | `/technical-exploration`, then `/adr` |
| A doc says `File.php:67` and nobody can click it | `/linkify-code-refs` |
| You want a receipt for the session: what you did, which client, which commands | `/session-start`, then `/session-stop` |
| You do have a tracker, and the agent is already editing files | `/ticket-plan`, then `/ticket-build`, then `/ticket-ship` |

Personal work does not need an issue id. Branch names look like `you/invoice-export`. `/commit` and `/pull-request` are the whole loop. `/ticket-plan` exists for the days a tracker is actually in play, and it stops after the plan.

## What the commands refuse to do

- Commit without a message you picked. "Fix the tests" edits and re-runs. The commit still waits for the subject you choose.
- Show a plan and ask for approval in the same turn. The plan lands in chat first. The question comes after you have seen it.
- Open one pull request for a branch that grew past 15 files. `/ticket-ship` asks for a split. `/split-to-prs` cuts it into pull requests a person can finish.
- Resolve conflicts in the checkout you are using for something else. `/fix-pr-conflicts` uses a separate worktree, then hands the pull request back.

Pull request titles are `type: subject`. If the branch already contains an id such as `PROJ-123`, the title may be `type(PROJ-123): subject`. The commands do not ask you to invent one. Bodies follow [`.github/PULL_REQUEST_TEMPLATE.md`](.github/PULL_REQUEST_TEMPLATE.md): Summary, Testing, and an optional Demo.

## Workflows

### Decide, then write the ADR

```mermaid
flowchart LR
  A["/technical-exploration"] --> B["docs/explorations/*.md"]
  B --> C["/adr"]
  C --> D["docs/adr/*.md"]
```

Exploration is the inventory: routes, APIs, tests, and the gotcha that would make the ADR wrong. The ADR is the decision, the alternatives, and what is still open.

### A change, no tracker

```mermaid
flowchart LR
  W["Branch you/short-desc"] --> C["/commit"]
  C --> Size{">15 files?"}
  Size -->|no| P["/pull-request"]
  Size -->|yes| Split["/split-to-prs"]
  Split --> P
```

Commit shows the diff and waits for a subject. The pull request is Summary, Testing, and a Demo only when there is something to show.

### When you use a tracker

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

Plan names a branch like `you/PROJ-123-short-desc` and lists real paths. Build implements that list and adds tests. Ship reviews, commits, merges the latest default branch, pushes, and opens the pull request. Skip this path when there is no issue to read.

### Review someone else's pull request

```mermaid
flowchart LR
  URL["PR URL or number"] --> R["/review-pr"]
  R --> Post["Comments, after you approve the draft"]
```

`/review` is the same kind of pass on your own branch, before any commit. `/pr-review-artifact` is the other shape: one HTML file with the decision points, for a reviewer who will not read forty files in order.

## Where to read next

| If you want | Open |
| :--- | :--- |
| The command list with the pipeline | [cursor/commands/README.md](cursor/commands/README.md) |
| What each skill actually does | [cursor/skills/README.md](cursor/skills/README.md) |
| A session, start to stop | [docs/PERSONAL_AI_WORKFLOWS.md](docs/PERSONAL_AI_WORKFLOWS.md) |
| Indexes for Cursor and Claude | [docs/](docs/README.md) |
| Install paths and CLIs | [INSTALL.md](INSTALL.md) |

## Caveman (optional)

Global writing rules are generated from `templates/global/writing-style.md` into `~/.claude/CLAUDE.md`, `~/.cursor/CURSOR.md`, and `~/.cursor/rules/writing-style.mdc`. Edit the template, then re-run `./scripts/install.sh`. The rules are short on purpose: complete sentences, no filler, no em dashes.

## Repository layout

```
dev-agent-kit/
├── README.md
├── INSTALL.md
├── LICENSE
├── scripts/install.sh
├── docs/
├── .github/PULL_REQUEST_TEMPLATE.md
├── cursor/commands/    # /command files and _shared gates
├── cursor/skills/      # SKILL.md the commands follow
└── claude/commands/    # same commands, Claude Code frontmatter
```

Commands are the buttons. Skills are the instructions the agent follows after you press one. `_shared/` is neither: small snippets several commands include, such as the commit gate and the 15-file rule.

## Customizing

Edit the markdown, then re-run `./scripts/install.sh`. A command is `cursor/commands/<name>.md` (and the Claude twin). A skill is `cursor/skills/<name>/SKILL.md`. Keep the filenames. Other commands link to them.

## License

[MIT](LICENSE)
