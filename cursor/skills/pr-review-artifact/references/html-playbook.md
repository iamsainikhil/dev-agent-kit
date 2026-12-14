# HTML playbook (PR review artifacts)

Aligns with [Using Claude Code: The unreasonable effectiveness of HTML](https://claude.dev/blog/using-claude-code-the-unreasonable-effectiveness-of-html/) (Thariq Shihipar, Claude team). This skill applies that playbook to **PR decision walkthroughs**, not generic specs.

## Why HTML here (not a long Markdown comment)

| Markdown pain | HTML payoff |
|---------------|-------------|
| Hard to read past ~100 lines | Tabs, TOC, collapsible sections, visual hierarchy |
| Weak diffs and severity scanning | Rendered hunks + color-coded margin notes |
| Low share/read rate on PRs | One file: open in browser, gist, or attach |
| No interaction | Filters, "copy questions for author", optional focus toggles |

**Default deliverable:** one self-contained `.html` file (inline CSS + JS). No CDN, no `fetch`, no external fonts.

## Page architecture (required sections)

Build in this order so reviewers land on signal first:

1. **Hero + TL;DR** (3–5 bullets): intent, ship recommendation if any (`approve` / `approve with checks` / `needs discussion`), severity counts.
2. **Summary table:** columns `Severity` · `Area` · `Decision in one line` · jump link.
3. **Tab bar** (CSS + radio buttons or JS): at minimum **Overview** · **Decisions** · **Diffs** · **Open questions**.
4. **Overview tab:** problem statement, scope vs intent, file map table (`Path` · `Δ lines` · `Subsystem` · `Review depth`: deep/skim), optional **SVG** data-flow or module diagram when ≥3 subsystems touched.
5. **Decisions tab:** one card per human decision area (see [html-shell.md](html-shell.md)).
6. **Diffs tab:** for each hot file (not every file): unified diff excerpt in `<pre class="diff">` with **margin annotations** (see below). Link full file on GitHub for the rest.
7. **Open questions tab:** numbered list for author; each item has **Copy** button (single question text).

**Responsive:** sidebar collapses to top stack under `max-width: 900px`; tabs scroll horizontally on narrow viewports.

## Diff + margin annotations (code review pattern)

From the blog's PR review example: render the diff and attach findings to lines.

**Structure:**

```html
<div class="diff-block" data-file="lib/session.ts">
  <header class="diff-header">
    <a href="GITHUB_BLOB_URL">lib/session.ts</a>
    <span class="badge high">high</span>
  </header>
  <div class="diff-layout">
    <aside class="margin-notes">
      <div class="note blocking" data-line="42">Dual-write window: confirm rollback path.</div>
    </aside>
    <pre class="diff" aria-label="Diff excerpt"><code>...
<span class="line" data-line="42">+  await flushBoth(stores);</span>
...</code></pre>
  </div>
</div>
```

**Tag vocabulary** (map to decision severity):

| Tag | Use for |
|-----|---------|
| `blocking` | Must resolve before merge (`critical`) |
| `major` | Needs explicit human sign-off (`high`) |
| `question` | Unclear intent (`medium`) |
| `nit` | Style only if it hides risk (`low`) |
| `nice` | FYI improvement, not a decision |

Color-code tags in CSS. Keep excerpts **short** (≤40 lines per hunk); link out for full context.

## Information density (use when it helps)

Prefer structured HTML over ASCII art in chat:

- **Tables:** file map, flag changes, API surface delta, test coverage gaps.
- **SVG:** request paths, state machines, deploy order (simple boxes + arrows; no external images).
- **`<details>`:** long rationale; default **closed** except TL;DR and top `blocking` items.
- **Callout boxes:** latency targets, SLO impact, migration irreversibility.

Do not add charts with fake data. If metrics are unknown, say so in a callout.

## Two-way interaction (inline JS)

Include at least:

1. **Severity filter** (all / critical / high / …) on decision cards.
2. **Copy markdown summary** button: PR link + TL;DR + top decisions (for Slack or PR comment draft).
3. **Copy open questions** button: numbered list for the author.

Optional when user asks or author mode:

- **Copy as prompt:** bundles selected open questions into a paste-ready prompt for Claude/Cursor ("Address these review questions on PR #N: …").
- Checkboxes on reviewer actions (local only; no persistence required).

## Visual design constraints

- Flat, minimal UI: no gradients, no box-shadows, no emoji (match team + blog slop avoidance).
- CSS variables for theme; default dark, optional light via `prefers-color-scheme` or a toggle.
- Typography: system-ui stack; monospace for diffs (`ui-monospace`, `SFMono-Regular`, …).
- Print: hide tabs chrome; show all tab panels stacked (use `@media print { .panel { display: block !important; } }`) or duplicate key content outside tabs for print.

## Sharing checklist

After writing the file, tell the user:

1. Open locally: `open ~/pr-review-artifacts/...html` (macOS) or path in browser.
2. Upload: private gist, commit in repo, or attach to review request email.
3. PR comment: markdown summary + link (GitHub does not render arbitrary HTML in comments).

## Example agent prompt (blog-style, merged with Slack lens)

Use when the user gives no extra instructions:

```text
Help me review this PR by creating a single self-contained HTML file.

Focus on areas that require human decision making for risk mitigation. For each area: what changed, what decision or risk needs evaluation, options, and expected outcome.

Structure the page with TL;DR, tabbed Overview / Decisions / Diffs / Open questions, a summary table, and severity-filtered decision cards. On the Diffs tab, render key hunks with color-coded margin annotations (blocking, major, question, nit, nice). Add copy buttons for a markdown summary and for open questions.

Optimize for a reviewer reading it once in a browser without opening GitHub for every file.
```

User can append: _"I'm not familiar with X; focus the diff tab there."_
