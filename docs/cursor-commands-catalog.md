# Global Cursor commands (`~/.cursor/commands/`)

After [`scripts/install.sh`](../scripts/install.sh), command files live in `~/.cursor/commands/`. See the [README](../README.md).

Each `.md` file becomes a `/<filename>` command. `_shared/` is not a command.

## Quick index

| Command | Category | Summary |
| :--- | :--- | :--- |
| `/adr` | Docs | Architecture decision record. Skill `adr-authoring` |
| `/technical-exploration` | Docs | What exists today, before an ADR |
| `/jira-ticket` | Jira | Create or edit an issue via `acli` |
| `/implement-ticket` | Jira | Alias for the plan phase, with two-turn approval |
| `/ticket-plan` | Jira | Ticket, questions, branch, plan |
| `/ticket-build` | Jira | Implement and test |
| `/ticket-ship` | Jira | Commits, merge default, push, pull request |
| `/commit` | Git | Conventional commit. Asks before a multi-commit split |
| `/pull-request` | Git | `gh pr create` with the generic body |
| `/split-to-prs` | Git | At most 15 files per pull request |
| `/review` | Git | Pre-commit review |
| `/review-pr` | Git | Review someone else's pull request |
| `/pr-review-artifact` | Git | HTML walkthrough |
| `/pr-triage` | Git | Comments, CI, conflicts |
| `/fix-pr-conflicts` | Git | Conflicts in a separate worktree |
| `/session-start` | Meta | Begin a usage bracket |
| `/session-stop` | Meta | End the bracket |
| `/find-skills` | Meta | Discover skills from [skills.sh](https://skills.sh/) |
| `/worktree-parallel` | Meta | Parallel worktrees |
| `/linkify-code-refs` | Docs | Permalink `file:line` references |

## Suggested workflows

1. **Decision:** `/technical-exploration` then `/adr`
2. **Delivery:** `/ticket-plan` then `/ticket-build` then `/ticket-ship`, then `/pr-triage` if needed
3. **Pre-commit review:** `/review`
4. **Metered session:** `/session-start` then work then `/session-stop`
5. **Large branch:** validate, then `/split-to-prs`
6. **Someone else's PR:** `/review-pr` or `/pr-review-artifact`

Claude Code uses the same filenames under `~/.claude/commands/`.
