# Install dev-agent-kit

```bash
git clone https://github.com/iamsainikhil/dev-agent-kit.git
cd dev-agent-kit
chmod +x scripts/install.sh
./scripts/install.sh
```

Preview without modifying `$HOME`:

```bash
DRY_RUN=1 ./scripts/install.sh
```

Validate all skills, commands, shared gates, and SDLC templates:

```bash
python3 scripts/validate-skills.py
```

## What gets installed (default: `agents,claude,opencode`)

| Harness | Installed paths | Source in repo |
| :--- | :--- | :--- |
| **Canonical (`~/.agents`)** | `~/.agents/skills/<name>/` · `~/.agents/dev-agent-kit/{shared,templates,docs}` · `~/.agents/AGENTS.md` | `skills/`, `shared/`, `templates/sdlc/`, `docs/` |
| **Claude Code** (CLI + VS Code ext) | `~/.claude/commands/*.md` · `~/.claude/skills/<name>/` · `~/.claude/docs/` · `~/.claude/CLAUDE.md` | `commands/`, `skills/`, `docs/`, `templates/global/` |
| **OpenCode** (CLI + Desktop + VS Code ext) | `~/.config/opencode/commands/*.md` · `~/.config/opencode/skills/<name>/` · `~/.config/opencode/AGENTS.md` | `commands/`, `skills/`, `templates/global/` |

`install.sh` patches global instruction files (`~/.claude/CLAUDE.md`, `~/.config/opencode/AGENTS.md`, `~/.agents/AGENTS.md`, and `~/CLAUDE.local.md` if it already exists) inside `<!-- dev-agent-kit:start -->` ... `<!-- dev-agent-kit:end -->` markers so your own custom rules are preserved across re-runs.

## Optional installer flags

| Flag | What it does |
| :--- | :--- |
| `--targets=agents,claude` | Install only a subset of targets (`agents`, `claude`, `opencode`, `codex`, `cursor`) |
| `--with-codex` | Also copy regular prompt files into `~/.codex/prompts/*.md`, patch `~/.codex/AGENTS.md`, and add `project_doc_fallback_filenames = ["CLAUDE.md"]` to `~/.codex/config.toml` |
| `--with-cursor` | Also link legacy `~/.cursor/` mirrors |
| `--no-gh-stack` | Skip the optional `gh-stack` check |

## Claude Code setup (CLI + VS Code extension)

Install the CLI (`claude`) and optionally the **Claude Code** extension in VS Code. Recommended VS Code `settings.json`:

```json
{
  "claude-code.diff.autoOpen": true,
  "claude-code.diagnostics.includeInContext": true,
  "claude-code.statusLine.show": true
}
```

Optional Claude Code CLI setting (`~/.claude/settings.json`) to omit default commit/PR attribution trailers:

```json
{
  "attribution": {
    "commit": "",
    "pr": ""
  }
}
```

## OpenCode setup (CLI + Desktop + VS Code extension)

1. Install OpenCode CLI (`curl -fsSL https://opencode.ai/v2/install | bash` or `brew install anomalyco/tap/opencode-v2`), OpenCode Desktop (`brew install --cask opencode-desktop`), and optionally the **OpenCode** extension in VS Code (`sst-dev.opencode`, quick-launch with `Cmd+Esc` / `Ctrl+Esc`).
2. Run `./scripts/install.sh`. OpenCode automatically discovers:
   - Slash commands in `~/.config/opencode/commands/*.md` (live-reloaded without restarting; run `/reload` to force a refresh; `README.md` and `shared/` are excluded so non-command docs are not registered as slash commands)
   - Agent Skills in `~/.config/opencode/skills/` and `~/.agents/skills/`
   - Global rules in `~/.config/opencode/AGENTS.md` (with automatic `CLAUDE.md` fallback per project)

## Prerequisites

| Tool | Required? | Used for |
| :--- | :--- | :--- |
| **Git** + **Python 3** | Yes | Installer managed-block patching, validator, and git workflows |
| **GitHub CLI (`gh`)** | Optional | `/pull-request`, `/sdlc-ship` PR mode, `/review-pr`, `/pr-triage`, `/fix-pr-conflicts`, `/split-to-prs` (`gh >= 2.99.0` for `--attach`) |
| **`gh stack`** (`github/gh-stack`) | Opt-in | Stacked PRs only when explicitly selected in `/split-to-prs` |
| **Atlassian CLI (`acli`)** | Optional | `/jira-ticket` and Jira-backed `/ticket-plan` |
