# Implement JIRA Ticket → PR (router)

**`/implement-ticket` = run `/ticket-plan` only.** Phases 1–3 (Jira → clarify → branch + plan). **Stop after plan approval.** User runs `/ticket-build` then `/ticket-ship` separately.

## First action (mandatory)

**Read and follow:** `~/.cursor/commands/ticket-plan.md` end to end. Do not invent a shorter flow. Do not skip to plan approval without phases 1–2 unless the user already completed them in this chat.

**Do not** load `ticket-build.md` or `ticket-ship.md` during `/implement-ticket` unless the user explicitly asks to continue to build or ship in the same session.

**Reference (one section only if stuck):** `~/.cursor/docs/implement-ticket-reference.md` § ticket-plan.

**Global:** **`writing-style.md`** · **`commit-gate.md`** (AskQuestion + message before every commit — "fix tests/build" does not imply commit) · AskQuestion for gates · commit/PR option `label` only · no invented paths/flags · no `phpstan-baseline`/eslint config edits · no `--no-verify` · no `git add -A` · no force-push · **build full feature first** · **≤15 files/opened PR** · **§7f-pre before ready PR** · **`code-comment-rules.md`** · **`a11y-gate.md`** · **`i18n-gate.md`** for UI/copy work · **`core-rethink-gate.md`** when user reports bugs or rejects the approach during build.

---

## Split workflow (all four commands)

| Step | Command | Phases |
|------|---------|--------|
| 1 | `/implement-ticket [PROJ-1234]` or `/ticket-plan [PROJ-1234]` | Jira → clarify → branch + plan |
| 2 | `/ticket-build` | core impl → user verify → tests |
| 3 | `/ticket-ship` | review → commits → merge default → push → PR |

**Full chain:** plan shown in chat → user approves → `/ticket-build` → user confirms core works → `/ticket-ship`.

---

## Plan presentation (Cursor — hard rule)

When phase 3 reaches approval (`ticket-plan.md` §3a–3b):

1. **Turn 1 — plan only:** Write the **full plan in chat** (branch · Jira link · intent · numbered **Core** with real paths · **Tests** · risks · file-count estimate). **End the turn here.** No `AskQuestion` in this turn. No other tools after the plan text.
2. **Turn 2 — approval:** Only after the user has seen the plan message, call **AskQuestion** `Plan approval`: **Approve** | **Revise** | **Decline** | **Other** (free-text in input field).

**Why:** Cursor surfaces AskQuestion modals before the plan body when both are in one turn. Users get Approve/Revise/Decline with no plan visible.

**If the user already replied in chat** (`approve`, `looks good`, `revise: …`, `decline`): honor that on the next turn. Skip AskQuestion when the choice is explicit.

**Never** call AskQuestion `Plan approval` before the full plan markdown is in chat on a **prior** assistant turn.

**Revise / Other:** re-present the full updated plan in chat (turn 1 rule again), then approval on the following turn.
