# Personal AI workflows

Five ways a session goes. The first one is the default. It does not need a tracker, a ticket id, or a Jira host.

## 1. A change, no ticket

You have a branch and a diff. That is enough.

1. Name the branch `you/short-desc`. No issue id required.
2. `/review` if you want findings before anything is committed.
3. `/commit`. You see the diff and three subjects. The message is `type: subject`.
4. `/pull-request`. Title matches the commit style. Body is Summary, Testing, and a Demo only when there is something to show.
5. If the diff crossed 15 files, stop and `/split-to-prs`, then `/pr-triage` on each pull request.
6. `/session-start` and `/session-stop` if you want a receipt. The label can be a short name. `none` is a valid label.

`/ticket-plan` has nothing to read in this path. Do not invent an issue so the command has an argument.

## 2. The branch is already built

The code is on an integration branch and you trust it enough to cut it up.

Validate on that branch. Then `/split-to-prs`. The default is sequential draft pull requests: the first is ready for review, the rest stay draft, each at most 15 files. Stacked PRs (`gh stack`) are opt-in. `/pr-triage` each one as review comes in.

Titles stay `type: subject` unless the branch already carries an id.

## 3. Someone else's pull request

`/review-pr <URL or number>`.

You get findings that were checked against the code, written as comments you can post. Nothing is posted until you approve the draft.

If the diff is too wide to review as a file list, `/pr-review-artifact` builds one HTML page: what changed, where the decisions are, what you are being asked to accept.

`/review` is the same kind of pass on your branch, before a commit exists. `/pr-triage` is what you run after your own pull request is open.

## 4. Architecture, before any code

`/technical-exploration`, then `/adr`, then `/linkify-code-refs` if the notes cite `File.php:67`.

Exploration is the inventory of what exists. The ADR is the decision and the alternatives. Linkify makes the citations clickable. A ticket is optional context, not a required input.

## 5. When you do use a tracker

This is the optional path. Use it when an issue already exists.

1. `/ticket-plan PROJ-123`. You get the issue in prose, the open questions, a branch name (`you/PROJ-123-short-desc`), and a plan that names real files.
2. Approve, revise, or decline. Approval is a later turn, after the plan is visible.
3. `/ticket-build`. Core behavior first, then tests.
4. `/ticket-ship`. Review, commits you picked, merge the latest default branch, push, open the pull request.
5. `/jira-ticket` when the work is the issue text itself, not the code. It asks for the project key. It does not start a branch.

`/implement-ticket` is step 1 alone. It will not build.

If the branch name contains an id, commit and pull request titles may be `type(PROJ-123): subject`. With no id, they stay `type: subject`. The commands do not ask you to make one up.

## Where the rules live

| Rule | File |
| :--- | :--- |
| No commit without a message you chose | `cursor/commands/_shared/commit-gate.md` |
| Title `type: subject`, id only when one already exists | `cursor/commands/_shared/pr-title-convention.md` |
| Body: Summary, Testing, optional Demo | `.github/PULL_REQUEST_TEMPLATE.md` |
| Stop and split past 15 files | `cursor/commands/_shared/pr-quality-gate.md` |

Command index: [`cursor/commands/README.md`](../cursor/commands/README.md). Skill index: [`cursor/skills/README.md`](../cursor/skills/README.md).
