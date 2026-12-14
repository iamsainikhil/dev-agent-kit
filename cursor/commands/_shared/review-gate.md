# Review gate (shared)

Used by **`/ticket-ship` §7f-pre** (required before ready PR), optional **`/review`** (post-commit shape). Legacy refs: §7a-review / §7e-review → consolidated into §7f-pre (`pr-parity-gate.md`).

**PR quality rules:** **`pr-quality-gate.md`** — ≤15 files · no unnecessary tests · multi-tool review after commits.

**Speed:** **`workflow-speed.md`** — parallel launch mandatory · batch fix gates · Tiny/Small tiers.

**Commits:** **`commit-gate.md`** — always AskQuestion for message + permission before `git commit`, including ad-hoc "fix tests/build" requests.

## When

| Context | When | Tracks |
|---------|------|--------|
| **`/ticket-ship` §7f-pre** | **A+B+C:** after §7c, before §7d (local diff) · **D:** after §7e push | Full pipeline (`pr-parity-gate.md`) |
| **Standalone `/review`** | On demand · same shape as A+B+C | B+C (+ A CI) · D only if user wants Copilot on draft PR |

**Legacy §7a-review / §7e-review:** removed — use §7f-pre only. **Do not** run a second full gate on the same SHA.

**CI preflight** (`review-gate.md`): §7f-pre track A · skip `/commit` §2b during same ship session · post-PR: `/pr-triage` only after new commits.

## Classify diff

Run in parallel (one shell batch):

```bash
git diff --name-only <default>
git diff --stat <default>
```

Count changed files and total `+/-` lines from `--stat` for tier selection below.

| Diff shape | Run (all in parallel) |
|------------|------------------------|
| Production code | `bugbot` + `security-review` + `cavecrew-reviewer` |
| Tests only | `bugbot` + `cavecrew-reviewer` |
| Docs/config only | skip |
|  session active | default set **+** `an extra reviewer` |

Skip: empty diff, user skip.

**Security surface** (any path matches → include `security-review` even on Tiny tier): `auth`, `login`, `session`, `csrf`, `api/`, `routes`, `Controller`, `middleware`, SQL/query builders, `upload`, `s3`, `secret`, `password`, `token`, `encrypt`, `sanitize`, `xss`, `eval`, `exec`, `shell`.

## Parallel launch protocol (mandatory)

**Goal:** reviewers run concurrently. A 2-file PR should finish in **one wall-clock cycle** (time of the slowest subagent), not hours of sequential launches.

### How to launch

1. Classify diff shape + tier (below).
2. Pick reviewer set from tables.
3. **Single assistant turn:** invoke **every** selected reviewer with **multiple `Task` tool calls in the same message** — one `Task` per subagent.
4. **Forbidden:** launch `bugbot` → wait → launch `security-review` → wait → launch `cavecrew-reviewer`. Sequential launch-and-wait is a workflow violation.
5. Wait for **all** subagents to return, then triage merged output once.

`Task` options: `run_in_background: false` (default). Alternative: all `run_in_background: true` in one message, then `Await` each `task_id` together before triage.

### Diff-size tiers (reviewer set)

| Tier | When | Reviewers (launch all together) |
|------|------|----------------------------------|
| **Tiny** | ≤3 files **and** ≤120 total changed lines (`git diff --stat`) | `bugbot` + `cavecrew-reviewer`; add `security-review` only if security surface |
| **Small** | ≤5 files **or** ≤200 total changed lines | Tiny set + `security-review` when any production code outside `tests/**` |
| **Standard** | above Tiny/Small | full set from classify table |

Tiny/Small tiers still launch **in parallel** — fewer reviewers, not sequential reviewers.

## Fix loop (two gates during `/ticket-ship`)

**Self-verify grind first** (below) — present **verified** table with **proposed fix** per row (issue, file, change summary).

### Gate 1 — approve fix (before any file edit)

**AskQuestion** `Apply fixes?` → **Apply all verified** | **Apply pick** | **Skip** — **stop until answered**. **No file edits** before approval.

### Gate 2 — approve commit (after fixes applied)

Follow **`commit-gate.md`** in full: re-run affected tests/gates · show `git diff` · **3 subject options** → **AskQuestion** `Commit fix(es)?` → **Commit** | **Adjust message** | **Skip** — **stop until answered**. **No `git commit`** without this gate.

Then §7d · §7e push (AskQuestion) per `/ticket-ship` § Fix discipline. Re-run **affected tracks only** if SHA changed (max **2** rounds).

**Standalone `/review`:** gate 1 may batch apply picks (`Review fix batch?`); **gate 2 (commit) is never batched or skipped** — even if the user only said "fix the tests".

**Re-review rounds:** re-launch only reviewers that reported high/medium (still **one parallel message**). Re-grind before presenting.

## Launch prompts (Task tool)

**bugbot / security-review:**
```text
Full Repository Path: <abs path>
Diff: branch changes
```

**cavecrew-reviewer:**
```text
Full Repository Path: <abs path>
Review branch changes against <default>. Changed files only.
Output per finding: path:line: severity: problem. fix.
For behavioral findings (logic, edge case, regression): add verify: <phpunit --filter … or --runTestsByPath …> when a sibling test likely exists.
Flag: **new** comments in tests/** or *.test.* in diff; ticket IDs in non-TODO comments; conversational/Q&A-style comments; comments longer than 2 short lines in changed core code. Do not flag legacy comments in untouched tests (code-comment-rules.md).
```

**an extra reviewer** ( session only):
```text
Verify branch changes against ticket acceptance criteria. Report gaps only.
```

## After subagents return

Follow **§ Fix loop (batch when possible)** above · then **Self-verify grind** if not already done on this raw output.

## Self-verify grind (mandatory — before user sees anything)

**Principle:** Subagent and checklist output is **unverified signal**. The main agent **grinds** — reads code, questions its own claims, finds answers — before presenting findings, proposing fixes, or posting to GitHub. **Never** relay raw reviewer tables to the user.

Subagents (`bugbot`, `security-review`, `cavecrew-reviewer`, `an extra reviewer`) hallucinate. Pattern-match without reading callers, migrations, or framework conventions. Treat every finding as a hypothesis until the main agent confirms it.

### Workflow

1. **Collect raw findings internally** — merge subagent output + your checklist notes into a **scratch list** (not user-facing).
2. **For each raw finding**, question it before it can enter the user table:
   - Did I actually read the cited `path:line` and surrounding context?
   - What **concrete evidence** proves this? (snippet, call path, failing input, grep hit)
   - What would make this **false**? Did I check that?
   - Is this contradicted elsewhere in the repo (helper, base class, existing test)?
3. **Verify** — pick the cheapest tool that can **confirm or reject with evidence**:

   | Evidence tier | When | Action |
   |---------------|------|--------|
   | **Test run** (preferred for behavior) | Finding claims wrong output, exception, edge case, regression | Run narrowest test — see § Test-backed verification |
   | **Read / Grep** | Style, naming, obvious hunk, static pattern | `Read` cited lines + callers in-file |
   | **Explore / investigator** | Cross-file write path, invariant, auth, DB shape | `explore` or `cavecrew-investigator` (read-only) |
   | **Eval subagent** | Multiple behavior claims needing test runs | Spawn **`shell`** or **`generalPurpose`** subagents in **one parallel message** — each runs assigned `phpunit --filter …` or JS `--runTestsByPath` and reports pass/fail |

   **Behavior claims without a test run when a sibling test exists = incomplete grind.**

4. **Classify each raw finding:**
   | Outcome | Action |
   |---------|--------|
   | **Verified** | Add to user-facing table with evidence (test name + pass/fail, grep hit, or trace) |
   | **Rejected** | **Drop** — do not show to user, do not fix. Optional end summary: `Rejected N findings after verification` (no per-item dump unless user asks) |
   | **Uncertain after grind** | Downgrade to `question:` with what you checked — **never** present as `must`/`should`/`HIGH` without evidence |

5. **Only the verified table** goes in chat, AskQuestion gates, PR comments, and fix loops.

### Forbidden

- Dumping subagent output directly into chat or GitHub.
- Fixing code because a subagent said so without reading the cited lines.
- Asking the user to confirm facts the agent can `Read` / `Grep` / `explore` / **run tests**.
- Presenting behavioral bugs without running a sibling test when one exists.
- Hedged presentation (`might`, `could`, `possibly`) — grind first, then state verified fact or drop.
- Skipping verification because the finding is `nit` or `LOW` — still verify; nits are cheap to confirm or reject.
- **Applying fixes or `git commit`/`git push` without AskQuestion approval** — including auto-fix after bugbot/CI/subagent findings, auto-commit after review fixes, or hook restage without gate 2.
- **Comments in test files** (new in diff), **ticket IDs in non-TODO code comments**, or **chatty/long comments in core code** — per **`code-comment-rules.md`** (scoped cleanup only; no drive-by deletes).

### Fix discipline

See `/ticket-ship` § Fix discipline · **`workflow-speed.md` § Do not repeat gates**. **Never** mix review fixes with uncommitted feature work.

**User says feature is overcooked or still broken after validation:** halt review patch loops and run **`core-rethink-gate.md`** on the feature diff before more fix commits (when still before or during §7c/§4).

**Order:** §7c complete → **gate 1 `Apply fixes?`** → apply approved fixes → **gate 2 `Commit fix(es)?`** → §7d → §7e push (AskQuestion) → track D / §7f.

Before every fix: **read cited code → confirm with test or trace when behavioral → fix**. Rejected findings: **do not fix**.

**Halt** before applying fixes if `git status` shows uncommitted paths from feature work not yet in §7c → finish §7c first.

### Commit/push approval

See **`commit-gate.md`**. **Never** `git commit` or `git push` without AskQuestion approval and an agreed message.

| Context | Rule |
|---------|------|
| **All workflows + ad-hoc fixes** | **`commit-gate.md`** — 3 subject options · **AskQuestion** before every commit |
| **`/ticket-ship`** | Gate 1 before edits · gate 2 = `commit-gate.md` · push gated at §7e |
| `/review` standalone | Gate 1 for apply · gate 2 = `commit-gate.md` (not bundled) |
| `/review-pr` | Never commit, push, or modify PR branch |

### Cross-file / HIGH claims (extra scrutiny)

When a finding depends on code the diff **does not touch** — legacy write paths, cross-file invariants, DB semantics, encoding contracts, ownership rules — **always** spawn `explore` or `cavecrew-investigator` to audit end-to-end (every write path, every read path, migrations that shaped current data) before fix or user presentation. `bugbot` in particular invents these.

- Verified true → propose fix in ticket scope after **AskQuestion**; re-run appropriate gate (`§7a` / phpstan / lint / CI) after **approved** commit.
- Verified false → reject silently; optional rebuttal in internal notes (subagent ID + evidence, e.g. every write path uses `Foo::normalize()`).
- Findings that only touch code inside the diff: still **Read** the hunk — fast confirm, not blind trust.

A test run beats a 30-second read when the finding is about behavior.

### Test-backed verification (mandatory for behavior claims)

Subagent output about **runtime behavior** is a hypothesis until a test or executable check proves it.

**Map finding → test** (sibling patterns):

| Changed path | Test lookup |
|--------------|-------------|
| `libs/**/*.php` | `tests/php/**/*Test.php` — `grep -rl 'ClassName' tests/php` |
| `react/**/*.tsx` | `tests/js/react/**/*.test.tsx` |
| `api/**` | `tests/api/**` — `the API test runner matching pattern` |

**Run the narrowest command** (always `--no-coverage` for JS per project rules):

```bash
# PHP — prefer --filter on method or class
phpunit --filter 'ClassName::methodName'
phpunit tests/php/path/to/SpecificTest.php --filter methodName

# JS / TS
the JS test runner for tests/js/react/Component.test.tsx

# API
the API test runner matching "pattern"
```

**Interpret results:**

| Result | Finding status |
|--------|----------------|
| Test **fails** on the claimed scenario | **Verified** — cite `TestClass::method` + failure message |
| Test **passes** and covers the scenario subagent cited | **Rejected** — cite passing test |
| No existing test | Trace code (`Read`/`Grep`/`explore`) or write **ephemeral** minimal repro in scratch (do not commit unless user approves fix + test) |
| Docs/config-only diff | Static verify only — no test required |

**After a verified bug fix:** re-run the same test (and `phpstan` / lint if PHP/JS changed) before commit.

### Eval subagents (parallel test verification)

When **≥2 behavioral findings** need test runs, launch eval subagents in **one message** instead of serial shell:

| `subagent_type` | Use for |
|-----------------|---------|
| `shell` | Run `the project's test runner test …` commands; return exit code + relevant output lines |
| `generalPurpose` | Trace + test when finding needs code search before test selection |

**Eval prompt shape:**

```text
Full Repository Path: <abs path>
Finding: <path:line> — <claim from reviewer>
Verify by: (1) locate sibling test if any (2) run narrowest the project's test runner test command (3) report verified | rejected | uncertain + evidence (test output or trace). Do not fix code.
```

Merge eval output into the grind scratch list before the user table.

**Reviewer output expectation:** subagents should include `verify: <test command>` on behavioral findings when they can infer a sibling test. Main agent still runs the command — do not trust `verify:` without executing.

## Post-commit review (§7f-pre)

**When:** **`/ticket-ship` §7f-pre** — tracks A+B+C after §7c (pre-push); track D after §7d + §7e push. Full pipeline: **`pr-parity-gate.md`** · **Fix discipline** in `/ticket-ship`.

**Diff:** committed branch vs `<default>` — subagents use `Diff: branch changes`.

**Launch:** follow **Parallel launch protocol** above — classify diff + tier, then all `Task` calls in **one message**.

**Multi-tool summary (required in chat):**

| Tool | Action |
|------|--------|
| **Cursor** | tiered parallel set per Diff-size tiers (+ `an extra reviewer` if ) |
| **Claude** | note parallel Claude Code review or `an extra reviewer` findings |
| **GitHub Copilot** | **Mandatory** Copilot PR review on draft (track D in `pr-parity-gate.md`) or logged skip |

**After triage:** see **`pr-parity-gate.md`** exit criteria before §7f ready.
