---
name: review-pr
description: >-
  Industry-standard code review for any GitHub PR. Reads the PR, runs parallel
  automated reviewers, self-verify grinds each finding (Read/Grep/explore —
  never dump raw subagent output), applies the checklist on verified items,
  consolidates by severity, drafts post-ready GitHub comment bodies in fenced
  markdown code blocks for copy-paste (§6b, §8; `nit:` prefix only in posted
  bodies),
  and, on approval, posts line-level or summary comments in concise
  collaborative tone (no filler, no em-dashes; see §8). Use for
  reviewing someone else's PR or your own by URL. Triggers: `/review-pr
  <PR-URL|#>`, "review this PR", "give me feedback on PR #12345".
---

# Review a PR

Reference: Google engineering practices — [code review developer guide](https://google.github.io/eng-practices/review/reviewer/). Same expectations, adapted for this repo and the Cursor / Claude subagents available here.

**Not for:**
- Reviewing your own uncommitted branch → `/review`.
- Triaging your own open PR's comments / CI / CI → `/pr-triage`.

## 1. Read the PR before the diff

Do this first. Skipping context is the number-one reason reviews miss the actual problem.

Fetch (parallel):
- `gh pr view <ref> --json number,title,body,author,headRefName,baseRefName,url,additions,deletions,changedFiles,mergeable,isDraft`
- `gh pr diff <ref>`
- `gh api repos/{owner}/{repo}/pulls/{num}/files --paginate --jq '.[] | {path: .filename, additions, deletions, status}'`
- `gh api repos/{owner}/{repo}/pulls/{num}/comments --paginate` (existing threads; needed later to reply-in-thread vs open a new comment)
- `gh api repos/{owner}/{repo}/pulls/{num}/reviews --paginate` (existing top-level reviews)

Read the description, the linked ticket, and any open threads. Answer three questions before touching the diff:

1. **What problem does this PR solve?** State it in one sentence.
2. **Does the diff match the stated intent?** If it does more (or less), that is itself a finding (scope creep or missing work).
3. **What does the author want feedback on?** If the description does not say and the PR is non-trivial, add that as a `question` finding for the summary.

**Halt:** PR closed / merged → confirm intent. Draft → confirm intent. No local checkout → `gh pr checkout <num>` into a scratch directory or ask the user for a path (subagents need one).

## 2. Read the diff

File-by-file, not a sample. For small PRs, deep everywhere. For large PRs, skim to build a map, then deep on hot spots (business logic, security surfaces, migrations, new public API).

Two questions per file:

- **What changed?** — the additions / deletions.
- **What did not change but maybe should have?** — callers, tests, docs, migrations, feature flags, changelogs, related types.

Note new public methods, new endpoints, new DB reads / writes, new external calls, new feature flags, new migrations, and removed / renamed symbols — these anchor most of the checklist below.

## 3. Automated reviewer sweep (parallel — mandatory)

Launch via **Task tool** in **one assistant message** — multiple `Task` calls, one per reviewer. **Never** launch `bugbot`, wait for completion, then launch the next reviewer. Same tier rules as `/ticket-ship` §7e-review (`review-gate.md` § Parallel launch protocol).

| Agent | `subagent_type` | Focus |
|-------|-----------------|-------|
| Bugbot | `bugbot` | correctness, regressions, edge cases across the full diff |
| Security | `security-review` | injection, authz, secrets, unsafe patterns |
| Quality | `cavecrew-reviewer` | conventions, maintainability, scope creep; one-line severity output |

**Tier selection (from `git diff --stat` vs base):**

| Tier | When | Launch together |
|------|------|-----------------|
| **Tiny** | ≤3 files and ≤120 changed lines | `bugbot` + `cavecrew-reviewer`; add `security-review` only if security surface |
| **Small** | ≤5 files or ≤200 changed lines | Tiny + `security-review` when production code outside `tests/**` |
| **Standard** | larger | all three reviewers |

Skip `security-review` when diff is tests / docs / config only. Skip all automated reviewers when diff is docs-only trivial — rely on checklist §4 only.

**Prompts:**

```text
# bugbot + security-review
Full Repository Path: <abs path to local checkout of target repo>
Diff: branch changes
```

```text
# cavecrew-reviewer
Full Repository Path: <abs path>
Review branch changes against <baseRefName>. Changed files only.
Output: path:line: severity: problem. fix.
```

## 3b. Self-verify grind (mandatory — before user sees anything)

Subagent output is **raw, unverified signal**. **Never** paste reviewer tables into chat or GitHub. Follow **`review-gate.md`** § Self-verify grind:

1. Merge §3 output (+ any §4 checklist notes) into an internal scratch list.
2. **Question each finding:** read cited `path:line` · hunt disconfirming evidence · `Grep`/`Read` · **run sibling tests** for behavior claims (`review-gate.md` § Test-backed verification) · `explore` / `cavecrew-investigator` / parallel **`shell`** eval subagents for cross-file or multi-finding batches.
3. **Verified only** → user-facing table with **evidence** (test pass/fail, trace, grep). **Rejected** → drop silently. **Uncertain** → label `question` with what you checked and ran (no prefix in posted body).
4. **Do not** ask the PR author or invoking user to confirm facts you can verify in the repo.
5. **Never** `git commit` or `git push` without **`commit-gate.md`** (3 subject options + **AskQuestion**). Propose fixes in chat; apply only after user approves.

Only proceed to §4–§6 with verified findings. Re-grind after any re-review round.

## 4. Apply the checklist

Google-style categories. Report a finding only when the diff (or its absence) triggers one. Do not invent findings to fill every category.

**Tiny/Small PRs (≤5 files or ≤200 changed lines):** after §3 + §3b, **skip the deep manual checklist** unless §3 flagged files or the PR touches security surface, migrations, or new public API. Checklist items you add must go through §3b grind before the user table.

### Core categories

**Design** — Is this change the right abstraction? Does it fit the existing patterns in this codebase (3-tier boundaries, DI wiring, route attributes, view-model pattern for classic entrypoints)? Are there existing helpers / services this reimplements? Is the interface reasonable for callers?

**Functionality** — Does the code do what the description claims? Look for:
- Off-by-one, null / empty inputs, oversized inputs.
- Race conditions and idempotency (retry safety on the endpoint).
- Transaction boundaries when the change touches DB + external systems (S3, queues, HTTP). Partial success leaves what state on rollback?
- Error handling: swallowed exceptions, catch-all `\Throwable` without logging, missing rollback.
- Timezones / DST when the code touches dates (Carbon / `DateTime`).
- Concurrency: shared caches, static state, singletons written from request handlers.

**Complexity** — Is any part more complex than it needs to be? Watch for premature abstraction (factory of factory), deeply nested conditionals, methods longer than a screen, copy-paste that should be extracted, dead code. If a junior engineer would need a walkthrough, it is too complex.

**Tests** — Do the tests cover the acceptance criteria and the realistic failure modes (empty, oversized, malformed, unauthorized, mid-batch failure)? Are assertions meaningful (not existence-only)? Are there duplicates or trivial cases to prune (see `pr-quality-gate.md` §1)? For PHP: are new public methods covered by unit tests in `tests/php/<module>/`? For React: is the new component behavior covered by a `.test.tsx` under `tests/js/react/`?

**Naming** — Do names describe intent, not implementation? Are booleans phrased as questions (`isX`, `hasY`, `shouldZ`)? Are new constants named after their meaning, not their value?

**Comments** — Production: explain **why** and non-obvious constraints only; comments are rare and short (prefer one line, max two short lines). Reject conversational/Q&A/narrative comments that read like chat answers. **Tests:** no **new** comments; flag new ones in diff (`code-comment-rules.md`). Do not require deleting legacy comments in untouched tests. **`TODO` comments** may include ticket ID; **never** ticket IDs in other comments.

**Style** — PSR-2 / ESLint conventions. Flag **new** test-file comments, ticket IDs in non-TODO comments, and long/chatty comments in core code (`code-comment-rules.md`). Flag anything confirmed against the org's live active CI rule set (`review-gate.md`) — not a memorized list of nits.

**Documentation** — Was any user-visible or developer-visible surface changed without doc updates? New endpoints → OpenAPI / route table. New feature flag → team runbook / experiment tracker. New CLI or config → README. Migration → data-migration notes.

**Context** — Does this reuse existing patterns in the codebase? Grep for prior art before suggesting a new abstraction. Prior art beats novel design for a change of this size.

### Non-functional axes

**Security** — Ownership checks on every mutation that takes an id from the client. SQL only via prepared statements / query builders (no string concat). XSS in Smarty templates / React `dangerouslySetInnerHTML`. Secrets in code / config. Unsafe deserialization. File upload paths / S3 keys derived from client input. Auth middleware on new endpoints. Rate limits on unbounded loops driven by client input.

**Performance** — N+1 queries in loops (batch or preload). Unbounded batch sizes (cap on request body arrays). Cache invalidation scope (targeted vs global). Synchronous work that should be queued (image processing, external calls, fan-out sends). Missing indexes on new WHERE / JOIN columns. Cost per request scales with what?

**Observability** — New endpoints traced (`#[\DDTrace\Trace(...)]`). Errors logged with enough context to debug (ids, business id, not raw exceptions). Structured error codes in responses (not free-text). New metrics or dashboards when the endpoint is a new critical path.

**Backward compatibility & migration** — DB migrations reversible (`up` + `down`). API contract change flagged and either backward-compatible or gated behind a version / feature flag. `userId`-bearing tables added to `PurgeTables::User`. Removed public methods deprecated first. Feature flags default to off with a documented rollout plan.

**Accessibility** (UI diffs only) — Follow **`~/.cursor/commands/_shared/a11y-gate.md`**: semantic elements over `<div onClick>`; accessible names on every control; keyboard reachability and focus order; modal focus trap + Escape; `aria-live` for async state; color not the only error/selected cue; the design system tokens for contrast.

**i18n** (user-visible copy in diff) — Follow **`~/.cursor/commands/_shared/i18n-gate.md`**: every new string in `t()` / `{t}` / `<T>` / `<Plural>` with correct `project`; **`notes`** when English is ambiguous; no bare English; React children must be string literals for extract.

## 5. Prioritize with severity labels

Every finding gets one of:

| Label | Meaning | Blocks merge? |
|-------|---------|---------------|
| `must` | correctness bug, security, design flaw | yes |
| `should` | strong preference; ignoring it is a real cost | discuss |
| `nit` | minor style / naming / phrasing | no |
| `question` | unclear intent; need the author's answer to decide | no |
| `fyi` | context the author should know; no action required | no |

Severity labels are **internal only** (findings table, draft labels, summary section headers, sort order). Do **not** prefix posted comment bodies with `must:`, `should:`, `question:`, `fyi:`, or any other severity label. **Exception:** prefix `nit` findings with `nit:` in the posted body so minor style notes stay easy to filter.

## 6. Consolidate

Merge **verified** findings from §3b (and any verified checklist items) before any GitHub write:

- **Verified only** — no raw subagent rows, no unconfirmed checklist guesses.
- **Dedupe** — same path:line + same problem → keep the highest severity.
- **Sort** — severity (`must` > `should` > `nit` > `question` > `fyi`) then category then path.
- **Scope** — drop findings on lines the PR did not touch unless severity is `must` and verified.
- **Prune** — skip pure style nits the pre-commit hook would catch. Skip findings already covered by an existing open thread on the PR (compare against the `pulls/{num}/comments` fetch from §1).

Present the consolidated finding list internally, then draft comments in §6b. The **user-facing findings table** (shown once, before §7) columns: `Severity · Category · path:line · Problem · Evidence (test/trace) · Suggested fix`. Do **not** put draft bodies in table cells.

## 6b. Draft PR comments (mandatory before §7)

Turn every verified finding into the **exact GitHub comment body** you will post. Do not defer wording to §7. The user approves these drafts, not raw finding rows.

For each finding:

1. Put the severity in the **draft label** only (`path:line — must`, not in the body). For `nit` only, start the posted body with `nit:`.
2. Apply **§8 PR comment tone** (collaborative, not imperative).
3. Include the **why** for `must` and `should` (failure mode or cost of leaving as-is).
4. End with a **question or invitation**, not a command (`Could we…`, `Would … work here?`, `Does that match your intent?`).
5. Attach a `` ```suggestion `` block when the fix is a one-liner the author can apply in one click.

**Presentation (mandatory — copy-paste):** After the findings table, add **`### Comment drafts (copy-paste)`**. For **each** finding, show a one-line label (`path:line` or `summary` + severity), then the **full draft body** in its own fenced **`markdown`** code block. The block content must match what `gh api -f body=…` will receive (no wrapper prose inside the fence).

Example shape (each finding):

- Label: `**libs/Foo/Bar.php:123 — must**`
- Then a fenced `markdown` block whose inner text is the exact GitHub body (plain prose; no severity prefix except `nit:`).

When the draft includes a `` ```suggestion `` block, wrap the **entire** draft in a **four-backtick** fence (language `markdown`) so inner triple backticks do not break the fence.

**Never** show draft bodies as bare chat prose, inline backticks only, or table cells. Markdown in chat gets reformatted and loses `` ```suggestion `` blocks on copy.

If a finding has no line anchor, label the block `summary — should` (or matching severity) and use the same fenced `markdown` shape.

**Self-check each draft** (rewrite if any trip):

| Check | Fail example | Pass example |
|-------|--------------|--------------|
| Sounds like an order | `Null deref when input empty. Fix the guard.` | `When input is empty this looks like it could null-deref. Could we guard before the call?` |
| Bare assertion | `Wrong pattern. Use the service.` | `I noticed this reimplements logic that `FooService` already covers. Would calling that fit here?` |
| Chat hedging filler | `maybe we could potentially consider…` | (drop filler; ask directly) |
| Missing question shape | `Unclear intent here.` | `Was the empty-array case intentional, or should we return the same default as `Bar::baz()`?` |
| Severity prefix in body | `must: When input is empty…` | `When input is empty…` (label carries severity; body has no prefix except `nit:`) |
| Em dash or banned words | any `—`, `just`, `simply`, … | rewrite per `writing-style.md` |

Show the findings table **and** **`### Comment drafts (copy-paste)`** (all fenced blocks) in chat before the §7 AskQuestion. Do not show a findings-only table without fenced drafts.

## 7. Post to GitHub (opt-in)

**AskQuestion:** `Post to PR?` → **Yes (all)** | **Yes (pick)** | **Summary review only** | **No**.

- **No** → stop. Print the §6 table plus **`### Comment drafts (copy-paste)`** (fenced `markdown` blocks) so the user has a record.
- **Yes (pick)** → AskQuestion multi-select over finding labels (`path:line` + severity); post only the matching fenced draft bodies.
- **Yes (all)** → post every fenced draft body as a line comment (or reply into an existing thread when the location matches).
- **Summary review only** → concatenate selected draft bodies into one top-level review, grouped by severity (do not rephrase at post time). Show the assembled summary in one fenced **`markdown`** code block for copy-paste **before** posting.

### Line-level comments

For each selected finding, first check whether it lands inside an existing open thread:

```bash
gh api repos/{owner}/{repo}/pulls/{num}/comments --paginate \
  --jq '.[] | select(.path == "<file>" and .line == <line> and .in_reply_to_id == null) | .id'
```

- **Hit** → reply to that thread (`gh api -X POST repos/{owner}/{repo}/pulls/comments/<id>/replies -f body='<comment>'`) instead of opening a parallel one.
- **Miss** → new line comment:

```bash
gh api -X POST repos/{owner}/{repo}/pulls/{num}/comments \
  -f body='<comment>' \
  -f commit_id='<latest head SHA>' \
  -f path='<file>' \
  -F line=<line> \
  -f side='RIGHT'
```

`<comment>` keeps its backticks **unescaped** — the single-quoted `-f` value passes them through literally; do not insert `\` before a backtick (§8 Mechanics). If the draft contains a `` ```suggestion `` block or other nested fences, write it to a file and use `-F body=@/tmp/comment.md` instead of inlining it.

### Summary top-level review

Batch findings into one review comment, grouped by severity:

```bash
gh api -X POST repos/{owner}/{repo}/pulls/{num}/reviews \
  -f event='COMMENT' \
  -F body=@/tmp/review-summary.md
```

Structure the summary from the draft bodies (one bullet per finding, prefixed with `` `path:line` `` when anchored). Show the full summary to the user in a fenced **`markdown`** code block before `gh api` writes it.

```markdown
### must
- `libs/Foo/Bar.php:123` — When input is empty this looks like it could null-deref. Could we guard before the call?
- ...

### should
- ...

### nit / question / fyi
- `libs/Foo/Baz.php:45` — nit: Would `isEnabled` read clearer than `flag` for this boolean?
- ...
```

**Never** post `REQUEST_CHANGES` or `APPROVE` unless the user explicitly says so.

## 8. PR comment tone (hard — enforce in §6b before every `gh api` write)

Follow **`~/.cursor/commands/_shared/writing-style.md`** (concise, plain words, no em dashes, no filler from the ban list). **PR comments add a collaborative voice on top:** you are raising a concern for discussion, not issuing instructions to the author.

### Voice

- **Concise** — one sentence per finding when possible, two max.
- **Collaborative** — observe, explain impact, then **ask** or **invite**. Prefer questions over commands.
- **No praise** — no `nice work`, `great catch`, `LGTM`, `looks good`. Findings only.
- **Direct when certain, curious when not** — state what you verified for `must`/`should` findings, then ask whether a change fits. If genuinely uncertain, label the finding `question` and ask what you need to decide (no `question:` prefix in the body).
- **Polite, not soft** — skip banned filler (`maybe`, `I think`, `just`, …) but do not strip courtesy. `Could we`, `Would it make sense to`, `Does this match your intent`, and `I may be missing context, but…` are fine.

### Phrasing by severity

| Label (internal) | Shape | Example body (posted) |
|-------|-------|---------|
| `must` | impact + ask for fix | `With an empty batch this looks like it could double-charge on retry. Could we make the handler idempotent before merge?` |
| `should` | observation + alternative as question | `This loop issues one query per row. Would batching through `Loader::preload()` work here?` |
| `nit` | small note + optional tweak as question | `nit: Would `isEnabled` read clearer than `flag` for this boolean?` |
| `question` | explicit question about intent | `Should unauthorized callers get 403 or 404 on this route?` |
| `fyi` | context only, no action implied | `The sibling endpoint still uses the old validator; no change needed unless you want parity.` |

### Bans (PR comments only)

- **Imperative-only closers** — no trailing `Fix.`, `Change this.`, `Use X.`, `Remove Y.`, `Add a test.` as the whole message.
- **Lecture tone** — no `You should always…`, `Never do…`, `This is wrong.` without the why and a question.
- **Reviewer-as-boss** — no `Please address`, `Required before merge`, `Blocking` unless the user explicitly asked for that framing.

### Mechanics

- **Code refs** — backtick file paths, symbols, and short SHAs: `libs/Foo/Bar.php:123`, `Bar::method()`, `abc1234`.
- **Suggestions** — use GitHub `` ```suggestion `` blocks when the fix is a one-liner; keep the prose above the block in question form (`Would this guard work?`).
- **Explain why** — every `must` and `should` names the failure mode or cost, not preference alone.
- **Never backslash-escape a backtick** (`` \` ``) in a comment body — GitHub renders the backslash literally and the code span breaks. Write plain `` ` `` around code refs. If the body is going through shell quoting or JSON, quote/escape at that layer (single-quoted `-f body='...'`, or `-F body=@/tmp/file.md` reading a raw file) — the backtick character itself stays unescaped either way.

Run each draft through §6b self-check and this section. Rewrite if any rule trips.

## 9. Wrap

Print in chat:
- PR URL and title.
- Findings posted: count by severity + list of returned comment IDs (`gh` prints them; capture from `--jq '.id'`).
- Findings skipped: count + reason (user deselected, pre-commit-hook nit, duplicate of open thread, out-of-scope).
- If the user is the PR author: hint to `/pr-triage` for the merge-ready loop.

## Constraints

- Read-only until §7.
- Do **not** run tests, phpstan, or webpack against the target PR (author's job via `/ticket-ship`).
- Do **not** commit, push, rebase, or modify the PR branch **without `commit-gate.md`** (message + AskQuestion before commit; separate push gate).
- Do **not** open new PRs from findings.
- Never post an approving or requesting-changes review unless the user explicitly says so.
- Respect the PR author's open threads: reply in-thread rather than starting parallel threads on the same line.
- Do not fabricate line numbers or symbols; if the diff does not include a location, downgrade to a summary-review bullet or drop the finding.
- **Never** present raw subagent output or unverified findings to the user or GitHub — grind first (`§3b`, `review-gate.md`).
