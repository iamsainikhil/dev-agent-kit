# Workflow speed (shared)

Referenced by `/sdlc-build`, `/sdlc-ship`, `/ticket-ship`, `/split-to-prs`, `/pull-request`, `/review`, `/commit`, `review-gate.md`, and `pr-parity-gate.md`.

**Goal:** keep every safety and quality gate with fewer round-trips and zero redundant passes. **Safety unchanged:** `commit-gate.md` before every commit, explicit push confirmation, never mix feature WIP with review fixes, never skip merging the latest default branch before PR.

## Confirmation cadence

Ask only when the answer is **non-obvious** or **not cheaply reversible**. Ask on the decision, not the mechanics.

| Skip confirmation when | Still confirm when |
| :--- | :--- |
| Clean merge of default branch + ancestor check passed | Conflicts or ancestor check failed |
| Branch already pushed and in sync with `origin` | First push or new local commits since last push |
| User validated + provided demo in the same session | Cold-start `/split-to-prs` or UI diff with no demo yet |
| Commit groups match an approved plan | Novel grouping, >3 slices, or unclear split strategy |
| Draft PR already exists and only needs polish + `gh pr ready` | No draft yet or user wants title/body edits |

**Batch independent choices:** one structured confirmation (`harness-adapter.md`) with 2 to 3 related questions beats three sequential prompts.

**Exception (plan/spec approval):** never hide a new spec or plan behind a modal in the same turn. Output the full spec/plan text first, then confirm.

**Exception (repeated bugs during build):** switch to `core-rethink-gate.md` (holistic branch review) instead of patching symptoms one by one.

| Instead of | Use |
| :--- | :--- |
| Title -> Demo -> Open PR (3 gates) | Single `Open PR` gate (3 title options + demo Y/N + draft/ready/edit); if Demo Yes, auto-scan `~/Desktop` and ask `Demo files` |
| Apply fixes -> Commit -> Push (bundled) | Gate 1 `Apply fixes?` -> Gate 2 `commit-gate.md` (always separate) -> separate push confirmation |
| Merge strategy -> slice approval (2 gates) | Show slice plan table with strategy confirmation; re-confirm only if >3 slices or user adjusts |

## Parallel execution (mandatory)

Put independent read-only tool calls in **one assistant turn**.

| Stage | Batch in one turn |
| :--- | :--- |
| Mechanical checks | Affected tests + lint + typecheck + documented production build (`build-gate.md`) |
| Pre-PR review (A+B+C) | Local CI checks + all read-only reviewer subagents + parity checklist |
| PR detect | `gh repo view` + `git status --short` + `git log -n 20 --oneline` + `gh pr list` |
| Commit prep | `git status --short` + `git diff --name-only` + `git diff --stat` + `git log -n 10 --oneline` |
| `/pr-triage` §1 | `gh pr view` + `gh pr checks` + `gh pr diff --name-only` + `git fetch` + `git status --short` |
| Split independent slices | Create/push non-overlapping slice branches after each passes `build-gate.md` |
| Split chained slices | **Serial:** slice *n* build green before building slice *n+1* |

**Forbidden:** launching read-only reviewer subagents sequentially and waiting for each one before starting the next.

## Do not repeat gates

| Already done | Skip on |
| :--- | :--- |
| Full review gate passed on integration branch | Split slices: run `build-gate.md` + lint/tests on slice tip; re-run full review only if slice adds migrations, public API, or security surface |
| Local CI checks passed on unchanged SHA | Re-running identical checks before commit unless files changed |
| Checks + reviewers passed on commit X | Re-run only affected checks after an approved fix commit |

## Read budget

- **Commands:** thin routers that read the canonical `SKILL.md` directly.
- **Reference docs:** load `implement-ticket-reference.md` only for the specific section needed, never wholesale.
- **Shared gates:** reference canonical `~/.agents/dev-agent-kit/shared/<file>.md` rather than duplicating rule prose.

## Tiny/Small fast path (<=5 files or <=200 lines)

- Reviewers: use the Tiny/Small tier in `review-gate.md` (fewer angles, still parallel).
- Parity checklist: inspect changed files and direct callers only, skipping untriggered categories.
- Commit subjects: still always confirm via `commit-gate.md`.
