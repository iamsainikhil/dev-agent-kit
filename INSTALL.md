# Install dev-agent-kit

```bash
cd dev-agent-kit && chmod +x scripts/install.sh && ./scripts/install.sh
```

Preview only:

```bash
DRY_RUN=1 ./scripts/install.sh
```

## What gets linked

| Target | Source in repo |
| :--- | :--- |
| `~/.cursor/commands/*.md` | `cursor/commands/` |
| `~/.claude/commands/*.md` | `claude/commands/` |
| `~/.cursor/skills/<dir>/` and `~/.claude/skills/<dir>/` | Each `cursor/skills/<dir>/` that contains `SKILL.md` |
| `~/.cursor/docs/implement-ticket-reference.md` | `docs/implement-ticket-reference.md` |
| `~/.claude/docs/implement-ticket-reference.md` | same file |

`install.sh` also writes writing-style rules from `templates/global/writing-style.md` into `~/.claude/CLAUDE.md`, `~/.cursor/CURSOR.md`, and `~/.cursor/rules/writing-style.mdc`.

## Claude Code extension

```json
{
  "claude-code.diff.autoOpen": true,
  "claude-code.diagnostics.includeInContext": true,
  "claude-code.statusLine.show": true
}
```

Claude Code CLI (`~/.claude/settings.json`), to drop the default co-author trailer:

```json
{
  "attribution": {
    "commit": "",
    "pr": ""
  }
}
```

## Prerequisites

| Tool | Used for |
| :--- | :--- |
| **GitHub CLI** (`gh`) | `/pull-request`, `/ticket-ship`, `/pr-triage`, `/split-to-prs`. Version 2.99.0 or newer for `--attach` |
| **`gh stack`** (`github/gh-stack`) | Optional stacked PRs. `install.sh` installs it when `gh` is present |
| **Atlassian CLI** (`acli`) | `/jira-ticket` and ticket commands that read Jira |

`/find-skills` needs the find-skills skill installed separately (`npx skills add` from [skills.sh](https://skills.sh/)).
