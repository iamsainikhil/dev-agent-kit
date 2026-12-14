# Core rethink gate (shared)

During **`/ticket-build` §4** (core implementation) and user validation **§4c**, bug reports mean the **approach** may be wrong. That is not a signal to apply N small patches.

**Default:** rethink holistically. **Not:** one symptom → one hunk → repeat until overcooked.

Also applies when the user pushes back mid-ticket (`overcooked`, `think smarter`, `review the branch`, `start fresh`) **before** `/ticket-ship` §7c, or when the same symptom survives a second fix attempt.

## When (mandatory: stop patch mode)

Any of:

| Signal | Examples |
|--------|----------|
| User validation failed | "doesn't work", "broken", "regression", lists multiple bugs |
| User rejects the approach | "overcooked", "too complex", "think smarter", "review all changes", "fresh solution" |
| Patch loop | Same area edited 2+ times for the same feature without user OK |
| Branch smell | Layered guards, duplicate state, workaround on workaround in the diff |

**Exception:** user explicitly asks for **one small targeted fix** only (typo, single-line regression with obvious cause). Log: `core rethink skipped: user requested single fix`.

## Hard rule

**Do not** enter a per-bug patch loop:

1. User message → read cited symptom → edit one file → push for re-test → next bug → repeat.

That produces overcooked branches: competing fixes, dead code, and missed root cause.

## Rethink protocol (before more code)

Run in order. **Present the diagnosis before implementing** unless the user already said "go ahead and rewrite".

### 1. Branch inventory (one batch)

Parallel:

- `git diff --stat <default>`
- `git diff --name-only <default>`
- `git log --oneline <default>..HEAD`
- Re-read **approved plan** + ticket AC (summary from phase 1)

Scope = **entire branch**, not only the file the user mentioned.

### 2. Holistic review

Answer in writing (user-facing, concise):

| Question | Purpose |
|----------|---------|
| What was the **intended** design per plan/AC? | Anchor |
| What does the **branch actually** do vs that intent? | Gap |
| What **root cause(s)** explain the reported bugs together? | One or few causes, not N |
| What is **overcooked**? (extra layers, wrong tier, duplicate paths, defensive noise) | Delete candidates |
| What **simpler design** satisfies AC with less code? | Fresh proposal |

Read changed files end-to-end. Grep callers and sibling patterns. Use **`a repo search`** or **`explore`** when the feature spans many files.

**Prefer:** delete + rewrite a coherent slice · **Avoid:** another patch on top of patches.

### 3. Proposal (before code)

Short markdown:

- **Diagnosis** (2-4 bullets)
- **Proposed approach** (numbered steps, real paths)
- **What we remove or replace** from the current branch (explicit)
- **How user will re-test** (same §4c path)

**AskQuestion** `Core rethink`:

- **Proceed with rethink** (replace/remove overcooked code; may revert parts of the branch)
- **Single targeted fix only** (user accepts patch scope)
- **Need more info** (list specific questions)

No implementation until **Proceed** (or user already directed a full rewrite in chat).

### 4. Execute cleanly

- Rewrite affected area to match the proposal. No incremental band-aids.
- Drop dead code introduced by earlier attempts when safe.
- Re-run **§4b** (phpstan, lint, migrate if needed).
- Return to **§4c** validation; do not jump to phase 6 until user OK.

### 5. If rethink fails twice

Stop coding. Summarize: branch state, symptoms, two approaches tried, blockers. Ask user: adjust AC, pair, or spike in isolation.

## Anti-patterns

| Pattern | Why it fails |
|---------|----------------|
| Fix symptom A, then B, then C without re-reading branch | Misses shared root cause |
| Add flag/guard/hook per bug report | Overcooks |
| New abstraction to paper over wrong layer | Harder to review |
| "While I'm here" refactors during bugfix | Scope creep |
| Trust first hypothesis without reading full diff | Wrong patch |

## Relation to other gates

| Gate | When |
|------|------|
| **`/ticket-ship` § Fix discipline** | After §7c: review/CI fixes as **separate commits**, not mixed with feature WIP |
| **§7-pre premise re-check** | Before ship gates: naming/payload parity, not full rewrite |
| **This gate** | **Before §7c:** user says core feature is wrong or broken; rethink implementation |

During **`/ticket-ship` §7f-pre** fix loops: if the user says the **feature approach** is overcooked (not a review nit), **halt fix commits** and run this gate on the feature diff before more patches.
