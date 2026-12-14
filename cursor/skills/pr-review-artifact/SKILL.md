---
name: pr-review-artifact
description: >-
  Build a self-contained, explorable HTML review artifact for a GitHub PR:
  TL;DR, tabbed walkthrough, diff margin annotations, decision points, risks,
  and expected outcomes for human reviewers. Use when reviewing a large or
  high-risk PR, explaining a PR to reviewers, or when the user asks for a PR
  HTML artifact, decision map, or review page to share. Triggers:
  `/pr-review-artifact <PR-URL|#>`, "HTML artifact for this PR", "decision
  points for PR #123", "review artifact for my PR".
user_invocable: true
disable-model-invocation: true
---

# PR review HTML artifact

Purpose: help humans review **large or higher-risk** PRs without jumping between GitHub and chat. Combines [jturner's Slack prompt](the HTML review playbook) with the HTML patterns from [The unreasonable effectiveness of HTML](https://claude.dev/blog/using-claude-code-the-unreasonable-effectiveness-of-html/) (tabs, diff annotations, density, shareability).

**Why HTML (not a long Markdown PR comment):** reviewers skim past wall-of-text comments; a single browser page can carry TL;DR, tables, tabbed sections, rendered diff excerpts with severity-colored margin notes, optional SVG flow, and copy buttons for Slack or follow-up prompts.

**Core analysis lens (Slack prompt, verbatim):**

> Review the changes in this PR and point out the areas that require human decision making for risk mitigation. For each change, describe what decision needs to be made or risk needs to be evaluated, and what the expected outcome is. Create an explorable HTML artifact of these areas.

**Blog-style default (when user adds no extra instructions):** also follow the merged prompt in [references/html-playbook.md](references/html-playbook.md#example-agent-prompt-blog-style-merged-with-slack-lens).

**Not for:**

- Line-by-line GitHub review comments → `/review-pr`.
- Pre-commit review on an uncommitted branch → `/review`.
- CI / comment triage on your open PR → `/pr-triage`.

**Complements `/review-pr`:** this skill optimizes **human decision clarity and shareable walkthrough**; run `/review-pr` afterward if you need posted line comments and automated sweeps.

---

## 1. Resolve target

Accept: PR URL, `#123`, or `owner/repo#123`. If the user is on a branch with an open PR and gives no ref, use `gh pr view --json number,url`.

Fetch in parallel:

- `gh pr view <ref> --json number,title,body,author,headRefName,baseRefName,url,additions,deletions,changedFiles,isDraft`
- `gh pr diff <ref>`
- `gh api repos/{owner}/{repo}/pulls/{num}/files --paginate --jq '.[] | {path: .filename, additions, deletions, status, patch: .patch}'` (truncate very large patches in memory; read hot files locally if needed)

**Optional context:** when a local checkout exists, read hot paths with **Read/Grep** and skim `git log -L` on touched functions. Fold that into Overview.

**User focus:** if they name a subsystem ("backpressure", "migrations"), weight **Diffs** tab and decision cards there first (blog code-review pattern).

**Mode:**

| Who | When |
|-----|------|
| **Reviewer** | Someone else's PR; artifact explains what to decide before approving. |
| **Author** | User's own PR; artifact is a **reviewer briefing** to link on the PR. |

State mode in the artifact header.

**Halt:** merged/closed PR → confirm intent. No local repo → `gh pr checkout <num>` in a scratch dir or diff-only analysis (note reduced confidence in Overview).

---

## 2. Read PR context before categorizing

Same discipline as `/review-pr` §1:

1. What problem does this PR solve? (one sentence → TL;DR)
2. Does the diff match intent? (scope creep / gaps → decision item)
3. What does the author want feedback on?

Read linked Jira/ticket if present in body.

---

## 3. Identify human decision areas (not a full code review)

Scan the full diff. Group changes into **decision areas**: clusters that share one risk theme or one approval question.

**Include an area when any of these apply:**

- Behavior change visible to users or external APIs
- Data migration, backfill, or irreversible schema change
- Authz/authn, PII, payments, or secrets
- Feature flags, rollouts, kill switches, or default-on behavior
- Performance, capacity, or cost (N+1, new indexes, hot paths)
- Operational runbooks (deploy order, dual-write, cache invalidation)
- Contract changes (API, events, shared libraries) without obvious consumer updates
- Test gaps on critical paths
- Intentional tradeoffs (speed vs correctness, consistency vs availability)

**Skip** pure formatting, rename-only, or generated churn unless it hides a behavioral change.

Per area, capture:

| Field | Content |
|-------|---------|
| **Title** | Short label |
| **Files** | Paths (and line ranges when known) |
| **What changed** | Factual summary (no opinion yet) |
| **Decision or risk** | What a human must judge |
| **Options** | 2–4 realistic choices when applicable |
| **Expected outcome** | What "good" looks like if we ship as-is |
| **Severity** | `critical` \| `high` \| `medium` \| `low` |
| **Reviewer actions** | Checklist (approve path, ask author, run manual test, etc.) |
| **Diff notes** | For hot hunks: `blocking` / `major` / `question` / `nit` / `nice` tags on specific lines |

Target **5–15 areas** for large PRs; **3–8** for medium. If >15, merge related items or add "Mechanical changes" on Overview with no decision required.

Optional: one **Task** with `subagent_type: security-review` and `Diff: branch changes` when production code touches security surfaces. Fold verified items into decision areas and diff annotations; do not paste raw subagent dumps.

---

## 4. Build the HTML artifact

**Deliverable:** one **self-contained** `.html` file (inline CSS + inline JS). No CDN, no `fetch`, no external fonts.

**Implementation:** [references/html-playbook.md](references/html-playbook.md) (page architecture, diff annotations, interactions) + [references/html-shell.md](references/html-shell.md) (skeleton).

**Required page features:**

| Feature | Purpose |
|---------|---------|
| **TL;DR** + reviewer stance | One-screen verdict framing (blog "read it once") |
| **Summary table** | Severity · area · one-line decision · jump link |
| **Tabs:** Overview · Decisions · Diffs · Open questions | Navigation without scroll fatigue |
| **File map table** on Overview | Path · Δ · subsystem · deep/skim |
| **Decision cards** | Filter by severity; collapsible detail |
| **Diffs tab** | Key hunks + margin annotations (not every file) |
| **Open questions** | Copy-one and copy-all for author follow-up |
| **Copy markdown summary** | Paste into Slack or PR comment draft |
| **Optional SVG** | Data flow when multiple subsystems interact |
| **Responsive + print** | Mobile stack; print expands details |

**Write location (pick one; ask if unclear):**

1. **Personal artifacts:** `~/pr-review-artifacts/<repo>-pr-<num>-review.html` (create dir if needed). Do not commit unless the user asks.
2. **Target repo (author mode):** `docs/review/pr-<num>-review.html` or `.github/review/pr-<num>.html` only when the user wants it in the PR.

**Quality bar:**

- Plain language; complete sentences; no em dashes (team writing style).
- Distinguish **fact** vs **open question**; label **Assumption** when guessing.
- Visual hierarchy: not everything is `critical`; use callouts sparingly.
- Flat minimal CSS (no gradients, box-shadows, emoji).

**Cursor:** write the `.html` file on disk. Do **not** use Canvas for this skill (portable HTML for sharing).

**Claude Code:** prefer the same file path; if the environment blocks writes, emit one fenced `html` block and instruct save + open in browser.

After writing, give the user:

1. **Absolute path** and how to open locally.
2. **One paragraph** executive summary in chat (severity counts + top 3 decisions).
3. **Sharing hint:** gist, attach, or commit (see §5).

---

## 5. Post on the PR (optional)

GitHub comments do not render arbitrary HTML. Default flow:

1. Show executive summary + path to `.html`.
2. **AskQuestion:** Post PR comment? → **Yes** | **Edit summary** | **Skip**.

If **Yes**, prefer text from the artifact's **Copy markdown summary** (or equivalent). Post via `gh pr comment <num> --body-file`:

```markdown
## Review walkthrough (decision points)

<2–4 sentences + severity counts>

**Interactive artifact:** <link>

### Top decisions
1. ...
2. ...
3. ...

### How to use
Open the HTML in a browser. Start at TL;DR; use tabs (Overview / Decisions / Diffs / Open questions). Diffs show annotated hunks for hot paths.

<sub>Generated with `/pr-review-artifact`</sub>
```

**Link options (AskQuestion if multiple apply):**

| Method | When |
|--------|------|
| `gh gist create -p file.html` | Quick share; confirm org policy on gists |
| Commit HTML in repo | Author adds file in a follow-up commit |
| Attach in chat / Drive | Internal review only |
| Paste summary only | Link omitted; artifact stays local |

Never push or commit without explicit user approval (commit-gate).

---

## 6. Large PR tactics

When `changedFiles` > 30 or lines > ~2000:

1. Build a **file map** on Overview (table, not prose list).
2. Deep-read hot spots; skim generated/vendor paths; state **coverage** explicitly.
3. **Diffs tab:** only hot files; link GitHub for the rest.
4. Suggest splitting if independent decision themes → `/split-to-prs`.

---

## 7. Self-check before handing off

- [ ] TL;DR matches body; reviewer stance is honest ("needs discussion" when true)
- [ ] Summary table rows match decision cards
- [ ] Every `critical` / `high` item has decision + expected outcome
- [ ] At least one annotated diff hunk per `critical`/`high` area (or explicit "no code hunk" reason)
- [ ] Copy buttons work offline (clipboard from DOM text)
- [ ] GitHub links use PR **head** branch
- [ ] Single file opens in browser with no network
- [ ] Chat executive summary matches the artifact
