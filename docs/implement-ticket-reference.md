# JIRA ticket workflow — expanded reference

**Not injected.** Read **one** section matching the active command — never the whole file.

| Command | Read this section |
|---------|-------------------|
| `/ticket-plan` | § ticket-plan |
| `/ticket-build` | § ticket-build |
| `/ticket-ship` | § ticket-ship |
| `/implement-ticket` | router → **Read `ticket-plan.md`** and run phases 1–3 only; two-turn plan approval |

Authoritative slim commands: `ticket-plan.md`, `ticket-build.md`, `ticket-ship.md`, `implement-ticket.md` (router).

---

## Harness runtime (Claude Code, OpenCode, and Agent Skills hosts)

- Split workflow: load only the active `/ticket-*` skill rather than reading all three at once.
- `/ticket-ship` runs commit and PR steps inline; do not load `skills/commit/SKILL.md` or `skills/pull-request/SKILL.md` during ship.
- **Confirmation gates:** use the host's structured question tool (`~/.agents/dev-agent-kit/shared/harness-adapter.md`: `AskUserQuestion` in Claude Code, `question` in OpenCode, or numbered options in chat when headless).
- **Plan approval (`/ticket-plan`, `/implement-ticket`):** output the full plan in chat first and end the turn before running the approval confirmation so the user reads the plan before approving.
- Commit-msg and PR-title options: exact subject lines only.

Standalone: `/commit` (`~/.agents/skills/commit/SKILL.md`, supports focused multi-commit when >15 files); `/pull-request` (`~/.agents/skills/pull-request/SKILL.md`).

---

## ticket-plan

### Phase 1 — Jira detail

**Parse checklist:** summary · issue type (drives commit `type` hint) · status · full description (don't flatten ADF/code blocks) · AC (heading "Acceptance Criteria" / "AC" or custom field) · comments chronological (newer may override description) · attachment/link URLs only · Figma URLs everywhere in ticket · `is blocked by` / `depends on` → fetch each blocker status.

**Figma URL → MCP:** `figma.com/design/:fileKey/...?node-id=1-2` → node id `1:2`.

**Summary format:** link `https://<your-org>.atlassian.net/browse/<ID>` · 2–3 intent sentences · numbered AC · open questions.

When the ticket references systems or docs that are not in this checkout, read the links the user provides before locking the plan. Do not invent sources.

---

## Phase 2 — Clarify prompts

Cover when relevant: which surface · mobile/desktop · defaults/error/empty states · feature flag name and rollout · existing data · other tickets or unmerged PRs · telemetry, accessibility, and i18n if the ticket omits them.

Mandatory even if ticket looks clear — state "no questions" + rationale, then confirm.

---

## Phase 3 — Branch edge cases

- Stale local default: `git rev-list --count master..origin/master` — branch from `origin/<default>`, not local `<default>`.
- Never `git checkout -B` (resets existing branch).
- **Branch name:** `<username>/<TICKET>-<kebab-slug>` (e.g. `you/PROJ-1234-pretrial-popover`). Ticket id anywhere in the name is fine — ship/PR/commit scan for the **first** `[A-Z]{2,}-\d+`.
- Branch without JIRA id → scope-less commits in Phase 7; PR body needs manual ticket link.
- Uncommitted work: ask proceed; never auto-stash.

**Plan quality:** grep and read before naming paths. UI plans cite components and tokens that exist in the repo after a Figma pass.

### Phase 3 — Present plan, then approve (two turns)

**Order is mandatory:**
1. **Turn 1:** Draft plan (full markdown in the assistant message). **End the turn.** No confirmation modal in the same turn.
2. **Turn 2+:** Run `Plan approval` confirmation (`harness-adapter.md`) only after the plan is visible in a prior assistant message.

**Plan message must include:** branch name, issue link, intent, numbered **Core** steps with real paths, **Tests** section (if applicable), **Accessibility** (`a11y-gate.md`) and **i18n** (`i18n-gate.md`) if UI/copy changed, risks/open items, and file-count estimate.

**Confirm `Plan approval`:** **Approve** | **Revise** | **Decline**. Skip confirmation when the user already replied in chat with an explicit choice.

| Choice | Action |
|--------|--------|
| Approve | Tell user to run `/ticket-build` |
| Revise | Re-draft plan from feedback; re-present in chat; re-ask |
| Decline | Stop — no branch checkout beyond what user already approved, no implementation |
| Other | Incorporate free-text from input field; re-present plan in chat; re-ask |

---

## ticket-build

### Phase 4-pre — Branch check (required, before any edit)

Every `/ticket-build` invocation (including a fresh chat resuming an approved plan) verifies `git rev-parse --abbrev-ref HEAD` before touching a file. On `main`/`master`: halt and checkout or create the branch named in `/ticket-plan` §3 off `origin/<default>`. On a feature branch that does not match the plan: confirm before proceeding. See `~/.agents/skills/ticket-build/SKILL.md` §4-pre.

### Phase 4 — Comments

**Production code:** brief comments only for non-obvious *why* — see **`code-comment-rules.md`**.

**Test files:** no **new** comments; remove legacy comments only inside test functions you edit (`code-comment-rules.md`).

**Ticket IDs:** only on **`TODO` comments** — never in ordinary code comments. IDs live in commits, branch, PR.

---

## Phase 4a — Figma and the design system (UI)

1. **Figma** `get_design_context` is a reference and a screenshot, not final code.
2. Reuse components and tokens already in the repository. Do not paste raw hex from Figma when the project has tokens.
3. **Accessibility:** `a11y-gate.md`.
4. **i18n:** `i18n-gate.md` when the diff changes user-visible copy.
5. If design-system docs are unavailable, say so once and follow neighboring code plus the screenshot.

---

## Phase 4b / 4c

- Run the repository's documented linter, typechecker, and static analysis on changed files.
- If a schema migration was added, run the repository's migration command before user verification.
- Never weaken linter/typecheck baseline or config files to silence errors.

**Handoff examples:**
- Frontend: start the project dev server, load the route, verify behavior and keyboard flow (`a11y-gate.md`).
- Backend / CLI: provide exact request or CLI command and expected output.

Visual work: ask for a screenshot/recording for PR Demo.

### Phase 4d — User bugs / validation failure (rethink, not patches)

When the user reports bugs, "not working", or rejects the approach:

1. **Stop** per-symptom patch mode (`core-rethink-gate.md`).
2. Inventory full branch: `git diff --stat <default>`, file list, commits, re-read plan/AC.
3. Write diagnosis: intent vs branch, shared root cause(s), what is overcooked, simpler fresh design.
4. **Confirm** `Core rethink` before rewrite (unless user already directed a full rewrite).
5. Execute clean replacement (delete dead layers), then re-run §4b and §4c.

---

## Phase 6 — Tests

Read sibling test files first. **No new comments in tests** (remove legacy comments only inside test functions you edit; `code-comment-rules.md`). E2E only if the plan included it.

**No unnecessary tests** (`pr-quality-gate.md` §1): cover acceptance-criteria behavior and real regression risks only.

| Stack | Narrow test command example |
| :--- | :--- |
| JS / TS | `npx vitest run path/to/file.test.ts` or `npx jest --runTestsByPath path/to/file.test.ts --no-coverage` |
| Python | `pytest path/to/test_file.py -k test_name` |
| Go | `go test ./pkg/foo -run TestBar` |
| Rust | `cargo test test_name` |

---

## ticket-ship

**PR quality gates** (detail: `pr-quality-gate.md` in `_shared/`):

1. **≤15 files per opened PR** — count `git diff --name-only <default>`; never one monolithic PR over limit.
2. **Build first, split later** — complete feature on one branch; user validates + records demo; then **`/split-to-prs`**. Pushing the integration branch to `origin` first is optional — only do it if the user wants a remote demo reference or compare link.
3. **No unnecessary unit tests** — prune during build §6; **no new test-file comments** (scoped cleanup only); **no ticket IDs in code except TODO** (`code-comment-rules.md`).
4. **§7f-pre PR parity** before ready PR — CI + parallel subagents + Copilot parity + **Copilot on draft PR** (`pr-parity-gate.md`). Replaces §7f-pre / §7a-review / §7e-review.
5. **Merge latest default before push/PR** — required §7d **after** §7c and any pre-push fix commits; verify `git merge-base --is-ancestor origin/<default> HEAD` before §7e.

### Phase 7 — overview

**Pipeline:** `7-pre` → `7-size` → `7a mechanical` → `7b` → `7c` → **`7f-pre` A+B+C (local)** → **[fix commits if needed]** → `7d` → `7e push` → **`7f-pre` D (draft + Copilot)** → `7f ready PR`.

**Fix discipline:** never mix review fixes with uncommitted feature work. Commit feature (§7c) → commit fixes separately → merge default (§7d) → push → PR.

**Why old Phase 7 was slow:** CI + review ran on **stale SHAs** (pre-commit, pre-merge) and again at §7e-review. **Why Copilot surprised you:** Copilot reviews the **GitHub PR** on the **post-merge pushed branch** — we opened the PR last and only optionally asked about Copilot.

### Phase 7 — PR size check

**≤15 files** → one PR at §7f. **>15 files** → **`/split-to-prs`** — each slice gets **§7f-pre** + PR titled per **`pr-title-convention.md`**, is independently testable, and gets its own demo if it touches FE. Ordered/chained slices default to **sequential-draft PRs** (first PR ready, rest draft, plain `gh pr create`); `gh stack` only if the user opts in. **§4f split verification gate is required** before the split is reported done — no exceptions. **Speed:** integration §7f-pre once · slices §7a mechanical only (`workflow-speed.md`).

### Phase 7a — Mechanical gate only

Tests, static analysis, lint, typecheck, and `build-gate.md` when the diff touches a built package.

Prune unnecessary tests · in **edited** test functions remove legacy comments · in **edited** code remove ticket IDs from non-TODO comments (`code-comment-rules.md` — scoped only).

### Phase 7f-pre — PR parity gate (required before ready PR)

**Replaces** Phase 7f-pre, 7a-review, and 7e-review.

**Pre-push (A+B+C):** after §7c on branch vs `<default>` — CI + subagents + parity checklist. If fixes: separate fix commit(s) **before** §7d.

**Post-push (D):** after §7d + §7e — draft PR + Copilot PR review (or logged skip).

1. **Parallel:** CI MCP + tiered subagents + Copilot parity checklist (pre-push).
2. **Test eval:** sibling tests or parallel **`shell`** eval subagents for behavioral findings.
3. **Self-verify grind** → one consolidated verified table (never raw dumps).
4. **Fix discipline:** §7c first · fix commit(s) · §7d · push · never mix fixes with unstaged feature work.
5. **Confirm** before apply, commit (`commit-gate.md`), and push; max 2 fix rounds.
6. Exit criteria in `pr-parity-gate.md` before §7f marks PR ready.

Detail: `pr-parity-gate.md` · `review-gate.md` · `review-gate.md`.

### Phase 7f — Ready PR

Requires §7f-pre pass (or logged skip). Polish body/title · `gh pr ready` if draft exists from §7f-pre · halt if Copilot PR review not done (unless skipped with warning).

---

## Phase 7a — Changed files trap (still applies at §7a)

Before any commits on branch, `git diff <default>..HEAD` is often **empty** — use working tree:

```bash
git diff --name-only <default-branch>
git diff --name-only <default-branch> -- 'tests/**'
git diff --name-only <default-branch> -- ':!tests/**'
```

**Sibling test mapping:** find matching tests beside or mirroring the source tree (`src/billing/export.ts` -> `src/billing/export.test.ts` or `tests/billing/test_export.py`); cap to the narrowest 3 to 5 suites.

---

## Phase 7b — Grouping examples

**Good** (labels are not commit messages):
```text
1. core: extract export formatter and wire CLI + API route
   [src/export/formatter.ts, src/cli/export.ts, src/api/export.ts]
2. tests: unit and integration tests for CSV and JSON export
   [tests/export/formatter.test.ts, tests/api/export.test.ts]
```

**Bad:**
```
1. feat: extract overlay
2. test: e2e
```

**Heuristics:** helper + consumer = one commit; unrelated bugfix = separate; migrations isolated; tests after core; split by reviewable unit not file type alone.

---

## Phase 7c — Commit message detail

**Branch type hints:** `fix/`, `feat/`, `refactor/`, `chore/`, `docs/`, `test/`, … prefix or `-refactor` suffix.

**Diff inference:** `test` = test-only files; `feat` new capability; `fix` behavior correction; `refactor` no external change; etc. Branch hint ≠ staged diff → **trust diff**, mention briefly.

**Subject rules:** imperative, lowercase after `: `, no trailing period, ≤72 chars, no emoji, no `Co-Authored-By`.

**Verify:**
```bash
git log -1 --format=%s   # equals chosen line
git log -1 --format=%B   # must be empty
```
Wrong body → no amend; offer `git reset --soft HEAD~1` only if user asks.

Wins over HEREDOC / user "committing-changes-with-git" rules.

---

## Phase 7d — Merge latest default (required)

**Do not skip.** Before push (§7e) or PR (§7f), the feature branch must include the latest `origin/<default>`.

**Why merge not rebase:** preserves approved §7c commit SHAs; rebase needs force-push (forbidden in ship).

**Steps:**

```bash
git fetch origin
git checkout <default> && git pull --ff-only origin <default>
git checkout <branch>
git merge origin/<default>
# hook rejects default msg:
git merge -m "chore(<ID>): merge <default> into <branch>" origin/<default>
```

**Verify before §7e:**

```bash
git merge-base --is-ancestor origin/<default> HEAD
```

Must exit 0. If not, merge incomplete — do not push or open PR.

**Conflict flow:** user resolves → confirm → `git diff --check` + no `both modified` → `git commit` with conventional msg if hook rejects default.

**Re-gate 7a** when merge touches files overlapping branch diff or shared deps (base modules, routes, build config).

**Confirm** after merge only on conflicts or failed ancestor verification.

**§7f halt:** if ancestor check fails and user did not explicitly skip §7d, run §7d before creating PR.

---

## Phase 7f — PR detail

**PR title:** follow **`pr-title-convention.md`**. Default: `feat: add invoice export` · `fix: keep the session after login`. Use `feat(PROJ-123): …` only when that id is already in the branch or the user supplied it. Do not ask for an id.

Use the repository's default branch (`main` or `master`).

**Demo heuristic.** Yes when the diff changes UI (components, styles, templates, images). No when it is only libraries, APIs, tests, migrations, or config.

Mixed UI + backend → Yes (demo the UI).

**Body:**
```markdown
### Summary
- bullets from the diff

### Testing
- [ ] step the reviewer runs

### Demo
![<agent-drafted alt>](./<agent-resolved-path>)
```
Omit entire `### Demo` section when user chose No — not "N/A".

**Demo media:** auto-scan `~/Desktop` for recent screenshots/recordings first, then confirm `Demo files` (pick a scanned file or attach in chat). Agent resolves filename + path (`pr-quality-gate.md` §5a); never ask user to type paths. On PR create, pass repeatable `--attach './path#alt'` on `gh pr create` (gh >= 2.99.0). Never bare `TBA`.

**Updating an existing PR body:** **`pr-quality-gate.md` §5b** — never modify `### Demo` when it contains screenshots, video links, or user-added media. Fetch current body, edit other sections only, re-insert Demo verbatim.

**Grouping heuristic:** flat bullet list is fine for small PRs. When the body has ≥7 change bullets or ≥6 test checkboxes, wrap them under `#### Section` sub-headers so reviewers can scan the diff at a glance. Common Changes buckets: `Routing` · `Validation & gating` · `<Feature> behavior` · `Performance` · `Response & observability` · `Migrations` · `Docs`. Common Testing buckets: `Setup` · `Happy path` · `Partial success` · `Validation (400)` · `Access control (403)` · `Regression`. Pick only the buckets that apply; do not invent categories for empty ones.

**Drafting:** real symbols from the diff only. Testing steps stay unchecked. Mention the feature flag and how to turn it on when the change is gated.

**Create:**
```bash
gh pr create --repo <slug> --base <default> --head <branch> \
  --title "<title>" --body-file .git/PR_BODY.md \
  [--attach './<path>#<alt>']... \
  [--draft]
```
No `--reviewer` / `--label` unless user asked. Demo on **create** → **`--attach`** local media per **`pr-quality-gate.md` §5a**. **Body updates** → preserve `### Demo` per **`pr-quality-gate.md` §5b**.

---

## Troubleshooting

| Symptom | Check |
| :--- | :--- |
| Phase 7 skipped confirmation | Never auto-fix or auto-commit review issues; use Gate 1 (`Apply fixes?`) then Gate 2 (`Commit fix(es)?`); re-run §7b/§7c for feature commits |
| Agent fixed review/CI without asking | Halt; present issue + proposed fix; wait for Gate 1 before edits, Gate 2 (`commit-gate.md`) before commit |
| Agent committed after "fix tests/build" only | Halt; `commit-gate.md` (show diff + 3 subjects + confirmation before any commit) |
| Commit has unexpected body paragraph | Check `-m` flags; reset soft only if user approves |
| PR missing Demo or wrong heading | `Testing` plural; §5a Demo gate; confirm `Demo files`; `gh pr create --attach` |
| `git diff main..HEAD` empty in 7a | Use `git diff --name-only main` (working tree) |
| Pre-commit reformatted files | Re-show diff and re-confirm (`commit-gate.md`) |
| Merge hook failed | `chore: merge <default> into <branch>` (or `chore(<ID>): ...` if ID exists) |
| §7d skipped / PR on stale branch | Run §7d; verify `git merge-base --is-ancestor origin/<default> HEAD` before §7f |
| Review subagent failed twice | Confirm skip review vs halt; do not block ship forever |
| Review found issues post-fix | Re-run §7a then max one more review round |
| Tests-only diff | Run Correctness + Maintainability angles only; skip Security |
| Docs/config-only diff | Skip automated code reviewers; run checklist only |

---

## Split PR recommendation

**Phase 3 (plan):** if >~10 substantive production changes across unrelated surfaces, suggest multiple tickets/PRs before implementation.

**Phase 7 (ship):** if the integration branch exceeds **15 files**, use **`/split-to-prs`** instead of one monolithic PR. Works **standalone** too — no `/ticket-build` required; user only needs a complete, validated branch (or open PR checkout).

| Merge strategy | When | Tooling |
|----------------|------|---------|
| **Independent to master** | Slices have no compile/runtime ordering dependency | `gh pr create --base <default>` per slice |
| **Ordered chain** | Types/interfaces, migrations, or refactors must land before callers | **Default:** sequential-draft PRs — plain `gh pr create --base <prior-branch>`, first PR ready, rest draft until the one below merges (`split-to-prs` §4d-i, no extra tooling). **Opt-in:** `gh pr create --title` + `gh stack link` — [GitHub stacked PRs](https://github.blog/changelog/2026-07-30-stacked-pull-requests-are-now-in-public-preview/) — pick only when the user explicitly wants it; it has caused real rebase friction in practice. Titles either way: **`pr-title-convention.md`** |
| **Hybrid** | Mix — agent labels each slice `independent` or `chained-on:<prior>` | Normal PRs + whichever ordered-chain tooling was chosen, per chained group |

Opt-in detail: `~/.agents/dev-agent-kit/shared/gh-stack.md`. Extension: `github/gh-stack` (install only if opted into).

**Integration branch push is optional:** `split-to-prs` §3.5 — slicing works off the local branch; push only if the user wants a remote demo reference or compare link.

**Split verification is mandatory, not optional:** `split-to-prs` §4f diffs the union of every slice PR's actual pushed files against the integration branch, in both directions, and halts on any mismatch — a prior split silently dropped files here, so this gate always runs before the split is reported done.

**Already-open monolithic PR:** checkout its branch locally, treat as integration branch, run **`/split-to-prs`**, then close or replace the original PR after slice PRs are open (ask user). Link existing slice PRs with **`gh stack link`** only if the ordered chain used the opt-in GitHub-stacks tooling.

**Not the same as:** **`/review-pr`** (review someone else's PR) or **`/pr-triage`** (fix your open PR's CI/comments).
