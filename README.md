# dev-agent-kit

**Harness-agnostic Agent Skills, shared safety gates, slash commands, and a personal-project SDLC suite (`/sdlc-*`) built for Claude Code and OpenCode** (standalone CLI, Desktop, and VS Code extensions).

**Documentation site:** [iamsainikhil.com/dev-agent-kit](https://iamsainikhil.com/dev-agent-kit)

An agent can invent requirements, write 40 files, commit, and open a pull request in one run. That feels fast until you spend an hour undoing silent assumptions. This kit splits the work into clear, verifiable stages with explicit gates you can approve, revise, or refuse.

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="#personal-sdlc">Personal SDLC</a> ·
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

Preview without modifying `$HOME`: `DRY_RUN=1 ./scripts/install.sh`.

One installer wires three layers by default (add `--with-codex` if you also use Codex):

- **Claude Code (CLI + VS Code extension):** slash commands in `~/.claude/commands/`, skills in `~/.claude/skills/`, and managed global rules in `~/.claude/CLAUDE.md`.
- **OpenCode (CLI + Desktop + VS Code extension):** slash commands in `~/.config/opencode/commands/`, skills in `~/.config/opencode/skills/`, and managed global rules in `~/.config/opencode/AGENTS.md`.
- **Cross-harness standard (`~/.agents/`):** canonical skills in `~/.agents/skills/`, shared gates and SDLC templates in `~/.agents/dev-agent-kit/`, and `~/.agents/AGENTS.md` (auto-discovered by OpenCode, Codex, Gemini CLI, Amp, Windsurf, and other Agent Skills runtimes).

See [INSTALL.md](INSTALL.md) for VS Code extension settings, `--targets=...` filtering, and optional CLI prerequisites (`gh`, `acli`).

## Personal SDLC

Built from scratch for personal, indie, and open-source repositories. No Jira, no external wiki, and no corporate ceremony required: specs, plans, and immutable decisions live right inside your repo under `docs/sdlc/`.

```mermaid
flowchart LR
  Init["/sdlc-init"] --> Spec["/sdlc-spec\nspec.md"]
  Spec --> Review["/sdlc-review\n(optional deep)"]
  Review --> Plan["/sdlc-plan\nplan.md"]
  Plan --> Build["/sdlc-build\nslice + tests + verifier"]
  Build -->|next slice| Build
  Build --> Ship["/sdlc-ship\naudit + review + PR/merge"]
```

| Command | What it does |
| :--- | :--- |
| `/sdlc-init` | Creates `.sdlc/config.json` + `docs/sdlc/` and auto-detects test, lint, typecheck, and build commands |
| `/sdlc-spec` | Grounded discovery interview -> `docs/sdlc/<feature>/spec.md` with testable `AC-*` rules |
| `/sdlc-plan` | Codebase-researched slice plan with exact files and verify commands -> `docs/sdlc/<feature>/plan.md` |
| `/sdlc-review` | Read-only audit of spec/plan/decisions (add `deep` for a fresh read-only subagent pass) |
| `/sdlc-build` | Builds one slice at a time, runs tests, spawns an independent read-only verifier, stops at the commit gate |
| `/sdlc-decision` | Records a lightweight immutable trade-off under `docs/sdlc/<feature>/decisions/YYYY-MM-DD-<slug>.md` |
| `/sdlc-status` | Read-only dashboard of every feature's stage, slice progress, open questions, branch/PR, and next command |
| `/sdlc-ship` | Audits every `AC-*`, runs review and build gates, marks docs shipped, and optionally opens a PR |

Full walkthrough and workflow modes (`branch-and-pr`, `branch-only`, `direct`): [docs/sdlc-guide.md](docs/sdlc-guide.md).

## Pick a command

| You are here | Type this |
| :--- | :--- |
| Starting structured feature work in a personal repo | `/sdlc-init`, then `/sdlc-spec`, `/sdlc-plan`, `/sdlc-build`, `/sdlc-ship` |
| Returning to a project and want to see where features stand | `/sdlc-status` |
| Diff is ready and you want to pick the commit subject | `/commit` |
| Branch is committed and you want a pull request | `/pull-request` |
| Want multi-angle verified findings before opening a PR | `/review` |
| Branch crossed 15 files and needs reviewable slices | `/split-to-prs` |
| Open PR has failing CI, conflicts, or review comments | `/pr-triage` |
| PR has merge conflicts while you are on another branch | `/fix-pr-conflicts` |
| Reviewing someone else's pull request | `/review-pr` |
| Large PR needs a shareable HTML decision-risk map | `/pr-review-artifact` |
| Need a codebase inventory before writing a full ADR | `/technical-exploration`, then `/adr` |
| Markdown doc has bare `file.ts:42` refs to make clickable | `/linkify-code-refs` |
| Running two agents in parallel on the same repo | `/worktree-parallel` |
| Want a session receipt (surface, models, commands) | `/session-start`, then `/session-stop` |
| Working from an existing GitHub Issue or Jira ticket | `/ticket-plan`, `/ticket-build`, `/ticket-ship` |

Personal work never requires an issue id. Commit and PR titles default to `type: subject` (adding `(<ID>)` only when an issue id already exists in the branch or your prompt).

## What the commands refuse to do

- **Commit or push without explicit approval.** Asking an agent to "fix the tests" or "fix CI" edits and re-runs checks; committing still shows the diff, proposes 3 subjects, and waits for your pick (`shared/commit-gate.md`). Push is always a separate gate.
- **Hide a spec or plan behind an approval modal.** Full text is printed first so you read it before approving.
- **Dump raw subagent noise.** Review findings are verified against the actual code and sibling tests before you see them (`shared/review-gate.md`).
- **Open a 40-file monolithic PR by default.** Over 15 files hands off to `/split-to-prs` with mandatory file-parity verification so no file gets dropped.
- **Switch your active checkout to fix another PR's conflicts.** `/fix-pr-conflicts` isolates the merge in a separate git worktree.

## Workflows

### Quick change (no tracker, no spec)

```mermaid
flowchart LR
  W["Branch you/short-desc"] --> R["/review (optional)"]
  R --> C["/commit"]
  C --> Size{">15 files?"}
  Size -->|no| P["/pull-request"]
  Size -->|yes| Split["/split-to-prs"]
  Split --> P
```

### Decide, then write an ADR

```mermaid
flowchart LR
  A["/technical-exploration"] --> B["docs/explorations/*.md"]
  B --> C["/adr"]
  C --> D["docs/adr/*.md"]
```

### Review someone else's pull request

```mermaid
flowchart LR
  URL["PR URL or #"] --> R["/review-pr"]
  R --> Post["Verified copy-paste drafts, posted only on approval"]
```

## Global writing & commit rules

`./scripts/install.sh` injects managed sections from `templates/global/writing-style.md` and `templates/global/commit-gate.md` into `~/.claude/CLAUDE.md`, `~/.config/opencode/AGENTS.md`, and `~/.agents/AGENTS.md` without overwriting your existing notes: concise technical prose, complete sentences, no em dashes, no filler, and no silent commits.

## Repository layout

```text
dev-agent-kit/
├── README.md
├── INSTALL.md
├── LICENSE
├── .github/PULL_REQUEST_TEMPLATE.md
├── scripts/
│   ├── install.sh             # wires ~/.agents, ~/.claude, ~/.config/opencode (optional --with-codex)
│   └── validate-skills.py     # validates skills, commands, shared refs, SDLC templates, and hygiene
├── skills/                    # 26 canonical Agent Skills (8 sdlc-* + 18 git/PR/docs/tracker skills)
├── commands/                  # 28 thin slash-command routers (Claude Code + OpenCode)
├── shared/                    # 15 harness-agnostic workflow gates + harness-adapter.md
├── templates/
│   ├── global/                # AGENTS.md, CLAUDE.md, writing-style.md, commit-gate.md
│   └── sdlc/                  # starter config.json, spec.md, plan.md, decision.md
└── docs/                      # sdlc-guide.md, PERSONAL_AI_WORKFLOWS.md, commands-catalog.md
```

## Where to read next

| Topic | File |
| :--- | :--- |
| Personal SDLC walkthrough | [docs/sdlc-guide.md](docs/sdlc-guide.md) |
| Full command catalog | [docs/commands-catalog.md](docs/commands-catalog.md) |
| All 26 Agent Skills | [skills/README.md](skills/README.md) |
| Harness tool mapping (Claude Code, OpenCode, Codex) | [shared/harness-adapter.md](shared/harness-adapter.md) |
| End-to-end workflow shapes | [docs/PERSONAL_AI_WORKFLOWS.md](docs/PERSONAL_AI_WORKFLOWS.md) |
| Multi-harness install & VS Code setup | [INSTALL.md](INSTALL.md) |

## Customizing

Edit any skill under `skills/<name>/SKILL.md`, shared gate under `shared/`, template under `templates/`, or router under `commands/`. Run `python3 scripts/validate-skills.py` to check references and hygiene, then re-run `./scripts/install.sh` to refresh global installs.

## License

[MIT](LICENSE)
