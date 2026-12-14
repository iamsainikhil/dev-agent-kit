# `_shared` (Cursor commands)

Not a command. Put **small markdown snippets** here if multiple commands `@`-include the same text.

| File | Used by |
|------|---------|
| `commit-gate.md` | **Global** — never `git commit` without message + AskQuestion; ad-hoc "fix tests/build" included |
| `workflow-speed.md` | All ship/review/split/commit workflows — parallel batch · AskQuestion cadence · gate dedupe |
| `writing-style.md` | Inlined in **`~/.claude/CLAUDE.md`**, **`~/.cursor/CURSOR.md`**, **`writing-style.mdc`**, **`~/CLAUDE.local.md`** · source: **`templates/global/writing-style.md`** · `_shared` copy for `@`-includes |
| `pr-title-convention.md` | `/pull-request`, `/ticket-ship` §7f, `/split-to-prs`, `gh-stack.md`, `pr-quality-gate.md` |
| `pr-quality-gate.md` | `/ticket-ship`, `/ticket-build`, `/pull-request`, `/implement-ticket`, `/split-to-prs` |
| `code-comment-rules.md` | `/ticket-build`, `/ticket-ship`, `/review`, `/review-pr`, `pr-quality-gate.md` |
| `pr-parity-gate.md` | `/ticket-ship` §7f-pre |
| `gh-stack.md` | `/split-to-prs` ordered-chain/hybrid — opt-in tooling only; default is sequential-draft PRs |
| `build-gate.md` | `/ticket-ship` §7a, `/pull-request`, `/split-to-prs` |
| `a11y-gate.md` | UI in `/ticket-plan`, `/ticket-build`, `/ticket-ship` §7f-pre, `/review`, `/review-pr` |
| `i18n-gate.md` | User-visible copy in plan, build, ship, and review |
| `core-rethink-gate.md` | User bugs or a rejected approach during build: rethink the branch, do not patch in a loop |
| `review-gate.md` | `/ticket-ship` §7f-pre, `/review`, `/review-pr` |

Keep filenames **stable** so command files do not break when you reorganize.
