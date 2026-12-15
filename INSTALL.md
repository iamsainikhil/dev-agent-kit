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
| `~/.config/opencode/commands/*.md` | `cursor/commands/` (OpenCode reuses the Cursor variants) |
| `~/.cursor/skills/<dir>/`, `~/.claude/skills/<dir>/`, and `~/.config/opencode/skills/<dir>/` | Each `cursor/skills/<dir>/` that contains `SKILL.md` |
| `~/.cursor/docs/implement-ticket-reference.md` | `docs/implement-ticket-reference.md` |
| `~/.claude/docs/implement-ticket-reference.md` | same file |
| `~/.config/opencode/docs/implement-ticket-reference.md` | same file |

OpenCode notes: `_shared/` and `commands/README.md` are intentionally not linked into `~/.config/opencode/commands/`, because OpenCode registers every `.md` there as a slash command. Command bodies still reference `~/.cursor/...` paths and Cursor's `AskQuestion`; in OpenCode the agent reads those files from the Cursor links and maps `AskQuestion` to its `question` tool. Skills would also be discovered from `~/.claude/skills/` via OpenCode's compatibility path, so the OpenCode skills link is belt-and-braces, not a second copy. No OpenCode restart is needed after install: command and skill files reload live (run `/reload` to force it).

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
