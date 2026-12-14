# PR title convention

Referenced by `/pull-request`, `/ticket-ship` §7f, `/split-to-prs`, `gh-stack.md`, and `pr-quality-gate.md`.

```text
<type>(<TICKET>): <subject>
```

- **type** is one of: `feat`, `fix`, `revert`, `refactor`, `chore`, `ci`, `test`, `docs`
- **TICKET** is the first `[A-Z]{2,}-\d+` in the branch name, unless the user names a different key
- **subject** is a short summary

If the branch has no ticket id, ask once. Do not invent a key.

**Examples:**

- `feat(PROJ-123): add export for closed invoices`
- `fix(PROJ-456): stop login from dropping the session`
- `docs(PROJ-789): simplify the pull request template`

## Agent rules

- Infer type from the diff. Test-only is `test`. Docs-only is `docs`. A bug fix is `fix`. A new capability is `feat`. Rework without a behavior change is `refactor`. CI or config only is `ci` or `chore`.
- If a branch prefix such as `feat/` disagrees with the diff, trust the diff and say so briefly.
- Subject: imperative, lowercase after `: `, no trailing period, full title at most 72 characters.
- Do not leave auto-generated `gh stack submit --auto` titles in place.
- Propose 3 subject variants (user-visible, technical, concise) with the same prefix. AskQuestion labels only.
