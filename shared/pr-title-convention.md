# PR title convention

Referenced by `/pull-request`, `/sdlc-ship`, `/ticket-ship`, `/split-to-prs`, `gh-stack.md`, and `pr-quality-gate.md`.

Default:

```text
<type>: <subject>
```

When the branch name already contains an id matching `[A-Z]{2,}-\d+` or `#\d+`, or the user already supplied one:

```text
<type>(<ID>): <subject>
```

- **type** is one of: `feat`, `fix`, `revert`, `refactor`, `chore`, `ci`, `test`, `docs`
- **ID** is that existing key. Do not ask for one. Do not invent one.
- **subject** is a short summary.

**Examples:**

- `feat: add export for closed invoices`
- `fix: stop login from dropping the session`
- `docs: simplify the pull request template`
- `feat(PROJ-123): add export for closed invoices` (only when that id is already known)

## Agent rules

- Infer type from the diff. Test-only is `test`. Docs-only is `docs`. A bug fix is `fix`. A new capability is `feat`. Rework without a behavior change is `refactor`. CI or config only is `ci` or `chore`.
- If a branch prefix such as `feat/` disagrees with the diff, trust the diff and say so briefly.
- Subject: imperative, lowercase after `: `, no trailing period, full title at most 72 characters.
- Do not leave auto-generated `gh stack submit --auto` titles in place.
- Propose 3 subject variants (user-visible, technical, concise) with the same prefix. Use exact subject lines as confirmation option labels.
