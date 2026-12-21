# Shared workflow gates

Single source of truth for reusable rules referenced by skills and commands. Installed to `~/.agents/dev-agent-kit/shared/` by `./scripts/install.sh`.

| File | Purpose |
| :--- | :--- |
| [harness-adapter.md](harness-adapter.md) | Tool and path mapping across Claude Code, OpenCode, and other Agent Skills runtimes. |
| [commit-gate.md](commit-gate.md) | Mandatory confirmation and 3 subject options before any `git commit` or `git push`. |
| [writing-style.md](writing-style.md) | Default technical voice: concise, complete sentences, no em dashes, no filler. |
| [pr-title-convention.md](pr-title-convention.md) | `type: subject` (optional `(ID)` only when an issue id already exists). |
| [pr-quality-gate.md](pr-quality-gate.md) | 15-file PR limit, meaningful test bar, code comment rules, and Demo `--attach` preservation. |
| [pr-parity-gate.md](pr-parity-gate.md) | Final-diff pre-PR review pipeline (CI, parallel subagents, parity checklist, optional draft PR review). |
| [review-gate.md](review-gate.md) | Parallel review protocol, diff-size tiers, self-verify grind, and test-backed verification. |
| [workflow-speed.md](workflow-speed.md) | Confirmation cadence, parallel execution, and non-redundant gate rules. |
| [build-gate.md](build-gate.md) | Run the repository's documented production build commands before opening a PR. |
| [core-rethink-gate.md](core-rethink-gate.md) | Stop symptom-by-symptom patch loops and rethink the branch design holistically. |
| [code-comment-rules.md](code-comment-rules.md) | Rare, terse invariant comments in core code; no new comments in test files. |
| [a11y-gate.md](a11y-gate.md) | Semantic HTML, keyboard access, focus management, and live regions for UI changes. |
| [i18n-gate.md](i18n-gate.md) | Match the repository's existing translation wrappers when changing user-visible copy. |
| [gh-stack.md](gh-stack.md) | Opt-in GitHub stacked PR workflow (`github/gh-stack`) for chained slices. |
