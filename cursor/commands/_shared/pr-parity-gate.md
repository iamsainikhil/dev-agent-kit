# PR parity gate (shared)

Used by **`/ticket-ship` §7f-pre** (required before ready PR). Goal: **no surprises** from GitHub Copilot PR review, CI, or human reviewers after the PR exists.

**Why Copilot still finds issues today:** Phase 7 historically ran CI + subagent review **before** commits, **before** merge-default, and **before** push — then opened the PR. Copilot reviews the **GitHub PR diff** on the **pushed branch** after merge-default. Stale local gates + optional Copilot AskQuestion = gaps.

**Fix:** One **§7f-pre** pass in two phases on the **final** branch diff — **A+B+C local after §7c** · **D on draft PR after §7e push** — before marking **ready** (§7f). See timeline below.

## When (canonical timeline)

| Phase | Tracks | Diff source |
|-------|--------|-------------|
| After §7c, **before §7d** | **A** CI · **B** subagents · **B2** test eval · **C** parity checklist | Local `git diff <default>` (tree clean) |
| After §7d + **§7e push** | **D** draft PR + Copilot PR review | GitHub PR diff on `origin/<branch>` |
| Before §7f **ready** | All tracks done or logged skip | Same as above |

Skip only when user explicitly skips §7f-pre in AskQuestion (log `§7f-pre skipped by user` — expect Copilot/CI post-PR).

## Fix discipline

When review finds issues, **never** apply fixes into unstaged/uncommitted feature work. Order: **§7c feature commits** → **fix commit(s)** → **§7d merge default** → **§7e push** → draft PR / Copilot → **§7f**. Detail: `/ticket-ship` § Fix discipline · `review-gate.md` § Fix loop.

## Pipeline (single pass — parallel where possible)

Run these **together** on the **same diff** for the current phase:

| Track | What | Parallel? |
|-------|------|-----------|
| **A — CI** | Lint, typecheck, and the tests that cover changed files. Follow `build-gate.md` when the diff touches a built package | One shell batch |
| **B — Subagents** | `review-gate.md` tiered set | All `Task` calls in one message |
| **B2 — Test eval** | For behavioral findings from B/C/D: run sibling tests or spawn parallel **`shell`** eval subagents (`review-gate.md` § Test-backed verification) | Batch test commands in one shell turn or parallel eval subagents |
| **C — Copilot parity** | Checklist below (main agent on diff) | Same turn as starting A+B |
| **D — Draft PR + Copilot** | `gh pr create --draft` if no PR yet → user runs **GitHub Copilot code review** on the PR → merge Copilot findings into grind | After A+B+C pass · **after §7e push** |

**Pre-push (A+B+C):** `git diff <default>` on clean tree — **not** `origin/<branch>` until pushed.

**Speed:** **`workflow-speed.md`** — Tiny/Small tiers · split inherit · no duplicate CI in `/commit` during ship.

**Do not** run §7f-pre or §7a-review / §7e-review separately — §7f-pre replaces them.

## Copilot parity checklist (track C — main agent)

After `git diff` for current phase (local pre-push · `origin/...` post-push), verify categories **triggered by the diff**. Report only **verified** findings (same grind as `review-gate.md` § Self-verify grind).

**Tiny/Small (≤5 files or ≤200 lines):** changed files + direct callers only — skip categories not triggered (see **`workflow-speed.md`**).

| Category | Check |
|----------|--------|
| **Intent vs diff** | PR/ticket description matches what the diff actually does; no scope creep or missing AC |
| **Callers & wiring** | New/changed public API, routes, DI, feature flags — grep callers updated? |
| **Tests** | New behavior / failure modes have meaningful tests; **run** sibling tests for flagged edge cases — do not rely on static review alone |
| **Null / empty / bounds** | Inputs capped; empty collections; off-by-one on slices |
| **Errors & transactions** | No swallowed exceptions; DB + external partial failure handled |
| **Security** | Authz on mutations; no string-concat SQL; XSS surfaces; secrets |
| **Accessibility** | UI in diff → **`a11y-gate.md`**: semantic controls, labels/names, keyboard path, focus trap on modals, live regions for async state, not color-only errors |
| **i18n** | New/changed copy → **`i18n-gate.md`**: `t` / `<T>` / `Plural`, `project`, translator `notes` on ambiguous strings, no bare English |
| **Concurrency / idempotency** | Retries safe; no unbounded client-driven loops |
| **Migrations & compat** | `up`/`down`; reversible; purge tables; flag defaults |
| **Observability** | Trace on new endpoints; structured errors |
| **PR body accuracy** | Testing match real behavior; no invented flags/paths; **`### Demo` untouched** on updates when it has screenshots/video (`pr-quality-gate.md` §5b) |
| **Test file hygiene** | No **new** comments in tests; remove legacy comments only in edited test functions (`code-comment-rules.md`) |
| **Ticket IDs in code** | No ticket numbers in code comments except `TODO` lines (`code-comment-rules.md`) |
| **Comment quality (core)** | New comments are rare, implementation-focused, and ≤2 short lines; no conversational/Q&A prose (`code-comment-rules.md`) |
| **CI-flaggable patterns** | Anything `static analysis` or `the rule doc` confirms against the org's live active rule set (**`review-gate.md`**) — flag as `should` if found |

Tiny/Small PR (≤5 files): run checklist only on changed files + direct callers — not every category unless triggered.

**Standard tier:** run full checklist only for categories **not already covered** by subagent findings (intent, PR body accuracy, Demo preservation).

## Track D — GitHub Copilot (mandatory unless skipped)

Copilot reviews **PRs**, not your local chat summary. **§7f-pre is not complete** until Copilot has run on the PR (or user explicitly skips).

1. If no open PR: **`gh pr create --draft`** with minimal body (Demo optional; may add on final ready PR via **`--attach`**) — **AskQuestion** before create.
2. Print PR URL. **AskQuestion** `Copilot PR review` → **I ran Copilot — paste or summarize findings** | **Run Copilot now (I'll wait)** | **Skip Copilot** (warn: surprises likely).
3. Merge Copilot findings into scratch list → **self-verify grind** + **test-backed verification** for behavior claims.
4. Present **one consolidated verified table** (CI + subagents + Copilot parity + Copilot PR) — not separate dumps.
5. Fix loop: `/ticket-ship` § Fix discipline — gate 1 **`Apply fixes?`** (proposed fix per row, no edits until approved) → gate 2 **`Commit fix(es)?`** (show diff + message) · max **2** rounds · re-run affected tracks after approved fix commit(s) and push.

## Exit criteria (§7f-pre pass)

- [ ] CI preflight pass or MCP skipped **after** `review-gate.md` with logged reason
- [ ] Subagent review complete + grind done + **behavioral findings verified with tests or eval subagents when executable**
- [ ] Copilot parity checklist run on final diff
- [ ] Copilot PR review done **or** user chose **Skip Copilot** with warning logged
- [ ] Consolidated verified table shown (with proposed fixes); gate 1 + gate 2 complete when fixes applied; user **AskQuestion** `Proceed to ready PR?` → **Yes** | **Apply fixes** | **Skip**

Only **Yes** (or skip with no remaining verified high/medium) → §7f may create/mark **ready** PR.

## After §7d merge-default

If §7d changed the diff, **§7f-pre must run on the post-merge state** — never trust pre-merge CI/review from §7a era.
