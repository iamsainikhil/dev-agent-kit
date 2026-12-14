# Code comment rules (shared)

Referenced by **`/ticket-build`**, **`/ticket-ship`**, **`/implement-ticket`**, **`/review`**, **`/review-pr`**, **`pr-quality-gate.md`**, **`review-gate.md`**, **`pr-parity-gate.md`**, **`component-testing-in-php`**.

## Core rule (all code)

- Comments are **exception-only**, not default. Prefer clear names, small functions, and extracted helpers over comments.
- Comments must be **implementation-oriented**, never conversational: do not write comments that read like answers to chat questions, PR narration, or thought process logs.
- If a comment is required, keep it **short**: one line when possible, max two short lines. No mini-paragraphs.

## Test files — no new comments; scoped cleanup only

Applies to paths under `tests/**`, `*.test.ts`, `*.test.tsx`, `*.spec.ts`, `*.spec.tsx`, `cypress/e2e/**`, `cypress/integration/**`, and API/PHP test trees.

- **Do not add** comments to test files — no Arrange/Act/Assert blocks, section headers, narrative explanations, or ticket references inline.
- **Do not remove** existing comments in test files you are **not** changing — no drive-by cleanup of untouched tests in the same file.
- **Remove existing comments only** in the **same test function / method / case** you are editing (the hunk or logical block your diff touches). If you rewrite `testReorderEmptyPayload()`, remove comments inside that function; leave comments in `testReorderHappyPath()` untouched unless you edit that function too.
- **Production code**: comment only for non-obvious constraints/invariants that code cannot express cleanly.
- Forbidden production comment patterns:
  - Q&A/explanatory narration ("we do this because you asked...", "this fixes your issue...")
  - Long prose blocks
  - Restating obvious code behavior

During **`/review` / `/review-pr`:** flag **new** comments in the PR diff as `should`/`nit`. Flag **new** comments in tests the author added; do not ask the agent to delete legacy comments in untouched tests.

During **`/ticket-build` §6` / `/ticket-ship`:** remove comments only inside test code you are modifying; never a separate “strip all comments from this test file” pass.

## Ticket numbers in code comments

- **Never** embed Jira/ticket IDs in code comments except on **`TODO` comments**.
- Forbidden in normal comments: `PROJ-1234`, `fixes PROJ-1234`, `ticket PROJ-…`, `for PROJ-…`, parenthetical ticket refs in non-TODO lines.
- **Allowed on TODO only:**
  ```php
  // TODO(PROJ-1234): remove after flag rollout
  // TODO: migrate legacy path — track in PROJ-1234
  ```
- Ticket IDs belong in **commit messages**, **branch names**, and **PR title/body** — not inline code commentary.

Remove ticket IDs from non-TODO comments **only in code you are already editing** — same scoped rule as test comments.

## Review checklist (quick)

| Violation | Action |
|-----------|--------|
| **New** comment in `tests/**` or `*.test.*` (in PR diff) | `should`/`nit` — author should delete |
| Legacy comment in untouched test | **Leave alone** — out of scope unless user asks for file-wide cleanup |
| Comment inside a test function you are editing | Remove as part of that edit |
| Ticket ID in non-TODO comment (in your edit scope) | Delete or convert to `TODO(…)` if work remains |
| TODO without ticket when work is tracked | Optional `should:` — add ticket to TODO only if ticket exists |
| Conversational / Q&A style comment in core code | Delete; replace with clearer code or a terse invariant comment |
| Comment longer than 2 short lines | Shorten or delete |
