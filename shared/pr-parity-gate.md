# PR parity gate (shared)

Used by `/ticket-ship` §7f-pre and `/sdlc-ship` before opening or marking a PR ready. Goal: catch CI failures, logic bugs, and reviewer issues on the **final** branch diff before the PR goes live.

## Canonical timeline

| Phase | Tracks | Diff source |
| :--- | :--- | :--- |
| After feature commits, **before merge-default** | **A** CI/checks · **B** parallel reviewers · **B2** test eval · **C** parity checklist | Local `git diff <default>` (clean tree) |
| After merge-default + **push** (optional) | **D** draft PR + external/automated PR review (e.g. GitHub Copilot or CI bots) | GitHub PR diff on `origin/<branch>` |
| Before marking PR **ready** | All applicable tracks passed or explicitly skipped | Same as above |

Skip only when the user explicitly chooses to skip (log `parity gate skipped by user`).

## Fix discipline

Never apply review fixes on top of uncommitted feature work. Order: feature commits -> Gate 1 (`Apply fixes?`) -> Gate 2 (`Commit fix(es)?`) -> merge default -> push -> optional draft PR review -> ready PR.

## Pipeline (single parallel pass)

| Track | What | Parallel? |
| :--- | :--- | :--- |
| **A: Local CI** | Repo's documented lint, typecheck, affected tests, and `build-gate.md` | One shell batch |
| **B: Reviewers** | `review-gate.md` tiered parallel read-only reviewers | All subagent calls in one turn |
| **B2: Test eval** | Run narrow sibling tests for any behavioral findings from B/C/D | Batched shell commands |
| **C: Parity checklist** | Main agent checks triggered categories below | Same turn as starting A+B |
| **D: Draft PR review (optional)** | Open draft PR after push if the repo uses automated PR reviewers (Copilot, CodeRabbit, etc.), then grind any findings | After A+B+C pass and push |

## Parity checklist (Track C)

Check only categories triggered by the diff. Report only **verified** findings (`review-gate.md` § Self-verify grind).

| Category | Check |
| :--- | :--- |
| **Intent vs diff** | Spec, plan, or PR summary matches what the diff actually changes; no scope creep or missing criteria |
| **Callers & wiring** | New or changed public APIs, routes, exports, or config keys: are all callers updated? |
| **Tests** | New behavior and failure modes have meaningful tests; behavioral claims verified by running tests |
| **Null / empty / bounds** | Inputs validated; empty collections handled; no off-by-one errors |
| **Errors & state** | No swallowed exceptions; partial failure and cleanup paths handled |
| **Security** | Authz/authn on mutations; parameterized queries; XSS/injection surfaces; no leaked secrets |
| **Accessibility** | UI changes follow `a11y-gate.md` (semantic controls, names, keyboard path, focus trap, live regions) |
| **i18n** | User-visible copy changes in localized repos follow `i18n-gate.md` |
| **Concurrency / idempotency** | Retries safe; no unbounded loops or race conditions |
| **Migrations & compat** | Reversible schema changes; safe defaults for existing data |
| **PR body accuracy** | Summary and Testing steps match real behavior; `### Demo` preserved verbatim on updates (`pr-quality-gate.md` §5b) |
| **Comment hygiene** | No new comments in tests; rare terse invariant comments only in core code (`code-comment-rules.md`) |

## Exit criteria

- [ ] Local CI / build gate green (Track A)
- [ ] Parallel reviewers complete + self-verify grind done + behavioral findings test-verified (Tracks B + B2)
- [ ] Parity checklist checked on final diff (Track C)
- [ ] Optional Track D run or skipped cleanly
- [ ] Consolidated verified table shown with proposed fixes; Gate 1 + Gate 2 complete if any fixes applied; user confirms `Proceed to ready PR?`

If merging the default branch changed the diff, re-run affected tracks on the post-merge state.
