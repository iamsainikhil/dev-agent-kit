# PR review HTML artifact

Read and follow: `~/.cursor/skills/pr-review-artifact/SKILL.md`

**Triggers:** `/pr-review-artifact <PR-URL|#>`, "HTML review artifact for this PR", "decision points walkthrough for PR #123", "briefing HTML for my PR"

Build a **single self-contained HTML file** (not Markdown) for human reviewers: **TL;DR**, summary table, tabbed **Overview / Decisions / Diffs / Open questions**, severity-filtered decision cards, **diff hunks with margin annotations** (`blocking`, `major`, `question`, …), optional SVG flow, and **copy** buttons (markdown summary, open questions). Follow [HTML playbook](https://claude.dev/blog/using-claude-code-the-unreasonable-effectiveness-of-html/) patterns via the skill's `references/html-playbook.md`.

**Slack lens:** decision points, risks, expected outcomes ([origin thread](the HTML review playbook)).

**Not for:** GitHub line comments → `/review-pr`; uncommitted branch → `/review`; CI/comment loop → `/pr-triage`.

**After build:** give file path + short chat summary; optionally post markdown + artifact link on the PR after **AskQuestion**.
