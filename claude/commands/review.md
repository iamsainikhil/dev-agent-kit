# Review branch changes

Standalone review. Same gate as **`/ticket-ship` §7f-pre** (post-push PR parity) — optional pre-commit shape deprecated.

**Shared detail (if stuck):** `~/.claude/commands/_shared/review-gate.md` · **`pr-quality-gate.md`** · CI preflight: `~/.claude/commands/_shared/review-gate.md`

**Triggers:** `/review`, "review my branch before PR", "run bugbot on this diff"

**Default timing:** after commits on branch vs `<default>` — summarize Cursor + Claude + Copilot findings before opening PR.

## Modes

**Default:** **Full gate** — no mode AskQuestion unless user said "bugbot only" or "security only".

| Mode | Trigger phrase | Behavior |
|------|----------------|----------|
| **Full gate** (default) | `/review`, "review my branch" | CI → parallel reviewers → grind → **`Review fix batch?`** (`workflow-speed.md`) |
| **Bugbot only** | user asks bugbot | `skills-cursor/review-bugbot/SKILL.md` |
| **Security only** | user asks security | `skills-cursor/review-security/SKILL.md` |

**Full gate** = … triage verified findings. **`commit-gate.md`** before any commit (including after "fix tests") · separate push AskQuestion. **`code-comment-rules.md`** — no **new** test-file comments (scoped cleanup only); ticket IDs only on TODO; core-code comments must be rare, terse, and non-conversational. **UI diffs:** **`a11y-gate.md`** · **copy changes:** **`i18n-gate.md`** · **CI-flaggable patterns:** **`review-gate.md`** — live active rule set, not a memorized checklist (also in `pr-parity-gate.md` checklist).

**During `/ticket-ship`:** do not load this file — ship runs the gate inline.
