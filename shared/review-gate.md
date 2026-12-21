# Review gate (shared)

Used by `/sdlc-ship`, `/ticket-ship` §7f-pre, and standalone `/review`.

**PR quality rules:** `pr-quality-gate.md` (at most 15 files, meaningful tests, multi-angle review after commits).

**Speed:** `workflow-speed.md` (parallel launch mandatory, batched fix gates, Tiny/Small tiers).

**Commits:** `commit-gate.md` (always confirm message and permission before `git commit`, including ad-hoc fix requests).

**Runtime mapping:** `harness-adapter.md` (subagent tool names and confirmation gates for Claude Code, OpenCode, and other hosts).

## When

| Context | When | Tracks |
| :--- | :--- | :--- |
| `/ticket-ship` §7f-pre or `/sdlc-ship` | **A+B+C:** after commits, before merge-default (local diff). **D:** optional after push | Full pipeline (`pr-parity-gate.md`) |
| Standalone `/review` | On demand on branch diff | A+B+C (D only if user wants external PR review on a draft) |

Do not run a second full gate on the same unchanged commit SHA.

## Classify diff

Run in parallel:

```bash
git diff --name-only <default>
git diff --stat <default>
```

Count changed files and total `+/-` lines from `--stat` for tier selection.

| Diff shape | Review angles (run in parallel) |
| :--- | :--- |
| Production code | Correctness/regressions + Security + Maintainability/conventions |
| Tests only | Correctness/regressions + Maintainability/conventions |
| Docs or config only | Skip automated code reviewers; run checklist only |

Skip on empty diff or explicit user skip.

**Security surface** (include Security angle even on Tiny tier when any path matches): `auth`, `login`, `session`, `csrf`, `api/`, `routes`, `controller`, `middleware`, SQL/query builders, `upload`, `s3`, `secret`, `password`, `token`, `encrypt`, `sanitize`, `xss`, `eval`, `exec`, `shell`.

## Parallel launch protocol (mandatory)

**Goal:** reviewers run concurrently in one wall-clock cycle, not sequentially.

1. Classify diff shape and size tier (below).
2. In a **single assistant turn**, invoke all selected read-only reviewer subagents in parallel (Claude Code `Agent`/`Task` tool, OpenCode `task` tool / subagents; see `harness-adapter.md`).
3. If the host runtime does not support subagents, run each selected angle as a structured read-only pass against the diff and disclose that it ran in-session.
4. Wait for all angles to complete, then run the **Self-verify grind** once across the merged output.

### Diff-size tiers

| Tier | When | Angles (launch together) |
| :--- | :--- | :--- |
| **Tiny** | <=3 files and <=120 changed lines | Correctness + Maintainability (add Security only if security surface) |
| **Small** | <=5 files or <=200 changed lines | Tiny set + Security when production code outside tests changed |
| **Standard** | Above Tiny/Small | Full set from classify table |

### Subagent prompts (read-only)

Give every reviewer subagent:
- Full repository path and `<default>` branch / diff range (`git diff <default>...HEAD`)
- Instruction: **read-only**, never edit files, report concrete `path:line: severity: problem. fix.` findings only
- Focus angle:
  1. **Correctness:** logic bugs, regressions, edge cases, null/empty/bounds, race conditions, broken callers. For behavioral findings, include the narrowest test command to verify if a sibling test exists.
  2. **Security:** authz/authn gaps, injection (SQL, shell, XSS), secrets, unsafe deserialization, path traversal, privilege boundaries.
  3. **Maintainability:** repo conventions, scope creep, dead code, unnecessary test assertions, and `code-comment-rules.md` violations (new comments in tests, conversational comments, >2-line comments in changed core code).

## Self-verify grind (mandatory before user sees findings)

**Principle:** Subagent and checklist output is **unverified signal**. The main agent reads cited code, checks callers, and runs sibling tests before presenting findings, proposing fixes, or posting PR comments. Never relay raw reviewer output directly to the user.

1. **Collect raw findings internally** into a scratch list.
2. **Question every finding:**
   - Did I read the cited `path:line` and surrounding context?
   - What concrete evidence proves it (code path, failing input, grep hit, test output)?
   - What would disprove it (helper, base class, validation upstream, existing test)?
3. **Verify using the cheapest conclusive evidence:**

   | Evidence tier | When | Action |
   | :--- | :--- | :--- |
   | **Test run** (preferred for behavior) | Finding claims wrong output, exception, edge case, or regression | Run the narrowest matching test using the repo's test runner |
   | **Read / Grep** | Style, naming, obvious hunk, static pattern | Read cited lines and direct callers |
   | **Cross-file trace** | Cross-file write path, invariant, auth, schema | Read all writers/readers (or spawn a read-only explorer subagent) |

   **Behavior claims without a test run when a sibling test exists are incomplete.**

4. **Classify each raw finding:**
   - **Verified:** add to the user-facing table with concrete evidence (test output, grep hit, or file:line trace).
   - **Rejected:** drop silently. Optional one-line summary: `Rejected N findings after verification`.
   - **Uncertain after grind:** downgrade to `question:` with what was checked. Never label unverified guesses as `must` or `HIGH`.

5. **Only the verified table** appears in chat, confirmation gates, PR comments, and fix loops.

### Forbidden

- Dumping raw subagent output into chat or GitHub.
- Editing code based on a reviewer claim without reading the cited lines first.
- Asking the user to confirm facts you can verify by reading code or running tests.
- Applying fixes, committing, or pushing without explicit confirmation gates.

## Test-backed verification

Run the narrowest test command documented by the repository (`package.json`, `pyproject.toml`, `Cargo.toml`, `go.mod`, `Makefile`, or `.sdlc/config.json`):

```bash
# Examples (pick what matches this repo)
npx jest --runTestsByPath path/to/file.test.ts --no-coverage
npx vitest run path/to/file.test.ts
pytest path/to/test_file.py -k test_name
go test ./pkg/foo -run TestBar
cargo test test_name
```

| Result | Finding status |
| :--- | :--- |
| Test fails on the claimed scenario | **Verified** (cite test name and failure) |
| Test passes and covers the cited scenario | **Rejected** (cite passing test) |
| No existing test | Trace code end-to-end or run an ephemeral local repro (do not commit unless user approves fix + test) |
| Docs/config-only diff | Static verification only |

After any verified bug fix, re-run the same test plus the repo's lint/typecheck commands before committing.

## Fix loop (two gates)

Present the verified table with a **proposed fix** per row (issue, file, change summary).

### Gate 1: Approve fix (before any file edit)

Confirm `Apply fixes?`: **Apply all verified** | **Apply pick** | **Skip**. **Stop until answered.** Never edit files before approval.

### Gate 2: Approve commit (after fixes applied)

Follow `commit-gate.md` in full: re-run affected tests/lint/build -> show `git diff` -> 3 subject options -> confirm `Commit fix(es)?` -> **Commit** | **Adjust message** | **Skip**. **Stop until answered.**

Never mix review fixes into uncommitted feature work. Commit feature work first, then apply review fixes as separate commit(s). Re-run only affected tracks after a fix commit (max 2 rounds).
