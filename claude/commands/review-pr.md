# Review a PR

Read and follow: `~/.cursor/skills/review-pr/SKILL.md`

**Triggers:** `/review-pr <PR-URL|#>`, "review this PR", "give me feedback on PR #12345"

Industry-standard code review, adapted for this repo. Follows the Google engineering [code review guide](https://google.github.io/eng-practices/review/reviewer/): read the PR before the diff, run parallel automated reviewers, **self-verify grind** (question each finding, confirm in code — never dump raw subagent output), then walk the checklist on verified items only. Findings get internal severity labels (`must` / `should` / `nit` / `question` / `fyi`); posted comment bodies omit severity prefixes except `nit:`. On approval, post as line comments or a top-level `COMMENT` review in concise review tone (skill §8).

**Flow:** resolve PR → read description + open threads → read diff → parallel automated sweep → self-verify grind → consolidate verified findings → **fenced comment drafts** (skill §6b) → **AskQuestion** post decision → line comments / summary via `gh api`. **Never** commit or push without explicit approval.

**Not for:**
- Reviewing your own uncommitted branch → `/review`.
- Triaging your own open PR's comments / CI / CI → `/pr-triage`.

**Repos:** primarily `the repository` and `the repository`, but works on any repo `gh` can reach.
