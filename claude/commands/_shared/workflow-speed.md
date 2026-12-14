# Workflow speed (shared)

Referenced by **`/ticket-ship`**, **`/split-to-prs`**, **`/pull-request`**, **`/review`**, **`/commit`**, **`review-gate.md`**, **`pr-parity-gate.md`**.

**Goal:** same quality gates, fewer round-trips and redundant passes. **Safety unchanged:** **`commit-gate.md`** (message + AskQuestion before every commit, including ad-hoc "fix tests/build") · never push without approval · never mix feature work with review fixes · never skip §7d.

## AskQuestion cadence

Ask only when the answer is **non-obvious** or **not cheaply reversible**. Ask on the *decision* — not the *mechanics*.

| Skip AskQuestion when | Still ask when |
|----------------------|----------------|
| Merge succeeded + ancestor check passed (§7d) | Conflicts · ancestor check failed |
| Integration branch already on `origin` (§7e / split §3.5) | First push · new commits since last push |
| User validated + demo in same session (`/ticket-build` §5) | Cold-start `/split-to-prs` · UI diff with no demo mention |
| Mechanical §7b groups user approved in `/ticket-plan` | Novel grouping · >3 slices · strategy unclear |
| Draft PR exists from §7f-pre D — §7f only polishes + `gh pr ready` | No draft · user wants title/body changes |

**Batch gates:** one AskQuestion with multiple options beats three sequential ones.

**Exception — plan approval (`/ticket-plan`, `/implement-ticket`):** never batch plan markdown + AskQuestion in one turn. Plan in chat → **end turn** → AskQuestion on the next turn (`ticket-plan.md` §3a–3b).

**Exception — user bug reports during `/ticket-build`:** run **`core-rethink-gate.md`** (full branch review + fresh proposal). Do not enter a per-symptom patch loop.

| Instead of | Use |
|------------|-----|
| Title → Demo → Open PR (3 gates) | **`Open PR`** → title (3 labels) + demo Y/N + draft\|ready\|edit; Demo Yes → auto-scan `~/Desktop` → **`Demo files`** AskQuestion (scanned picks or attach in chat, agent resolves path) |
| Apply fixes → Commit → Push (3 gates) | Gate 1 **`Apply fixes?`** (or **`Review fix batch?`** for apply only) → gate 2 **`commit-gate.md`** (always separate — never batch commit with apply) → push AskQuestion after §7d (§7e) |
| Merge strategy → slice approval (2 gates) | Show plan table in same message as strategy AskQuestion; slice approval only if >3 slices or user asked to adjust |

## Parallel execution (mandatory)

**One assistant turn** = multiple tool calls together when independent.

| Stage | Batch in one turn |
|-------|-------------------|
| §7a / §7-pre | test suites + phpstan + lint + tsc + webpack builds (`build-gate.md` for the repository) |
| §7f-pre A+B+C | CI MCP (≤20 files/round) + all `Task` reviewers + parity checklist start |
| §7f detect | `gh repo view` + `git status` + `git log` + `gh pr list` |
| §7b prep | `git status -short` + `git diff --name-only` + `git diff --stat` + `git log -n 10` |
| `/pr-triage` §1 | `gh pr view` + checks + diff names + `git fetch` + `git status` |
| Split independent slices | Create/push slice branches with no file overlap in parallel shell turns **after each slice passes §4b build gate** |
| Split chained slices | **Serial** — slice *n* §4b green before slice *n+1* branch work (`split-to-prs` §4a–§4b) |

**Forbidden:** sequential subagent launch-and-wait · sequential CI file-by-file across turns when batchable.

## Do not repeat gates

| Already done | Skip on |
|--------------|---------|
| §7f-pre A+B+C on integration branch (`/ticket-ship`) | Split slices: §7a mechanical only on slice diff |
| §7f-pre track D on integration/draft PR | Per-slice Copilot — run once on bottom stack PR or integration draft |
| CI in §7f-pre A | `/commit` §2b during same ship session |
| CI + subagents on unchanged SHA | Re-run only affected tracks after **approved** fix commit |

**Split inherit rule (`/split-to-prs` from ship):** integration §7f-pre passed → per slice: §4b build gate (webpack + phpstan/lint in merge context) then review on slice paths. Full §7f-pre again only if slice adds migrations, new public API, or security surface. **Chained groups:** serial §4b — never parallel slice branches before lower layers green.

**CI (`/pr-triage`):** only after new commits post-§7f-pre (`git log origin/<branch>..HEAD` non-empty since last gate).

## Read budget

- **Commands:** thin routers — **`Read` the skill**, not duplicate tables.
- **Ship:** never `Read` `commit.md` or `pull-request.md` — inline §7c/§7f only.
- **Reference docs:** `implement-ticket-reference.md` = human deep-dive — agents on ship **do not load** unless stuck (`ticket-ship` line 5).
- **Shared gates:** link `review-gate.md` / `pr-parity-gate.md` — do not copy fix-discipline prose into chat.

## Tiny/Small fast path (≤5 files or ≤200 lines)

- Reviewers: tier table in `review-gate.md` (fewer subagents, still **parallel**).
- Copilot parity checklist (`pr-parity-gate.md` C): changed files + direct callers only — skip categories not triggered by diff.
- §7b: single AskQuestion for all groups when plan was pre-approved. **§7c:** still **AskQuestion** commit subject per group (`commit-gate.md` — no silent infer).
