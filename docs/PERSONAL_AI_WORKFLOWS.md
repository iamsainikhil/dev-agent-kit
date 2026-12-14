# Personal AI workflows

## Where things live

| What | Path |
|------|------|
| Command catalog | [`cursor/commands/README.md`](../cursor/commands/README.md) |
| Skills | [`cursor/skills/README.md`](../cursor/skills/README.md) |
| Ticket reference | [`implement-ticket-reference.md`](implement-ticket-reference.md) |

## Common paths

**Feature**

`/ticket-plan` then `/ticket-build` then `/ticket-ship`. If the branch has more than 15 files, `/split-to-prs`, then `/pr-triage`.

**Branch already built**

Validate on the integration branch, then `/split-to-prs`, then `/pr-triage` per pull request.

**Someone else's pull request**

`/review-pr <URL or number>`

**Ticket text only**

`/jira-ticket`

**Architecture**

`/technical-exploration` then `/adr`

**Metered session**

`/session-start` then work then `/session-stop`

## Review

- `/ticket-ship` reviews the branch before the pull request is marked ready (`pr-parity-gate.md`).
- `/review` is that gate without a commit or pull request.
- `/review-pr` is for someone else's open pull request.
- `/commit` asks before committing. More than 15 files asks for a focused split.
- `/pr-triage` follows comments and CI after the pull request is open.

## Branch name and Jira

Put the ticket id in the branch: `you/PROJ-1234-short-desc`.

Ship and `/pull-request` use the first `[A-Z]{2,}-\d+` in the branch for the commit prefix and the ticket link. If the branch has no id, say so and ask for the link.
