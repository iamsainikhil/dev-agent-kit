# Ticket ship (phases 7–8)

Multi-angle review → grouped commits (core before tests) → merge default → push → PR. **Prereq:** core verified + tests done from `/ticket-build`.

**Ref (§ ticket-ship only if stuck):** `~/.claude/docs/implement-ticket-reference.md`

**Never** `Read` commit.md or pull-request.md. **Never** HEREDOC/body commit or `gh pr create` before **`Open PR`** AskQuestion (title + demo + draft|ready — `workflow-speed.md`).

**Rules:** **`writing-style.md`** · **`commit-gate.md`** (message + AskQuestion before every commit, including fix commits) · AskQuestion · explicit `git add <paths>` · no `git add -A` · no force · no `--no-verify` · **build full feature first** · **≤15 files/opened PR** · no unnecessary tests · **§7f-pre PR parity before ready PR** (see **`pr-quality-gate.md`** · **`pr-parity-gate.md`**) · **speed:** **`workflow-speed.md`**.

**AskQuestion cadence budget:** see **`workflow-speed.md` § AskQuestion cadence** — batch gates · skip obvious confirmations · parallel tool calls mandatory.

### Phase 7 overview — speed + no post-PR surprises

**Why Phase 7 felt slow:** CI + subagent review ran **before** commits, **before** merge-default, and again at §7e-review — often on **stale SHAs**. Lots of wall-clock, little Copilot parity.

**Why Copilot still found issues after PR:** Copilot reviews the **GitHub PR diff** on the **pushed post-merge branch**. We opened the PR last and only **asked** if you ran Copilot — we did not **require** parity on the final remote diff.

**New pipeline (one heavy gate on final code):**

```
7-pre → 7-size → 7a mechanical → 7b → 7c (feature commits — clean tree)
  → 7f-pre tracks A+B+C (local review on branch vs default)
  → [if fixes] gate 1 apply → gate 2 commit — never mixed with unstaged feature work
  → 7d merge default → 7e push
  → 7f-pre track D (draft PR + Copilot) → [if fixes] gate 1 → gate 2 → 7d? → push
  → 7f ready PR
```

**Consolidated:** §7f-pre, §7a-review, and §7e-review → **§7f-pre** (`pr-parity-gate.md`). CI + parallel subagents + Copilot parity checklist run on branch vs `<default>` **after §7c** (local diff). **Copilot PR review** (track D) runs **after §7e push** on draft PR. **§7d merge-default always after feature + fix commits, before push** (and again after post-push fix rounds if default moved).

### Fix discipline (mandatory — Phase 7)

When review (§7f-pre, `/review`, or mechanical §7a failures you will fix before commit) surfaces issues:

**Two gates — never skip either during `/ticket-ship`:**

1. **Present + approve fix** — show each verified issue (bugbot, CI, subagent, mechanical §7a, Copilot) with **proposed fix** (file, change summary). **AskQuestion** `Apply fixes?` → **Apply all verified** | **Apply pick** | **Skip** — **stop until answered**. **No file edits** before approval.
2. **Approve commit** — **`commit-gate.md`**: after approved fixes and tests/gates re-run: show `git diff` · **3 subject options** → **AskQuestion** `Commit fix(es)?` → **Commit** | **Adjust message** | **Skip** — **stop until answered**. **No `git commit`** without this gate (including hook restage). Applies even when user only said "fix tests" or "fix build".

**Order:**

- **Never** apply review fixes into a working tree that still has **uncommitted feature work** from `/ticket-build`. Unstaged or unstaged+staged feature hunks and review-fix hunks in the same files = **forbidden**.
- **First:** finish **§7b → §7c** — commit all intended feature work (`git status` clean or only intentional WIP the user explicitly chose to leave uncommitted).
- **Then:** gate 1 → apply approved fixes as **new edits** only → gate 2 → **separate commit(s)** (fix-dedicated groups; not squashed into feature commits).
- **Then:** **§7d** — `git fetch origin` · merge `origin/<default>` into branch.
- **Then:** **§7e** — push (AskQuestion).
- **Then:** draft PR + Copilot (§7f-pre track D) if not done · **§7f** ready PR.

**Halt before applying fixes** when `git status -short` shows modified paths that are **feature work not yet in §7c commits** → complete §7c first, then return to fixes.

**User says core is overcooked or still broken:** run **`core-rethink-gate.md`** on the feature diff before more fix commits (not a per-review-nit patch loop).

**Post-push fix round (track D):** gate 1 → apply → gate 2 → commit fix(es) → if `origin/<default>` advanced, re-run **§7d** → **AskQuestion** push → re-run affected §7f-pre tracks.

---

### 7-pre — Premise re-check (30 seconds before §7a)

Before entering the gate/commit/review loop, verify the design still holds — a rename here costs one commit; a rename post-review costs a full ship cycle.

1. **Endpoint / API names** — do the URLs, method names, controller/service/validator classes still describe what the code actually mutates? If the endpoint touches more than one resource, does the URL reflect the collection they belong to (e.g. not `PUT /appointment-types/reorder` when it also mutates `appointment_type_categories` and `appointment_types.group`)?
2. **Payload semantics** — for any collection-mutating endpoint (`PUT`/`POST` on `/foo` or `/foo/bulk-*`): does the payload represent the entire collection or only a visible slice? Paginated UX ⇒ **slice** ⇒ **no reconcile-style deletes** (never delete rows just because they're absent from the payload).
3. **Terminology** — any invented term ("sidecar", "coordinator", "manager") that isn't already in the codebase or the domain? Prefer table/class/domain names. Read one caller of your code and ask: would a new engineer parse this term without a dictionary?
4. **Legacy parity** — does the code write the same byte-shape (HTML escape form, timezone, character set) as every other write path to the same column? If not, either canonicalize on read or match the existing shape — don't diverge silently.

Skip only for pure-fix / pure-refactor tickets where none of the above changed.

Any premise flip caught here → land the correction as a separate commit **before** §7a. Cheaper than doing it after review.

---

### 7 — PR size check (first)

```bash
git diff --name-only <default> | wc -l
```

**≤15 files:** continue normal ship → one PR at §7f.

**>15 files:** **do not** open one monolithic PR at §7f. **Do not** block build/commits — the full feature should already live on this branch from `/ticket-build`.

**Before split — confirm with user:**

1. Full feature built on this branch (core + tests from `/ticket-build`).
2. User validated end-to-end behavior (`/ticket-build` §5).
3. **Demo recorded** on this branch if UI — user attaches files in chat; agent resolves paths for `gh pr create --attach` in §7f and split PR bodies (**`pr-quality-gate.md` §5a**).

**Then AskQuestion:** **`/split-to-prs`** … slice PRs titled per **`pr-title-convention.md`** · ordered/chained slices default to **sequential-draft PRs** (first PR ready, rest draft, no `gh stack`) unless the user opts into GitHub stacks (`split-to-prs` §2). Never reach §7f with >15 files in one PR.

**>15 split path — integration branch push is optional:** pushing the integration branch to `origin` is **not** required before `/split-to-prs` builds slice branches (`split-to-prs` §3.5) — the local branch is enough. Push it only if the user wants a remote demo reference or compare link. Either way, `/split-to-prs` §4f Split verification gate is the required check that every file lands in exactly one slice PR — see §8 Wrap.

---

### 7a — Mechanical gate (before `git add`)

**No CI · no subagent review here** — moved to §7f-pre on final pushed diff.

`git diff <default>..HEAD` often empty — use `git diff --name-only <default>`, `-- 'tests/**'`, `-- ':!tests/**'`.

**Run in parallel (one shell batch where possible):** ~3–5 test suites + sibling tests · `phpstan analyze` · `npm run lint:errors` · if diff has `.tsx|.ts` → `npx tsc --noEmit` + `grep -n 'window\.' <changed-ts-files>` (flag new `window.` on changed lines; prefer `globalThis`). Flake → rerun file. One-line pass.

**Build (CI parity — required before PR):** for **`the repository`**, run all three webpack builds in **`build-gate.md`** (`npm run build` · `webpack:build:csp` · `webpack:build:dev-tools`). Must end `compiled` with **0 errors**. Any `ERROR in ...` → present issue + proposed fix → **Fix discipline** gate 1 → fix → re-7a → gate 2 if fix committed. **Do not reach §7f with a red/unrun build.**

Prune unnecessary unit tests per **`pr-quality-gate.md` §1** · in **edited** test functions: remove legacy comments · in edited production code: remove ticket IDs from non-TODO comments; delete/shorten conversational or >2-line comments (`code-comment-rules.md` — scoped only, no file-wide strip).

### 7b — Grouping

**Parallel prep (one turn):** `git status -short` · `git diff --name-only <default>` · `git diff --stat <default>` · `git log -n 10 --oneline`.

Numbered groups: plain label (no `type(ID):`) + paths. Core before tests; migrations separate.

**Fast path:** groups match `/ticket-plan` approval → one AskQuestion `Commit groups?` (approve all \| single group \| adjust). **Standard:** AskQuestion approve | single | adjust — **stop until approved** when grouping is novel or >3 groups.

### 7c — Commits

Per group: `git add <paths>` → `git diff --cached` → JIRA `[A-Z]{2,}-\d+` → type from branch else diff → **3 subject options** → **AskQuestion** `Commit?` per group (**`commit-gate.md`** — always, even when §7b fast path approved groups) → `git commit -m "<chosen subject>"` → `%s` ok & `%B` empty. Hook restage → re-show diff + **AskQuestion** before retry commit.

### 7d — Merge latest default into branch (required — not rebase)

**Do not skip.** Never push (§7e) or open a PR (§7f) until the feature branch includes the latest `origin/<default>`.

**When:** **After §7c** (all feature commits) and **after any pre-push review fix commits** from §7f-pre tracks A+B+C. **Not** before fix commits when review found issues — order: feature commits → fix commits → **§7d** → §7e push.

**Why merge not rebase:** preserves approved §7c commit SHAs; rebase requires force-push (forbidden).

**Steps (in order):**

1. **Pre-check:** working tree clean · note `<branch>` = `git rev-parse --abbrev-ref HEAD` · note `<default>` from `gh repo view --json defaultBranchRef`.
2. **Fetch + update local default:**
   ```bash
   git fetch origin
   git checkout <default>
   git pull --ff-only origin <default>
   ```
3. **Merge into feature branch:**
   ```bash
   git checkout <branch>
   git merge origin/<default>
   ```
   Hook rejects default message → `git merge -m "chore(<ID>): merge <default> into <branch>" origin/<default>`.
4. **Conflicts:** halt → user resolves → `git diff --check` · no unresolved `both modified` → complete merge commit.
5. **Verify (must pass before §7e):**
   ```bash
   git merge-base --is-ancestor origin/<default> HEAD
   ```
   Exit non-zero → merge incomplete; do not continue.
6. **Re-gate 7a** when merge touched files overlapping branch diff or shared deps (base classes, generated routes, webpack config) — re-run phpstan/lint/build as in §7a.
7. **On success** (ancestor check passed, no conflicts): log one line · continue to §7e — **no AskQuestion**. **On conflict or failed verify:** AskQuestion `Merge default complete?` → **Conflicts need help** | **Skip merge** (warn only if user explicitly accepts).

**Never** rebase · **never** force-push · **never** skip §7d silently.

### 7e — Push

**AskQuestion** `Push branch?` → **Push** | **Wait** — **stop until answered**. Only then: `git push -u origin <branch>` or `git push`. **Never** push without explicit approval.

**>15 files / `/split-to-prs`:** pushing the **integration branch** here is optional — only do it if the user wants a remote demo reference or compare link (`split-to-prs` §3.5). Slicing itself works off the local branch; either way, file-parity is enforced later by the required `split-to-prs` §4f gate, not by this push.

### 7f-pre — PR parity gate (required before ready PR)

**Replaces** §7f-pre, §7a-review, and §7e-review. **Required** before §7f creates or marks a **ready** PR.

Follow **`~/.claude/commands/_shared/pr-parity-gate.md`** + **`review-gate.md`** (parallel launch · self-verify grind · fix discipline · commit/push approval).

**Tracks A+B+C — after §7c, before §7d push (local diff):**

1. Diff = branch vs `<default>` (working tree clean after §7c — see **Fix discipline**).
2. **Parallel tracks** (start A+B+C in same assistant turn):
   - **CI** — `review-gate.md` on all changed files (batched MCP).
   - **Subagents** — tiered set per `review-gate.md` · all `Task` calls in one message.
   - **Copilot parity checklist** — main agent on diff (`pr-parity-gate.md` track C).
3. **Test eval (B2):** behavioral findings → sibling tests or parallel **`shell`** eval subagents (`review-gate.md`).
4. **One consolidated verified table** — each row includes **proposed fix**; never raw dumps.
5. **Fix discipline gate 1** — **AskQuestion** `Apply fixes?` → **Apply all verified** | **Apply pick** | **Skip** — **stop until answered**. If yes: **halt if feature work still unstaged** → apply approved fixes only (**no commit yet**).
6. **Fix discipline gate 2** — **`commit-gate.md`**: show `git diff` · **3 subject options** → **AskQuestion** `Commit fix(es)?` → **Commit** | **Adjust message** | **Skip** — **stop until answered** → then proceed to **§7d**.
7. Fix loop before push: max **2** rounds · re-run affected tracks after each approved fix commit.

**Track D — after §7d + §7e push:**

8. **Draft PR + Copilot** — `gh pr create --draft` if no PR (AskQuestion) · user runs Copilot on PR · merge findings into grind + test eval.
9. **AskQuestion** `Proceed to ready PR?` → **Yes** | **Apply fixes** | **Skip §7f-pre** (log + warn). **Apply fixes** → **Fix discipline** gates 1 then 2 (never auto-fix or auto-commit).
10. Post-push fix loop: gates 1+2 → commit fix(es) → re-**§7d** if default advanced → AskQuestion push → re-run affected tracks (max 2 rounds total with step 7).

**Halt §7f** if §7f-pre not passed (unless user skipped with logged warning).

**Never** ask user to confirm repo facts you can verify — grind first (`review-gate.md` § Self-verify grind).

Re-check **§7 file count** after fixes (≤15 per opened PR).

### 7f — PR (ready)

Inline pull-request steps (never `Read` pull-request.md). **Requires §7f-pre pass** (or logged skip). **AskQuestion** before marking ready or final `gh pr create`.  heading **`### Testing`** (plural) — exact spelling. `--body-file .git/PR_BODY.md` — no reviewers/labels unless asked.

**1 Detect (parallel):** `gh repo view --json nameWithOwner,defaultBranchRef` · `git rev-parse --abbrev-ref HEAD` · `git status -short` · `git log -n 20 --oneline` · `gh pr list --head "$(git rev-parse --abbrev-ref HEAD)" --json number,url,state,isDraft`

**Halt:** on the default branch | **§7d not done** — `git merge-base --is-ancestor origin/<default> HEAD` fails | **>15 files in one PR** | **§7f-pre not done** unless user skipped with warning | **Copilot PR review not done** unless user chose Skip Copilot with warning | uncommitted → ask proceed | PR exists and ready → print URL (done)

**2 JIRA + type:** branch first `[A-Z]{2,}-\d+` · type: branch hint if matches diff else infer from `git diff $(git merge-base HEAD <default>)..HEAD` · mismatch → trust diff

**3 Push check (post-7e):** verify in sync with `@{u}` · if ahead → **AskQuestion** `Push now?` → **Push** | **Wait** — only then `git push` · no upstream → **AskQuestion** then `git push -u origin <branch>` · no `--force`

**4–5 Title + body:** follow **`pr-title-convention.md`**. Draft title (3 subject labels) + body in chat. Infer demo Y/N from diff heuristic below — **do not** separate Demo AskQuestion unless ambiguous (mixed UI + backend → Yes).

**5a Demo heuristic.** Yes by default when the diff changes UI (components, styles, templates, images). No for libraries, APIs, tests, migrations, and config only. No means omit `### Demo`.

When Yes: **auto-scan `~/Desktop`** for recent screenshots/recordings first, then **AskQuestion `Demo files`** — pick a scanned file or **attach a different file in chat** (drag, paste, or `@` file). Agent resolves filename + absolute path (**`pr-quality-gate.md` §5a**). **Never** ask user to type paths. Reuse files attached earlier in session (validation). Under `### Demo`, add `![alt](./path)` per resolved file. On create, pass repeatable **`--attach './path#alt'`** (videos: `--attach './clip.mp4'` only).

**5b Template** — URLs wrapped `[text](URL)`

:
```
### Summary:
<bullets from diff — real symbols only>

### Jira Ticket:
[JIRA ticket-number](https://<your-org>.atlassian.net/browse/JIRA-ticket-number)

### Testing
<- a feature flag experiment name if gated and then steps to debug the changes>

### Demo   ← only if 5a Yes; agent resolves path from chat attachment
![<agent-drafted alt>](./<agent-resolved-path>)
```

**Grouping (long lists only):** ≥7 change bullets or ≥6 test checkboxes → wrap under `#### Section` sub-headers to keep the body scannable. Common Changes buckets: `Routing` · `Validation & gating` · `<Feature> behavior` · `Performance` · `Response & observability` · `Migrations` · `Docs`. Common Testing buckets: `Setup` · `Happy path` · `Partial success` · `Validation (400)` · `Access control (403)` · `Regression`. Short PRs stay flat — no forced subheadings.

**Testing rules:** use `- [ ]` unchecked checkboxes or plain `- ` bullets. **Never** pre-check any box (`- [x]`). Reviewer checks them off, not the agent.

**5c PR body updates (existing PR):** **`pr-quality-gate.md` §5b** — if `### Demo` has screenshots, video links, or user media, preserve that section **verbatim**; never rewrite or drop it when editing other sections.

Body: `### Summary` · `### Ticket` · optional `### Demo` + `![alt](./path)` + `--attach` · `### Testing`

**6 Open PR (single gate):** show body in chat (resolved demo filenames when Demo Yes) · **AskQuestion** `Open PR` → pick **title** (3 labels) + **draft \| ready \| edit body** · if Demo Yes and no file resolved yet, **AskQuestion `Demo files`** first (auto-scanned Desktop picks or attach in chat) · if draft exists from §7f-pre D, default **ready** (polish title/body only — no re-create)

**7 Create / ready:** precondition — 7a build green for HEAD (`build-gate.md` for the repository) · §7f-pre passed. Re-run webpack builds if HEAD moved since §7a.

If **draft PR exists** from §7f-pre:
```bash
gh pr ready <num>   # or gh pr edit --title then ready — body edit: preserve ### Demo per pr-quality-gate.md §5b
```

If **no PR** (user skipped draft in §7f-pre):
```bash
gh pr create --repo <slug> --base <default> --head <branch> --title "<title>" --body-file .git/PR_BODY.md \
  [--attach './<path>#<alt>']...
```

**Constraints:** no force-push | no PR edit | no invented tickets/flags/paths | default base only unless user specifies

### 8 — Wrap

PR URL · optional: `/pr-triage` if comments/CI need follow-up · Demo on **create**: attach local files with **`gh pr create --attach`** (gh ≥ 2.99.0; **`pr-quality-gate.md` §5a**) — **never** overwrite Demo on body updates (`pr-quality-gate.md` §5b)

**If this ship went through `/split-to-prs` (>15 files):** do not wrap until **`split-to-prs` §4f Split verification gate** passed (0 missing, 0 stray files vs the integration branch) — see § 7 above. A slice plan that looked complete is not proof; a prior split silently dropped files at this exact step and it took real debugging time to recover. Report the §4f file counts in the wrap summary, not just PR links.
