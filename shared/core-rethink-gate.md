# Core rethink gate (shared)

During `/sdlc-build` or `/ticket-build`, recurring bug reports mean the **approach** may be wrong. Stop applying symptom-by-symptom patches and rethink holistically.

Also applies when the user pushes back mid-feature ("overcooked", "too complex", "think smarter", "review the branch", "start fresh") or when the same symptom survives a second fix attempt.

## When (mandatory: stop patch mode)

| Signal | Examples |
| :--- | :--- |
| Validation failed repeatedly | "doesn't work", "broken", "regression", multiple related bugs |
| Approach rejected | "overcooked", "too complex", "review all changes", "fresh solution" |
| Patch loop | Same area edited 2+ times for the same feature without stabilizing |
| Branch smell | Layered guards, duplicate state, workaround stacked on workaround |

**Exception:** user explicitly asks for one small targeted fix (typo or obvious single-line bug). Log: `core rethink skipped: user requested single fix`.

## Rethink protocol (before writing more code)

Present the diagnosis before rewriting unless the user already told you to rewrite immediately.

### 1. Branch inventory (parallel)

- `git diff --stat <default>`
- `git diff --name-only <default>`
- `git log --oneline <default>..HEAD`
- Re-read the approved spec/plan and acceptance criteria

Inspect the **entire branch**, not just the single file mentioned.

### 2. Holistic review

Answer concisely in chat:

1. What was the intended design per the spec/plan?
2. What does the branch actually do compared to that intent?
3. What root cause(s) explain the reported bugs together?
4. What is overcooked (extra layers, duplicate state, defensive noise) and should be deleted?
5. What simpler design satisfies the acceptance criteria with less code?

Prefer deleting and rewriting a coherent slice over layering another guard on top of old code.

### 3. Proposal and confirmation

Present:
- Diagnosis (2 to 4 bullets)
- Proposed approach (numbered steps with real file paths)
- What will be removed or replaced from the current branch
- How to re-verify

Confirm (`harness-adapter.md`) `Core rethink`:
- **Proceed with rethink (Recommended)**
- **Single targeted fix only**
- **Need more info**

Do not rewrite until confirmed.

### 4. Execute cleanly

- Rewrite the affected area cleanly and drop dead code from earlier attempts.
- Re-run tests, lint, typecheck, and build (`build-gate.md`).
- Return to verification before proceeding to ship.

### 5. If rethink fails twice

Stop coding. Summarize branch state, symptoms, the two approaches tried, and blockers. Ask the user whether to adjust acceptance criteria, pair on the hard piece, or spike in isolation.
