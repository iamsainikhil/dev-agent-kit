# Ticket build (phases 4–6)

Core only → user verifies → tests. **Prereq:** approved plan from `/ticket-plan` + **§4-pre branch check passed**. **Next:** user OK on core → `/ticket-ship`.

**Ref (§ ticket-build only if stuck):** `~/.cursor/docs/implement-ticket-reference.md`

**Rules:** **`writing-style.md`** · **`commit-gate.md`** when user later asks to commit fixes ("fix tests/build" = edit + re-run only until commit gate) · **§4-pre branch check before any edit — never write code on `master`/`main`** · AskQuestion · core todos only until phase 6 · no commit/push/PR in this command · cross 5→6 only after user confirms core works · user bug reports → **`core-rethink-gate.md`** (holistic rethink, not per-bug patches).

---

### 4-pre — Branch check (required, before any edit — every session, even resumed)

**Why:** a fresh chat that starts directly on `/ticket-build` (new session, resumed plan, context lost after compaction) inherits whatever branch the shell happens to be on. Writing core code before verifying that isn't `master`/`main` is how features land as uncommitted changes on default.

**Run first, before touching any file:**

```bash
git rev-parse --abbrev-ref HEAD
gh repo view --json defaultBranchRef
git status -short
```

1. **On default branch (`master`/`main`):** **halt** — write nothing. The approved plan (`/ticket-plan` §3) names the branch created off default (`<user>/<ID>-<slug>`):
   - Branch already exists (local or `origin`) → `git checkout <branch>`.
   - Branch doesn't exist yet → `git checkout -b <branch> origin/<default>` — never `-B` (never overwrite an existing branch of that name).
   - Log one line and continue — no AskQuestion needed when the plan's branch name is unambiguous in chat context.
2. **On a feature branch that does not match the plan's branch name:** **AskQuestion** before writing anything — user may have switched branches intentionally, or this is stale context from a different ticket. Confirm which branch to build on; never guess.
3. **Plan's branch name not visible in this session at all** (cold-started `/ticket-build`, no `/ticket-plan` earlier in this chat): **AskQuestion** for the ticket/branch before any edit — do not infer it from whatever's currently checked out.
4. **On the correct feature branch already:** continue straight to §4 — one-line confirm, no AskQuestion.
5. **Dirty working tree on the wrong branch:** do not stash/discard automatically — surface it and ask before switching (uncommitted work may belong to something else).

### 4 — Core

Plan **core** todos only. No tests/docs/refactor drive-by. **Production code:** comments are exception-only; if needed, keep to 1-2 short lines for non-obvious invariants only — never conversational/Q&A (`code-comment-rules.md`). **Test files:** no **new** comments (`code-comment-rules.md`).

One todo at a time.

**4a (Figma/visual):** `get_design_context` is a reference, not final code. Reuse the project's components and tokens. Follow **`a11y-gate.md`** and **`i18n-gate.md`**. Do not paste generated Tailwind if the project uses another styling system.

**4a-endpoint (new API endpoint checklist — before writing the route):** run through this 60-second check **before** you register a controller + route. It prevents rename cycles at ship (see `/ticket-ship` §7-pre) and reconcile-sweep bug classes.

1. **Ownership** — enumerate every table or column the endpoint mutates. If it is more than one, the URL should name the collection, not only the primary resource. `PUT /items/reorder` is misleading when the endpoint also writes category order. `PUT /items/categories/reorder` matches the write.
2. **Sibling pattern** — how do neighboring endpoints name their actions? Match that convention. Read the routing bootstrap before inventing a new shape.
3. **Frontend collision** — does an existing page route reuse the same path segment? Align the paths, or document the split.
4. **Payload semantics** — full-state or slice? Paginated UX ⇒ **slice** ⇒ implement as partial-update. **Never** delete rows just because they're absent from the payload.
5. **Legacy parity** — if you're storing values into a column with existing writers, write the same byte-shape (HTML escape form, timezone, character set) they do. Confirm with a grep of every writer to that column before adding a new one.
6. **Class names** — controller, service, and validator names should read as domain nouns, not invented meta-words (`Sidecar`, `Coordinator`). The resource from step 1 is usually the right root.

If any of these is unclear, pause and match the neighboring routes in this repository before writing a new one.

**4b:** `phpstan analyze <php>` · `npm run lint:errors` · new migration → `the project's migration command`. Fix code — never baseline/config. Optional early CI sniff on new/changed files (PHP or TS/JS) per **`review-gate.md`** — full gate at `/ticket-ship` §7f-pre.

**4c:** summary + how to verify (webpack route, API, a feature flag). Visual → ask user to **validate full branch end-to-end** (keyboard tab-through per **`a11y-gate.md` Verify**) and **attach demo screenshot/video in chat** when shipping (agent resolves path for PR `--attach`; reuse in PR(s) even when splitting). **Wait for user OK** before phase 6.

**4d — User bugs / "not working" (rethink, not patch loop):** When validation fails, the user lists bugs, or pushes back on the approach (`overcooked`, `think smarter`, `review the branch`), follow **`core-rethink-gate.md`**. Review the **full branch diff**, diagnose root cause, propose a **fresh simpler design**, **AskQuestion** before rewrite. **Do not** patch each symptom in isolation. After approved rethink: execute cleanly → **§4b** → **§4c** again.

### 5 — Wait

No code/tests until user confirms.

### 6 — Tests

Plan **test** todos; sibling test patterns; no E2E unless plan included. **No new comments in tests** — remove legacy comments only inside test functions you edit (`code-comment-rules.md`).

**No unnecessary tests** (see **`~/.cursor/commands/_shared/pr-quality-gate.md` §1**):

- Cover acceptance-criteria behavior only — not implementation trivia.
- No duplicate cases for the same code path; consolidate sibling patterns.
- No existence-only or “smoke” asserts unless they catch a real regression.
- **>15 files is OK on the integration branch** — finish the full feature here; user validates + records demo before **`/split-to-prs`** at ship (see **`pr-quality-gate.md` §2**).

`phpunit --filter …` or file · `the JS test runner for …` · `the API test runner matching "…"`. Not full suite.

**Stop here.** Tell user: tests pass → validate full branch + attach demo in chat if UI → `/ticket-ship` (§7: split if >15 files · §7f-pre · ready PR).
