# Cursor commands

After [`scripts/install.sh`](../scripts/install.sh), these files are symlinked into `~/.cursor/commands/`. Type `/` and the filename. `_shared/` does not appear in that menu.

The guide with the pipeline is [cursor/commands/README.md](../cursor/commands/README.md). This page is the index.

## Index

| Command | Category | When it earns its place |
| :--- | :--- | :--- |
| `/adr` | Docs | The decision is ready to write. Skill: `adr-authoring`. |
| `/technical-exploration` | Docs | You need what the code does today before that decision. |
| `/linkify-code-refs` | Docs | Citations like `File.php:67` should be permalinks. |
| `/jira-ticket` | Jira | Create or rewrite an issue with `acli`. |
| `/implement-ticket` | Jira | Plan only, then stop for approval. |
| `/ticket-plan` | Jira | Read the issue, ask, name the branch, write the plan. |
| `/ticket-build` | Jira | The plan is approved. Implement, then test. |
| `/ticket-ship` | Jira | Review, commit, merge default, push, open the pull request. |
| `/commit` | Git | You want a commit and a chance to reject the message. |
| `/pull-request` | Git | The branch is already committed. Open the pull request. |
| `/split-to-prs` | Git | More than 15 files, and you still want reviews to finish. |
| `/review` | Git | Look at your branch before any commit. |
| `/review-pr` | Git | Look at someone else's pull request before you post. |
| `/pr-review-artifact` | Git | Reviewers need a single HTML map of the diff. |
| `/pr-triage` | Git | Your pull request is open and not quiet. |
| `/fix-pr-conflicts` | Git | Conflicts, solved in a worktree that is not your current checkout. |
| `/session-start` | Meta | Start a usage bracket. |
| `/session-stop` | Meta | End it and summarize what ran. |
| `/find-skills` | Meta | Search [skills.sh](https://skills.sh/). Install that skill yourself. |
| `/worktree-parallel` | Meta | Two tickets, two directories, one repo. |

## Sequences that stay sane

1. **Decision:** `/technical-exploration`, then `/adr`.
2. **A change:** `/commit`, then `/pull-request`. No issue id. `/pr-triage` if the pull request comes back noisy.
3. **Pre-commit:** `/review`, then `/commit` only if you still want the commit.
4. **Tracker:** `/ticket-plan`, then `/ticket-build`, then `/ticket-ship`, only when an issue already exists.
5. **Metered:** `/session-start`, the work, `/session-stop`. The label can be a name or `none`.
6. **Large branch:** validate, then `/split-to-prs`.
7. **Someone else's PR:** `/review-pr`, or `/pr-review-artifact` when the file list is the wrong shape.

Claude Code loads the same names from `~/.claude/commands/`. See [claude-commands-catalog.md](claude-commands-catalog.md).
