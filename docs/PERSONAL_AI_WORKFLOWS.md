# Personal AI workflows

Six ways a session goes in Claude Code or OpenCode. Personal SDLC and the no-tracker git loop are first-class defaults; an external tracker is strictly optional.

## 1. Personal SDLC (spec -> plan -> build -> ship)

Best for any personal feature larger than a quick fix (new capability, refactor, weekend SaaS build, OSS feature). Everything lives in-repo under `docs/sdlc/`.

1. Once per repo: `/sdlc-init` to detect your test, lint, typecheck, and build commands into `.sdlc/config.json`.
2. `/sdlc-spec <feature-id> <idea or #issue>`: focused discovery interview grounded in your repo -> `docs/sdlc/<feature-id>/spec.md`.
3. Optional: `/sdlc-review <feature-id> spec` to catch untestable criteria or missing edge cases.
4. `/sdlc-plan <feature-id>`: codebase-researched slice plan with exact files and verify commands -> `docs/sdlc/<feature-id>/plan.md`.
5. `/sdlc-build <feature-id>`: executes one slice at a time, runs tests, launches a fresh read-only verifier subagent, and stops at `commit-gate.md`.
6. Record meaningful trade-offs along the way with `/sdlc-decision`. Check progress across features anytime with `/sdlc-status`.
7. `/sdlc-ship <feature-id>`: audits acceptance criteria, runs the review and build gates, marks docs shipped, and optionally opens a PR (or splits if >15 files).

Full guide: [sdlc-guide.md](sdlc-guide.md).

## 2. Quick change, no tracker and no spec

You already have a branch and a small diff.

1. Name the branch `you/short-desc`. No issue id required.
2. `/review` if you want multi-angle verified findings before committing.
3. `/commit`: review the diff, pick from 3 subjects (`type: subject`), confirm.
4. `/pull-request`: conventional title, Summary, Testing, optional Demo (`--attach`).
5. If the diff passed 15 files, `/split-to-prs`, then `/pr-triage` on open PRs.

## 3. Already-built large branch

You built and validated a feature on one integration branch and it crossed 15 files.

Run `/split-to-prs`. Chained slices default to sequential-draft PRs (first PR ready, the rest draft, each <=15 files, each independently built and tested). `gh stack` is opt-in only. Every split finishes with §4f file-parity verification so no file is dropped silently.

## 4. Reviewing someone else's pull request

- `/review-pr <URL or #>`: runs parallel read-only reviewers, grinds every finding against actual code, and outputs copy-paste fenced Markdown comment drafts (nothing is posted without your approval).
- `/pr-review-artifact <URL or #>`: generates one self-contained HTML page mapping human decision points, risks, and annotated diff hunks.

## 5. Deep architecture before code

`/technical-exploration`, then `/adr`, then `/linkify-code-refs` if the doc cites bare `file.ext:line` references.

## 6. Optional external issue tracker (GitHub Issues or Jira)

When an issue already exists:

1. `/ticket-plan #42` (or `PROJ-123` with `acli`): reads the issue, clarifies ambiguity, verifies branch, outputs a file-grounded plan, and stops before approval.
2. `/ticket-build`: checks branch guard, builds core behavior first, waits for validation (switching to `core-rethink-gate.md` if bugs recur), then adds focused tests.
3. `/ticket-ship`: premise check, 15-file check, grouped commits, parallel review gate, merge default, push confirmation, PR.

## Where the shared rules live

| Rule | Canonical file |
| :--- | :--- |
| Tool & path mapping (Claude Code, OpenCode, Codex) | [`shared/harness-adapter.md`](../shared/harness-adapter.md) |
| No commit or push without confirmation | [`shared/commit-gate.md`](../shared/commit-gate.md) |
| Title `type: subject` (id optional) | [`shared/pr-title-convention.md`](../shared/pr-title-convention.md) |
| Max 15 files per PR, test bar, Demo `--attach` | [`shared/pr-quality-gate.md`](../shared/pr-quality-gate.md) |
| Parallel reviewers & self-verify grind | [`shared/review-gate.md`](../shared/review-gate.md) |
