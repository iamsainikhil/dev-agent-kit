# Code comment rules (shared)

Referenced by `/sdlc-build`, `/sdlc-ship`, `/ticket-build`, `/ticket-ship`, `/review`, `/review-pr`, `pr-quality-gate.md`, `review-gate.md`, and `pr-parity-gate.md`.

## Core rule (all code)

- Comments are **exception-only**, not default. Prefer clear names, small functions, and extracted helpers over comments.
- Comments must be **implementation-oriented**, never conversational. Do not write comments that read like answers to chat questions, PR narration, or thought logs.
- If a comment is required, keep it **short**: one line when possible, max two short lines.

## Test files: no new comments, scoped cleanup only

Applies to test files (`tests/**`, `*.test.*`, `*.spec.*`, `*_test.*`, `e2e/**`).

- **Do not add** comments to test files (no Arrange/Act/Assert banners, section headers, narrative explanations, or issue ids inline).
- **Do not remove** existing comments in test files you are **not** changing (no drive-by cleanup of untouched tests).
- **Remove existing comments only** inside the specific test function or case you are editing.
- **Production code:** comment only for non-obvious constraints or invariants that code cannot express clearly.
- Forbidden production comment patterns:
  - Q&A or chat narration ("we do this because you asked...", "this fixes your issue...")
  - Long prose blocks
  - Restating obvious code behavior

## Issue numbers in code comments

- **Never** embed issue or ticket ids in code comments except on **`TODO` comments**.
- **Allowed on TODO only:**
  ```ts
  // TODO(#42): remove fallback after schema migration
  // TODO(PROJ-123): clean up legacy path after rollout
  ```
- Issue ids belong in commit messages, branch names, and PR titles/bodies, not inline code commentary.

Remove issue ids from non-TODO comments only in code you are already editing.

## Review checklist

| Violation | Action |
| :--- | :--- |
| New comment in test files (in diff) | `should` / `nit`: delete |
| Legacy comment in untouched test | Leave alone (out of scope) |
| Comment inside a test function being edited | Remove as part of that edit |
| Issue id in non-TODO comment (in edit scope) | Delete or convert to `TODO(...)` if work remains |
| Conversational or Q&A comment in core code | Delete or replace with a terse invariant comment |
| Comment longer than 2 short lines | Shorten or delete |
