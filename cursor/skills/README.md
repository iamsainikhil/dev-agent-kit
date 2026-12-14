# Cursor skills (bundled in **dev-agent-kit**)

After [`scripts/install.sh`](../../scripts/install.sh), every subdirectory here that contains `SKILL.md` is symlinked to `~/.cursor/skills/<dirname>/` and `~/.claude/skills/<dirname>/`.

| Skill | Purpose | Used by |
| :--- | :--- | :--- |
| **adr-authoring** | Architecture decision record | `/adr` |
| **technical-exploration** | Pre-ADR notes: routes, APIs, tests, gotchas | `/technical-exploration` |
| **jira-ticket** | Jira issues via `acli`, from markdown | `/jira-ticket` |
| **session-facilitator** | Start and stop a metered session | `/session-start`, `/session-stop` |
| **pr-triage** | Comments, CI, and conflicts until merge-ready | `/pr-triage` |
| **review-pr** | Review another GitHub pull request | `/review-pr` |
| **pr-review-artifact** | One HTML walkthrough of human decision points | `/pr-review-artifact` |
| **split-to-prs** | Split a validated branch into pull requests of at most 15 files | `/split-to-prs` |
| **fix-pr-conflicts** | Resolve merge conflicts in an isolated worktree | `/fix-pr-conflicts` |
| **worktree-parallel** | Parallel git worktrees | `/worktree-parallel` |
| **linkify-code-refs** | Turn `File.php:67` into a GitHub permalink | `/linkify-code-refs` |

## Other skills

`/find-skills` points at a find-skills skill you install yourself with `npx skills` from [skills.sh](https://skills.sh/). This repo does not vendor that skill.

## Hygiene

- Do not commit `.DS_Store`.
- Prefer kebab-case folder names that match the skill `name` in frontmatter.
