# Claude Code commands

Same kit, other door. [`scripts/install.sh`](../scripts/install.sh) symlinks [`claude/commands/`](../claude/commands/) into `~/.claude/commands/`. That covers the Claude Code CLI and the Claude extension in Cursor or VS Code.

`_shared/` is included by other commands. It is not a slash command. The behavioral source of truth matches [cursor-commands-catalog.md](cursor-commands-catalog.md). Claude files add the frontmatter Claude Code expects (`argument-hint`, and on some commands a title or visibility).

Skills are shared. Every `cursor/skills/<name>/SKILL.md` is linked into both `~/.cursor/skills/` and `~/.claude/skills/`. See [cursor/skills/README.md](../cursor/skills/README.md).

## Index

| Command | When it earns its place |
| :--- | :--- |
| `/technical-exploration` | Inventory the code before an ADR. |
| `/adr` | Write the decision. |
| `/linkify-code-refs` | Turn `File.php:67` into a permalink. |
| `/jira-ticket` | Create or rewrite a Jira issue with `acli`. |
| `/implement-ticket` | Plan, then stop. |
| `/ticket-plan` | Issue, questions, branch name, plan. |
| `/ticket-build` | Implement the approved plan, then test. |
| `/ticket-ship` | Review, commit, merge default, push, pull request. |
| `/commit` | Commit only after you pick the subject. |
| `/pull-request` | Open the pull request from an already committed branch. |
| `/split-to-prs` | Cut a validated branch into pull requests of at most 15 files. |
| `/review` | Review your branch before a commit. |
| `/review-pr` | Review someone else's pull request before you post. |
| `/pr-review-artifact` | One HTML map of a wide diff. |
| `/pr-triage` | Comments and CI on your open pull request. |
| `/fix-pr-conflicts` | Conflicts in a separate worktree. |
| `/session-start` / `/session-stop` | Bracket the session. |
| `/find-skills` | Search [skills.sh](https://skills.sh/). |
| `/worktree-parallel` | One worktree per ticket. |

## Settings worth flipping

Recommended extension settings, and the attribution block that drops the default co-author trailer, are in [INSTALL.md](../INSTALL.md).

Sessions that string these commands together: [PERSONAL_AI_WORKFLOWS.md](PERSONAL_AI_WORKFLOWS.md).
