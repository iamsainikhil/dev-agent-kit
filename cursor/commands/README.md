# Commands

Each `*.md` file in this folder becomes `/<name>` after install. Claude twins live in [`claude/commands/`](../../claude/commands/). `_shared/` is not a command. It is the fine print several commands include: commit approval, pull request titles, the 15-file line, accessibility, i18n.

The interesting part is the order. Plan before build. Build before ship. Ship before triage. Review before you post a comment.

## Start here

| I want to… | Command | What you should see before it continues |
| :--- | :--- | :--- |
| Commit and stop | `/commit` | A diff and three subject options. Title is `type: subject` |
| Open a pull request and stop | `/pull-request` | Title `type: subject`. Body is Summary, Testing, optional Demo |
| Review your branch before any of that | `/review` | Findings, and no commit |
| Turn a tracked issue into a plan | `/implement-ticket` or `/ticket-plan` | The plan in chat, then Approve, Revise, or Decline |
| Write or edit a Jira issue | `/jira-ticket` | Markdown you can read, then an `acli` apply. Skip this with no tracker |
| Implement the approved plan | `/ticket-build` | The core behavior working, then tests |
| Ship a tracked branch | `/ticket-ship` | A review of the branch, commit subjects you picked, then the PR |
| Cut a large branch into reviewable PRs | `/split-to-prs` | Slices of at most 15 files, first one ready, the rest draft |
| Review someone else's pull request | `/review-pr` | A draft you approve before it is posted |
| Hand reviewers a map | `/pr-review-artifact` | One HTML file |
| Clear comments and CI | `/pr-triage` | The pull request quiet enough to merge |
| Fix conflicts off to the side | `/fix-pr-conflicts` | Your current checkout untouched |

## The delivery line

No tracker:

```
/commit          →  diff, three subjects, then the commit
/pull-request    →  type: subject, Summary, Testing, optional Demo
/pr-triage       →  comments and CI, until it is quiet
```

When you have an issue id:

```
/ticket-plan PROJ-123   →  plan in chat  →  Approve | Revise | Decline
/ticket-build           →  core behavior, then tests
/ticket-ship            →  review → commits you approved → merge default → push → pull request
```

Build the feature on one branch. Open the pull request only when the diff is small enough to review. Past 15 files, ship stops and points at `/split-to-prs`. Shared rules: [`_shared/pr-quality-gate.md`](_shared/pr-quality-gate.md) and [`_shared/commit-gate.md`](_shared/commit-gate.md).

`/session-start` and `/session-stop` sit around that line when you want a usage receipt. They do not replace the ticket commands.

## By job

### Tracker (optional)

| Command | What it is for |
| :--- | :--- |
| `/implement-ticket` | The front door. Runs planning, then stops. |
| `/ticket-plan` | Reads the issue, asks what is still ambiguous, names `you/PROJ-123-short-desc`, writes the plan. |
| `/ticket-build` | Implements the approved plan. If the approach is rejected, it rethinks the branch instead of patching in a loop. |
| `/ticket-ship` | Review, commits, merge the latest default branch, push, pull request. |
| `/jira-ticket` | Drafts a description a PM, an engineer, and QA can all read, then applies it with `acli`. |

### GitHub

| Command | What it is for |
| :--- | :--- |
| `/commit` | One conventional commit, or a split when the diff is past 15 files. Nothing is committed until you pick the subject. |
| `/pull-request` | `gh pr create` with Summary, Testing, and an optional Demo. No ticket section. |
| `/split-to-prs` | A validated branch, cut into pull requests of at most 15 files. |
| `/review` | The pre-commit pass. Same eyes as ship, without the git write. |
| `/review-pr` | Someone else's pull request. Findings are checked against the code, then drafted for you to post. |
| `/pr-review-artifact` | HTML for the reviewer who will not open files in GitHub's order: summary, tabs, annotated diffs, decision points. |
| `/pr-triage` | Your open pull request. Comments, CI, conflicts, repeat. |
| `/fix-pr-conflicts` | Conflicts only, in a worktree that is not your current checkout. |

### Docs

| Command | What it is for |
| :--- | :--- |
| `/technical-exploration` | What the code does today, written down so the ADR is not a vibe. |
| `/adr` | The decision. Matches an ADR already in the repo when one exists. |
| `/linkify-code-refs` | Turns `File.php:67` into a permalink. |

### Around the work

| Command | What it is for |
| :--- | :--- |
| `/session-start` / `/session-stop` | Bracket the session. Stop summarizes what the thread actually ran. |
| `/worktree-parallel` | One worktree per ticket so two agents do not edit the same files. |
| `/find-skills` | Looks up skills on [skills.sh](https://skills.sh/). The skill itself is installed separately. |

## Read next

- One section at a time, for the agent: [`docs/implement-ticket-reference.md`](../../docs/implement-ticket-reference.md).
- How a session strings the commands together: [`docs/PERSONAL_AI_WORKFLOWS.md`](../../docs/PERSONAL_AI_WORKFLOWS.md).
- What the skills add beyond the command file: [`cursor/skills/README.md`](../skills/README.md).
