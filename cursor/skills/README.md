# Skills

Commands are the buttons. Skills are the instructions the agent follows once you press one.

`scripts/install.sh` symlinks every folder here that contains `SKILL.md` into `~/.cursor/skills/<dirname>/` and `~/.claude/skills/<dirname>/`. The agent loads a skill when the command says to, or when your prompt matches the skill description.

## Decide before you design

| Skill | Reach for it when |
| :--- | :--- |
| **technical-exploration** | An ADR would be a guess. You need routes, UI, APIs, tests, and the gotcha written down first. Command: `/technical-exploration`. |
| **adr-authoring** | The exploration exists and the decision is the missing piece: context, alternatives, consequences, open items. Command: `/adr`. |
| **linkify-code-refs** | The doc says `File.php:67` and a reviewer cannot click it. The skill finds the file and writes a GitHub permalink. Command: `/linkify-code-refs`. |

## Optional: a tracker

Personal work does not need these. Use them when an issue tracker is actually part of the session.

| Skill | Reach for it when |
| :--- | :--- |
| **jira-ticket** | You have markdown and need a Jira issue, or you have `PROJ-123` and the description is stale. Uses `acli`. Asks for the project key. Command: `/jira-ticket`. |
| **session-facilitator** | You want a bracket around the work: a label, which client, which commands, and a stop summary. It does not invent a dollar amount. A tracker id is optional. Commands: `/session-start`, `/session-stop`. |

Plan, build, and ship (`/ticket-plan`, `/ticket-build`, `/ticket-ship`) follow `docs/implement-ticket-reference.md` one section at a time. There is no separate skill for those three. With no issue to read, use `/commit` and `/pull-request` instead.

## Get the pull request through review

| Skill | Reach for it when |
| :--- | :--- |
| **split-to-prs** | The branch is validated and past 15 files. Each slice should be a pull request someone can review in one sitting. Command: `/split-to-prs`. |
| **review-pr** | The pull request is someone else's, or yours, and you want findings checked against the code before anything is posted. Command: `/review-pr`. |
| **pr-review-artifact** | Reviewers will not walk the files in order. You want one HTML page: summary, tabs, annotated diff, decision points. Command: `/pr-review-artifact`. |
| **pr-triage** | The pull request is yours and it is not quiet yet: comments, CI, conflicts. Command: `/pr-triage`. |
| **fix-pr-conflicts** | GitHub says the branch conflicts, and the checkout you have open is a different ticket. The skill uses another worktree, pushes, and stops. Command: `/fix-pr-conflicts`. |
| **worktree-parallel** | Two tickets, one repo, and you do not want their files in the same directory. One worktree per branch. Command: `/worktree-parallel`. |

## Skills this repo does not vendor

`/find-skills` searches [skills.sh](https://skills.sh/). Install that skill yourself (`npx skills add`). This repo only ships the command that points at it.

## Adding one

Use a kebab-case folder whose name matches the `name` in the skill frontmatter. One `SKILL.md` per folder. Do not commit `.DS_Store`.

If a command should force the skill, say so at the top of the command file (`Read and follow: ~/.cursor/skills/<name>/SKILL.md`). A description that only lives in this README will not load the skill.
