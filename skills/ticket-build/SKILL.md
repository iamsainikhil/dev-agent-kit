---
name: ticket-build
description: >-
  Execute an approved issue plan (phases 4 to 6): mandatory branch check so code never
  lands on main/master, core implementation first, user validation (with holistic
  rethink on repeated bugs), and focused tests covering acceptance criteria.
---

# Ticket build (phases 4 to 6)

Core implementation -> user validation -> focused tests. **Prereq:** approved plan from `/ticket-plan` and §4-pre branch check passed. **Next:** `/ticket-ship`.

**Deep reference (read § ticket-build only if stuck):** `~/.agents/dev-agent-kit/docs/implement-ticket-reference.md`.

**Shared rules:** `~/.agents/dev-agent-kit/shared/harness-adapter.md`, `writing-style.md`, `commit-gate.md`, `code-comment-rules.md`, `core-rethink-gate.md`, `a11y-gate.md`, `i18n-gate.md`, `pr-quality-gate.md`. No commit, push, or PR in this skill unless the user asks (then follow `commit-gate.md`).

---

### 4-pre. Branch check (mandatory before any edit, even in resumed sessions)

Run first before touching any file:

```bash
git rev-parse --abbrev-ref HEAD
git status --short
```

1. **On default branch (`main`/`master`):** halt and write nothing. Check out or create the feature branch named in the approved plan (`git checkout <branch>` or `git checkout -b <branch> origin/<default>`, never `-B`).
2. **On a different feature branch than planned:** confirm which branch to use before editing.
3. **Cold-started `/ticket-build` with no plan branch in chat context:** ask for the branch name before editing.
4. **Dirty working tree on the wrong branch:** surface modified files and ask before switching (never auto-stash or discard).

### 4. Core implementation

Implement **core** tasks first, one step at a time. No drive-by refactors or unrelated edits.

- **Comments:** follow `code-comment-rules.md` (rare terse invariant comments in core code; no new comments in test files).
- **UI & copy:** follow `a11y-gate.md` and `i18n-gate.md` when touching user-facing UI.
- **New API endpoints (quick check before wiring routes):**
  1. URL and handler names match every resource mutated.
  2. Naming matches sibling routes in the codebase.
  3. Collection mutations distinguish full-state vs partial-slice payloads (never silently delete rows absent from a paginated slice).
  4. Stored values match the format used by existing writers.

**4b. Fast checks:** run the repository's documented linter, typechecker, and any migration/schema checks on changed files. Fix root causes in code (never weaken lint or typecheck config files).

**4c. Validation handoff:** summarize what changed and exact steps to verify (URL/CLI command/test flow). For UI changes, include keyboard verification (`a11y-gate.md`) and remind the user to grab a screenshot/recording if they want a PR Demo. **Wait for user confirmation** before Phase 6.

**4d. Validation bugs or pushback:** if validation fails repeatedly or the user says the approach is overcooked, stop patching symptoms and run **`core-rethink-gate.md`** across the full branch diff.

### 5. Wait

Wait for the user to confirm core behavior works before expanding test suites.

### 6. Tests

Write focused tests covering acceptance-criteria behavior and real edge cases (`pr-quality-gate.md` §1):

- Match sibling test files and conventions.
- No trivial existence-only asserts or duplicate coverage.
- **No new comments in test files** (remove legacy comments only inside test functions you edit; `code-comment-rules.md`).
- Run narrow test commands first (e.g. `vitest run <file>`, `jest --runTestsByPath <file> --no-coverage`, `pytest <file> -k <name>`, `go test ./pkg -run TestX`, `cargo test <name>`).

**Stop here.** Report test results and tell the user they can run `/ticket-ship` when ready (which handles splitting automatically if the branch exceeds 15 files).
