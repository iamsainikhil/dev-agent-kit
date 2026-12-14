# Split to PRs

Read and follow: `~/.cursor/skills/split-to-prs/SKILL.md` (canonical — merge strategy · slice plan · §3.5 push (optional) · execution).

**Speed:** `~/.cursor/commands/_shared/workflow-speed.md` — inherit §7f-pre from ship · batch AskQuestions · parallel independent slices.

**Triggers:** `/split-to-prs`, "split this branch into PRs", "break up this large PR", after `/ticket-ship` when >15 files

**Standalone:** complete validated integration branch — including checkout of an open monolithic PR. No push to `origin` required unless the user wants a remote demo/compare reference (§3.5).

**Ordered-chain PRs:** default is **sequential-draft PRs** (first PR ready, rest draft, plain `gh pr create`, no extra tooling) — **`gh-stack.md`** only if the user explicitly opts into GitHub stacks (§2). Titles: **`pr-title-convention.md`** · **§3.0 dependency map before slice approval**.

**Quality gates:** **`pr-quality-gate.md`** · **`build-gate.md`** (the repository) · **dependency-ordered slices + per-slice build + test gate** (§3 · §4b, each slice independently testable) · per-slice demo when FE-touching (§4c/§4d) · ≤15 files per PR · **§4f split verification gate required before done** — no exceptions, this is what stops files from silently dropping.

**Not for:** mid-implementation splits · open PR triage (`/review-pr`, `/pr-triage`) · ≤15 files (`/pull-request` or ship §7f)
