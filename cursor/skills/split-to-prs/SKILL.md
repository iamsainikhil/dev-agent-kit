---
name: split-to-prs
description: >-
  Split a validated integration branch into small reviewable PRs. Works standalone
  or after /ticket-ship when >15 files. Default ordered-chain tooling is manual
  sequential-draft PRs (first PR ready, rest draft, plain gh pr create, no
  GitHub stacks) — GitHub stacked PRs (gh stack) are available as an explicit
  opt-in only. Dependency-map slice order and per-slice build + test gate keep
  every slice independently testable and CI-green on either tooling. Each
  FE-touching slice gets its own demo. Pushing a shared integration branch to
  origin is optional — only do it when the user asks for one.
---
# Split to PRs

Turn one **validated** integration branch into a few small, independently reviewable, independently testable PRs.

**Standalone:** this skill is self-contained. The user does **not** need `/ticket-plan`, `/ticket-build`, or `/ticket-ship` first — only a branch (local or from an open PR) with complete, validated work ready to slice for review.

**Ticket pipeline:** when invoked from `/ticket-ship` (>15 files), the same rules apply; reuse validation and demo from that session.

**Ordered-chain tooling — chosen in §2, not assumed:** default is **sequential-draft PRs** — plain branches, plain `gh pr create --base <prior-branch>`, first PR opened ready, later PRs opened as draft until the one below merges. No `gh stack` tool involved. **GitHub stacks (`gh stack`)** ([preview](https://github.blog/changelog/2026-07-30-stacked-pull-requests-are-now-in-public-preview/)) is available as an **explicit opt-in** when the user wants it — it has caused real rebase friction in practice, so don't default to it or assume it. Opt-in detail: `~/.cursor/commands/_shared/gh-stack.md`. Extension: `github/gh-stack` (installed by `./scripts/install.sh`) — only needed if the user picks it.

## Prerequisite — complete work first, split later

**Do not split mid-implementation.** The source branch must already represent finished work:

1. **Complete scope** — the full intended change lives on one integration branch (committed or clearly ready to commit as slices). Not a half-built feature you plan to keep coding on.
2. **User validation** — behavior confirmed end-to-end. **From `/ticket-build` or `/ticket-ship`:** skip validation AskQuestion if chat shows user OK + demo recorded — one-line confirm in plan summary. **Cold start only:** **AskQuestion** *"Has this branch been validated end-to-end?"*
3. **Demo recorded** (if UI) — agent auto-scans `~/Desktop` for recent screenshots/recordings, then **AskQuestion `Demo files`**: pick a scanned file or attach in chat; agent resolves paths. This is the whole-feature demo. **It is not automatically the right demo for every slice** — see §4c/§4d for attaching a demo scoped to each FE-touching slice's own PR.

Splitting is for **review and merge only**, not for incremental implementation.

**Cold start (user only ran `/split-to-prs`):**

```bash
git rev-parse --abbrev-ref HEAD
git diff --name-only <default>
git status -short
gh pr list --head "$(git rev-parse --abbrev-ref HEAD)" --json number,url,state  # optional
```

- On default branch with uncommitted work → halt; need a feature branch.
- Open monolithic PR exists → checkout that branch; treat as integration branch; ask whether to close/replace it after slices land.
- No ticket context → infer slice intent from diff, commit messages, and PR description (if any). Jira link in PR body is optional — use branch name or ask user.
- Only install the `gh stack` extension (`gh extension install github/gh-stack`) if the user picks GitHub stacks in §2 — don't install it up front for a default-path split.

## Hard rules

- **Max 15 files per PR** — count with `git diff --name-only <default>` on each slice. If a slice would exceed 15, split further.
- **Every slice must be independently testable** — its own tests pass at its own branch tip in its own merge context (against `<default>` for slice 1 / any independent slice; against the prior slice branch for a chained continuation). Don't ship a slice whose tests only pass once a later slice's code exists — that's a missed dependency, fix it via §3.0.
- Preserve the validated integration branch (backup ref) until all slice PRs are open.
- **Integration branch push to `origin` is optional** (§3.5) — default is to keep it local; the local branch (or its backup ref below) is the file-list source of truth for §4f regardless of whether it's ever pushed. Push only when the user asks, or wants a remote demo reference / compare link.
- Do not create slice branches, commit, push slice branches, or open PRs until the user approves the **merge strategy** and the **slice plan**.
- Every slice commit: **`commit-gate.md`** (3 subject options + **AskQuestion** — never silent commit).
- Never discard user work. No destructive git commands (`reset --hard`, `clean -fdx`, branch deletion, force-push, history rewrite) without explicit approval.
- Always save a recoverable snapshot before moving work around:

  ```bash
  SHA=$(git stash create "pre-split")
  if [ -n "$SHA" ]; then
    git update-ref "refs/backup/pre-split-$(date +%s)" "$SHA"
  fi
  ```

  Also tag or note the integration branch tip: `git rev-parse HEAD`.

- Stage only named files or hunks. No `git add .` / `git add -A`.
- **Never report the split done, close/delete the integration branch, or tell the user "all set" until §4f (Split verification gate) has run and passed with zero diff.** A slice plan on paper is not proof every file landed — verify against the actual pushed slice branches/PRs, every time, no exceptions.

## 1. Check the state

Compare the **integration branch** to the repo's default branch — this works entirely off local git state, no push required.

Before proposing slices, find ownership signals for the touched paths (`CODEOWNERS`, nested ownership files, `tools/ownership/PRODUCTOWNERS`, or repo equivalents).

Report total file count vs the **15-file limit** per proposed PR. Confirm validation (+ demo if UI) — **AskQuestion** if not already confirmed.

## 2. Merge strategy (AskQuestion — before slice approval)

Draft slices twice in your head (or in chat as a brief comparison) when the diff supports both shapes:

| Strategy | Goal | PR base | Merge order | Tooling |
|----------|------|---------|-------------|---------|
| **Independent to master** | As many slices as possible merge to `master`/`main` without ordering | Every PR → default branch | Any order / parallel | `gh pr create --base <default>` per slice |
| **Ordered chain** | Ordered sequence when slices have real dependencies | PR 1 → default; PR *n* → layer *n−1* | Strict 1 → 2 → … → *n* | **Sequential drafts (default)** or **GitHub stacks (opt-in)** — picked in the follow-up question below |
| **Hybrid** | Independent where possible; chain only dependent slices | Mixed per slice | Independent anytime; chained groups in order | Normal PRs + whichever ordered-chain tooling was picked, per chained group |

**AskQuestion:** `Merge strategy?`
- **Independent to master (Recommended)** — when slices are separable by concern or owner without cross-slice compile/runtime dependency.
- **Ordered chain** — when ordering matters (shared types/interfaces, migrations before usage, refactor before callers, feature flag plumbing before UI).
- **Hybrid** — agent marks each slice `independent` or `chained-on:<slice-id>` in the plan table.

**Recommendation rule:** prefer **Independent** unless you can name a concrete dependency (symbol, migration, or runtime contract) that forces ordering. Say why in one line when recommending an ordered chain or hybrid.

**If Ordered chain (or any chained group in Hybrid) was picked, ask a second question before §3 — do not assume tooling:**

**AskQuestion:** `Ordered-chain tooling?`
- **Sequential drafts (Recommended)** — plain branches (branch *n* from branch *n−1*), plain `gh pr create --base <prior-branch>` per slice. PR 1 opens **ready**; PR 2…*n* open as **draft** until the PR below merges, then get retargeted and marked ready in turn. More manual retargeting steps, but no `gh stack` tool and no gh-stack-induced rebase surprises.
- **GitHub stacks (`gh stack`)** — automates retargeting on merge via the [GitHub stacked PRs preview](https://github.blog/changelog/2026-07-30-stacked-pull-requests-are-now-in-public-preview/). Has caused real rebase friction in practice — pick this only when the user explicitly wants the tool, not as a default.

Do not proceed to §3 until both questions (as applicable) are answered.

## 3. Propose the split

Tailor the plan to the chosen strategy. The dependency analysis below is tooling-agnostic — it applies whether an ordered chain ends up as sequential-draft PRs or a `gh stack`.

### 3.0 — Dependency map (required before slice approval)

**Goal:** each slice builds and tests green on its PR base so CI passes on first push and reviewers are not dismissed by dependency fix commits.

**Analyze cross-slice references before finalizing order:**

1. List planned file sets per slice.
2. Find cross-slice edges — grep / read imports and references:
   - **PHP:** `use` / extends / implements / type hints / constructor injection / `ServerBuilder` route registration / config keys
   - **TS/JS/React:** `import` / `require` / shared types / API client paths
   - **Schema:** migrations vs code that reads new tables/columns
   - **Tests:** imports of classes/components defined in another slice
3. Mark each slice **`provides`** (new symbols other slices need) and **`depends-on`** (symbols only in lower slices).

**Default layer order (bottom → top)** — reorder slices to match when dependencies exist:

| Layer | Typical paths | Must land before |
|-------|---------------|------------------|
| 1 | migrations · config · generated routes | anything using schema/config |
| 2 | `libs/` models · DAOs · interfaces · enums | services · validators |
| 3 | services · validators · events | controllers · API |
| 4 | API controllers · route wiring | frontend API clients |
| 5 | shared react utils · reducers · types | feature UI |
| 6 | feature UI · templates · LESS | UI/integration tests |
| 7 | tests | with their source slice, or immediately after the slice they cover |

**Rules:**

- **Independent slice:** must build and test against `<default>` with **only** that slice's commits (`blocked-by` if it imports symbols from another slice not yet on default).
- **Chained slice *n*:** branch base = slice *n−1* branch · PR base = slice *n−1* branch (or `<default>` for slice 1). Never put consumers above providers.
- **Coupled pair** (interface + all callers, migration + reader, type + every importer): keep in one slice **or** chain with provider strictly below consumer.
- **Flag in plan:** `blocked-by: slice-N (<symbol>)` when ordering is wrong — fix order or merge slices **before** §4.

**Independent viability check (before approving plan):** for each independent slice, confirm no import/reference targets a file in a later or parallel slice. If it does → switch slice to **chained-on** or reorder.

**Chain sanity check:** cumulative file union of slices 1…*n* should match integration diff prefix — slice *n* tip must not reference files only in slice *n+k*.

**FE / demo tagging (required when the diff has UI files):** for each slice, note whether its own file list matches the demo heuristic (react|tsx|jsx|less|css|scss|tpl|images — same heuristic as ship §7f 5a). Slices that match need a demo scoped to that slice's own PR in §4 — flag them in the plan table (`demo: yes/no`) so it isn't decided ad hoc later.

**All strategies:**
- Usually PR titles are enough. Add a one-line scope note only when a title is unclear.
- **PR title (required — CI):** each slice gets a title per **`pr-title-convention.md`** (`<type>(<JIRA-ISSUE>): <subject>`). Include in the plan table before approval.
- Optimize for reviewer-aligned PRs with minimal unrelated diff: split independent owners or concerns, keep tightly coupled changes together.
- Show a **Mermaid diagram** when there are multiple slices (chain for ordered; parallel nodes for independent).
- For ordered-chain/hybrid chained groups: list **branch names bottom → top** (used for sequential-draft PR bases, or by `gh stack init` if that tooling was chosen).

**Independent to master:**
- Re-slice so each PR is self-contained against the default branch.
- If a slice cannot merge alone, flag it in the plan (`blocked-by: <reason>`) and offer: defer that slice, fold it into a chained group, or switch strategy to **Hybrid** / **Ordered chain**.

**Ordered chain:**
- Order foundation → consumer per §3.0 dependency map. Number slices explicitly (1, 2, 3…).
- Plan table columns: `# · branch name · PR title (pr-title-convention.md) · files (≤15) · provides · depends-on · blocks · demo`.

**Hybrid:**
- Plan table columns: `slice · branch · PR title · files · merge · provides · depends-on · demo` where `merge` is `independent` or `chained-on:<prior-slice>`.
- Every `chained-on` edge must respect §3.0 layer order.

**AskQuestion:** approve the slice list (branch names + **PR titles** + file lists + demo flags). **Fast path:** ≤3 slices and user picked strategy in same message as plan table → implicit approval unless user asked to adjust. Otherwise stop until answered.

## 3.5 — Integration branch reference (push only if requested)

**After slice plan approval · before §4.**

**Default: keep it local.** Slicing does not require pushing the integration branch to `origin` — every command in §4 reads from the local integration branch (or its backup ref from Hard rules). Skip straight to the file-list snapshot below unless one of these applies:

- User explicitly asks to push it.
- User wants a demo recorded/verified against a stable remote branch instead of local-only, or wants a GitHub compare link.
- `/ticket-ship` §7e already pushed this branch — then there's nothing new to do, just confirm `origin/<integration-branch>` matches local HEAD and use that as the reference instead of the local ref.

**AskQuestion (only if not already decided by one of the above):** `Push integration branch to origin?` → **Skip (Recommended — not needed to slice)** | **Push**.

If pushing:
```bash
git push -u origin <integration-branch>
```
Print branch name · SHA · file count · GitHub compare link if helpful.

**Save the integration file list now, regardless of push** — this is the source of truth §4f diffs against later:
```bash
git diff --name-only <default>...<integration-branch> | sort > /tmp/integration-files.txt
wc -l /tmp/integration-files.txt   # log this number — you will match it exactly in §4f
```
(If you pushed and prefer the remote comparison, use `origin/<default>...origin/<integration-branch>` instead — either is valid as long as §4f stays consistent about which one it uses.)

Slice branch creation in §4 does not wait on any of the above — proceed once the file list is saved.

## 4. Execute the split

### 4a. Build slice branches (all strategies)

**Ordered-chain / hybrid chained groups:** **sequential only** bottom → top. Never start slice *n+1* until slice *n* passes §4b build + test gate.

**Independent slices with no file overlap:** create branches / commits in **parallel shell turns** only after each slice passes its own §4b gate in isolation.

For each approved slice (chained groups still **sequential** bottom → top):

1. Create a branch from the planned base (default for independent slice 1; prior slice branch for a chained continuation; see plan for hybrid).
2. Stage and commit **only** the planned files or hunks.
3. **`git checkout <slice-branch>`** — build + test gate runs on this tip (§4b).
4. Push the slice branch when §4b passes — before opening its PR (independent, or the bottom of a sequential-draft chain), before retargeting a downstream draft PR (sequential drafts), or before `gh stack link` (GitHub stacks, opt-in).

### 4b. Build + test + review gate (before PRs — required)

**Do not open PRs until every slice passes build and its own tests in its merge context.** Fix slice order or slice commits first — not after reviewers approve.

**Per slice (checkout slice branch tip):**

1. **`the repository`:** run all three builds in **`build-gate.md`** (`npm run build` · `webpack:build:csp` · `webpack:build:dev-tools`). Must exit 0 · no `ERROR in` · compiled with **0 errors**.
2. **PHP/TS touched in slice:** `phpstan analyze` on changed PHP · `npm run lint:errors` · `npx tsc --noEmit` when `.ts/.tsx` in slice.
3. **Independently testable (required):** run the slice's own test suite (unit / component / relevant integration tests) at its own branch tip — not deferred to a later slice or to the full integration branch. A slice whose tests only pass once a later slice's code exists means a missed dependency in §3.0 — fix the slice plan, don't ship it broken.
4. **Chained slice *n*:** branch must include slices 1…*n−1* — failures here mean wrong base, wrong order, or missing `provides` in a lower slice. **Halt** · re-run §3.0 · adjust plan before push.
5. **Independent slice:** must pass with base `<default>` only — import errors mean `blocked-by` was missed · restack or merge slices.

**Execution order:**

| Strategy | Build + test gate |
|----------|--------------------|
| **Ordered chain** | Slice 1 green → push → slice 2 green → push → … (strict serial) |
| **Hybrid chained group** | Same serial rule within each chained group |
| **Independent** | Each slice green on its own branch before any slice PR opens (parallel OK after all green) |

**On failure:** do not push · do not open PR · do not mark ready. Fix commits or reorder slices · re-run §4b on affected slices. Avoid post-approval fix commits that dismiss reviews.

**Review (after build + test green):**

**Speed:** **`workflow-speed.md` § Do not repeat gates**.

| Context | Per slice (after §4b green) |
|---------|-----------------------------------|
| **From `/ticket-ship` after integration §7f-pre passed** | phpstan/lint on slice paths only if not already run in §4b · skip redundant webpack. Full §7f-pre again only if slice has migrations · new public API · or security surface. **Copilot track D:** once on integration draft or the bottom PR of a chain — not per slice. |
| **Standalone `/split-to-prs`** | Full `review-gate.md` + CI on slice diff · batch reviewers in one message · gate 1 apply · **`commit-gate.md`** before each slice commit · **AskQuestion** push · **re-run §4b** after any fix commit |

### 4c. Open PRs — Independent

Per independent slice:

```bash
gh pr create --base <default> --head <slice-branch> \
  --title "feat(PROJ-123): <subject>" \
  --body-file .git/PR_BODY.md \
  [--attach './<path>#<alt>']...
```

Title must match **`pr-title-convention.md`**. Body follows `pull-request.md`: Summary, Ticket, Testing, optional Demo.

**Per-slice demo (required when §3.0 flagged this slice `demo: yes`):** attach a demo scoped to *this* slice's own change, not a blanket copy of the whole-feature demo. Reuse the overall recorded demo only if it actually depicts this slice's own diff; otherwise **AskQuestion `Demo files`** for a slice-specific screenshot/recording before opening this PR (`pr-quality-gate.md` §5a resolution rules apply). Slices flagged `demo: no`: omit `### Demo` entirely.

### 4d. Open PRs — Ordered chain

Two tooling paths — chosen in §2. Same dependency order and §4b gate either way; only the retargeting mechanics differ.

#### 4d-i. Sequential drafts (default — no `gh stack`)

1. Branches already built bottom → top per §4a (branch *n* based on branch *n−1*).
2. **Open PRs bottom → top, once every slice has passed §4b in its own merge context:**
   ```bash
   gh pr create --base <default> --head <slice-1> \
     --title "feat(PROJ-123): <subject>" --body-file .git/PR_BODY_slice1.md \
     [--attach './<path>#<alt>']...

   gh pr create --base <slice-1> --head <slice-2> \
     --title "test(PROJ-123): <subject>" --body-file .git/PR_BODY_slice2.md \
     [--attach './<path>#<alt>']...
   # ... continue up the chain, each --base the prior slice branch
   ```
   Attach a per-slice demo on any PR whose slice was flagged `demo: yes` in §3.0 — same rule as §4c.
3. **Mark PR 1 ready; leave PR 2…*n* as `--draft`.** Reviewers can start on the bottom of the chain immediately; downstream PRs show a real diff against their real base so review isn't blocked, but they aren't asking for approval until their base has landed.
4. **State the chain position in every draft PR body** — one line, e.g. `Stacked on #123 — draft until that merges`.
5. **When PR *n* merges into its base:**
   - `git fetch origin`
   - Retarget PR *n+1*: `gh pr edit <pr-n+1> --base <new-base>` (usually `<default>` once the lower layer has merged, or the next surviving branch if landing bottom-up one at a time).
   - Merge the new base into slice *n+1*'s branch locally, resolve conflicts if any, push.
   - Re-run §4b on slice *n+1* against its new base.
   - `gh pr ready <pr-n+1>`.
   - Repeat up the chain.
6. **Never** force-push a slice branch to "fix" a retarget — merge the new base in; don't rewrite history a reviewer may have already pulled.

#### 4d-ii. GitHub stacks (`gh stack` — opt-in only, per §2)

Only when the user explicitly chose this tooling in §2. Follow **`gh-stack.md`**.

Summary:

1. Ensure **`gh stack`** extension is available (`gh stack --help`; install with `gh extension install github/gh-stack` if not).
2. **Plan approved PR titles** — per **`pr-title-convention.md`** (CI-required).
3. Optional local tracking: `gh stack init --base <default> <slice-1> <slice-2> …`
4. **Create draft PRs bottom → top** with explicit titles (preferred):
   ```bash
   gh pr create --draft --base <default> --head <slice-1> \
     --title "feat(PROJ-123): …" --body-file .git/PR_BODY_slice1.md
   gh pr create --draft --base <slice-1> --head <slice-2> \
     --title "test(PROJ-123): …" --body-file .git/PR_BODY_slice2.md
   ```
5. **Link stack:** `gh stack link --base <default> <pr-or-branch-1> <pr-or-branch-2> …`
6. **Never** use `gh stack submit --auto` without `gh pr edit --title` on every new PR.
7. Report with `gh stack view` — verify titles before marking ready.

**Notes:**
- Default: full stack as **draft** with CI-valid titles — **AskQuestion** before `gh pr ready` / `--open`.
- **Every slice passed §4b** before any PR in the stack was opened — do not link a stack with red middle layers.
- Interactive fallback: `gh stack submit` (no `--auto`) when user is at terminal — set titles in TUI.
- Merge is user-driven: `gh stack merge` — agents do not auto-merge.
- If the user runs into `gh stack` rebase friction mid-flow, offer to fall back to **4d-i** for the remaining un-merged PRs — plain `gh pr edit --base` works on any branch whether or not it was ever linked into a stack.

### 4e. Open PRs — Hybrid

- **Independent slices:** §4c.
- **Each chained group:** §4d-i (default) or §4d-ii (only if the user chose GitHub stacks for that group) — pick per group, not once for the whole plan.

### 4f. Split verification gate (required — blocks completion)

**Why this exists:** a prior split silently dropped files during the slice-branch cherry-pick step — the plan looked complete, the PRs looked fine individually, and the gap was only caught later by hand, after painful debugging. Verification must run against the **actual pushed branches/PRs**, not the plan, and it must **halt** on any mismatch instead of noting it as a footnote.

**Run this after every slice PR is opened, before §5 Report back. Do not skip. Do not summarize as done if this fails. Works identically regardless of merge-strategy tooling — independent, sequential drafts, or `gh stack`.**

1. **Rebuild the integration file list** (or reuse `/tmp/integration-files.txt` from §3.5 if the integration branch has not moved):
   ```bash
   git diff --name-only <default>...<integration-branch> | sort > /tmp/integration-files.txt
   # or, if §3.5 pushed it and you're comparing remotes: origin/<default>...origin/<integration-branch>
   ```
2. **Build the union of every slice's files** from the actual remote refs (not local working state — a branch you never pushed or a commit that got left out of the push proves nothing):
   ```bash
   : > /tmp/slice-files.txt
   for pr in <slice-pr-numbers...>; do
     gh pr diff "$pr" --name-only >> /tmp/slice-files.txt
   done
   sort -u /tmp/slice-files.txt -o /tmp/slice-files.txt
   ```
   Chained PRs: `gh pr diff <pr>` already shows only that PR's own diff against its current base — no need to subtract lower layers manually, and this stays correct even after a sequential-draft retarget in §4d-i changes the base.
3. **Diff both directions — both must be empty:**
   ```bash
   echo "--- in integration branch, missing from every slice PR ---"
   comm -23 /tmp/integration-files.txt /tmp/slice-files.txt
   echo "--- in a slice PR, not in the integration branch (drift / stray file) ---"
   comm -13 /tmp/integration-files.txt /tmp/slice-files.txt
   ```
4. **Check for unintended duplicates** — the same file touched in two *independent* (non-chained) slices usually means a merge conflict waiting to happen:
   ```bash
   sort /tmp/slice-files.txt | uniq -d
   ```
   A duplicate is fine only when it is an expected chained-layer edit (file touched again by a higher layer on purpose) — confirm against the plan's `provides`/`depends-on`, don't wave it through.
5. **On any missing file (§4f.3 first block non-empty):** halt. Do not report the split as done. Identify the correct slice from the dependency map, add the file there as a new commit (`git checkout <slice-branch>` → `git checkout <integration-branch> -- <path>` → re-run §4b build gate for that slice → push → re-run §4f). If the file doesn't cleanly belong to any existing slice, ask the user before inventing a new one.
6. **On any stray file (§4f.3 second block non-empty):** halt. This usually means a slice branch was cut from a stale base or picked up an unrelated local change — investigate before proceeding; do not just delete it from the PR without understanding why it's there.
7. **Only when both directions are empty:** log `Split verification: N files, N accounted for, 0 missing, 0 stray` with the actual counts, then continue to §5.

## 5. Report back

Keep it short:
- Merge strategy chosen, and (if ordered chain/hybrid) which tooling — **sequential drafts** or **GitHub stacks**.
- **Dependency order** — slice `provides` / `depends-on` summary · any reordered slices vs first draft.
- **Build + test gate** — each slice webpack/phpstan/lint/tests green before PR (chain serial order logged).
- **Integration branch reference** — local SHA + file count; origin SHA too only if it was pushed (§3.5).
- **Per-slice demos** — which PRs got a demo attached and why (FE files present), which were skipped.
- PR titles, URLs, and chain/stack info (`gh stack view` only if that tooling was used).
- **§4f Split verification gate result** (must be pass — file counts matched, 0 missing, 0 stray). Never reach this report with an unresolved §4f failure.
- Integration branch ref preserved.
- Slices deferred or left on the integration branch (independent mode blockers).
- Do not delete the backup ref or integration branch unless the user asks.

**References:** `gh-stack.md` (opt-in tooling only) · [GitHub stacked PRs changelog](https://github.blog/changelog/2026-07-30-stacked-pull-requests-are-now-in-public-preview/)
