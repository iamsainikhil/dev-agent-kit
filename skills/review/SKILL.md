---
name: review
description: >-
  Run a multi-angle read-only code review on the current branch diff against the
  default branch using parallel reviewers, self-verify grind, and test-backed
  verification. Presents verified findings only and gates both edits and commits.
---

# Review branch changes

Standalone multi-angle branch review using the shared review pipeline.

**Shared rules:** `~/.agents/dev-agent-kit/shared/harness-adapter.md`, `~/.agents/dev-agent-kit/shared/review-gate.md`, `~/.agents/dev-agent-kit/shared/pr-quality-gate.md`, `~/.agents/dev-agent-kit/shared/pr-parity-gate.md`, `~/.agents/dev-agent-kit/shared/commit-gate.md`, `~/.agents/dev-agent-kit/shared/code-comment-rules.md`, `~/.agents/dev-agent-kit/shared/a11y-gate.md`, `~/.agents/dev-agent-kit/shared/i18n-gate.md`.

**Triggers:** `/review`, "review my branch before PR", "security review this diff".

## Modes

Default: **Full gate** (no mode prompt unless the user asks for `security only` or `correctness only`).

| Mode | Trigger | Behavior |
| :--- | :--- | :--- |
| **Full gate** (default) | `/review`, "review my branch" | Local CI/lint checks -> tiered parallel read-only reviewers (Correctness + Security + Maintainability) -> self-verify grind + sibling test runs -> verified table |
| **Security only** | user asks for security review | Security angle + security parity checklist -> self-verify grind -> verified table |
| **Correctness only** | user asks for bug/correctness pass | Correctness angle + test-backed verification -> verified table |

## Workflow

1. Follow `review-gate.md` § Classify diff and § Parallel launch protocol (launch all selected read-only reviewer subagents in **one assistant turn**; fall back to explicit in-session passes only if the runtime lacks subagents).
2. Run `review-gate.md` § Self-verify grind and § Test-backed verification on every behavioral finding. Never dump raw reviewer output to chat.
3. Check triggered categories from `pr-parity-gate.md` Track C (`code-comment-rules.md`, `a11y-gate.md` for UI, `i18n-gate.md` for copy, callers/wiring).
4. Present the **verified findings table** with a concrete proposed fix per row.
5. **Two separate gates:**
   - **Gate 1 (`Apply fixes?`):** Apply all verified | Apply pick | Skip. Never edit files before approval.
   - **Gate 2 (`commit-gate.md`):** Re-run affected tests/lint/build -> show `git diff` -> 3 subject options -> confirm `Commit?`. Never bundle commit with apply, and never push without a separate push confirmation.
