---
name: sdlc-spec
description: >-
  Run a concise discovery interview grounded in the current repository and write or
  revise a feature specification at docs/sdlc/<feature-id>/spec.md with testable
  acceptance criteria and UI state walkthroughs. Start with just /sdlc-spec or pass a
  feature name, rough idea, file, or GitHub issue.
argument-hint: "[feature or source]"
---

# /sdlc-spec

Turn an idea, rough notes, or a GitHub issue into a crisp, testable feature specification in `<docsDir>/<feature-id>/spec.md`.

**Shared rules:** `~/.agents/dev-agent-kit/shared/harness-adapter.md`, `~/.agents/dev-agent-kit/shared/commit-gate.md`, `~/.agents/dev-agent-kit/shared/writing-style.md`.

**Template:** `~/.agents/dev-agent-kit/templates/sdlc/spec.md`.

## Ground rules

1. **Start conversationally.** Users can type just `/sdlc-spec`. Use any feature name, idea, file path, or GitHub issue already in the conversation or `$ARGUMENTS` in any order. Ask only for what is missing, one choice at a time, in plain language. Never ask users to retype the command.
2. **Research the code before asking.** Never ask the user about routes, schemas, dependencies, or existing behavior you can read directly in this repository.
3. **Normalize, do not invent.** Every requirement must come from the user, a linked issue/file, or verified code facts. Unknown items stay in `## Open questions`, never disguised as fake certainty.
4. **Keep "what" separate from "how".** Acceptance criteria describe observable behavior. Implementation details mentioned during discovery go into `## Notes for planning`, not into acceptance criteria.
5. **Write for review (two reading depths).** Start `## Summary` with what changes, why, material exclusions, failure behavior, and open choices, linking down to detailed sections (soft first-read budget: ~300 to 800 words; shorter is fine, never pad or truncate). Keep binding details in the same file, not only in chat.
6. **One focused topic per turn.** At most 3 tightly related questions per turn. Use the host's structured choice tool (`harness-adapter.md`) for closed trade-off choices (recommended option first); use plain text for open-ended questions.
7. **Never auto-commit.** Choosing what to spec is not approval to write or commit. Follow `commit-gate.md` only if the user asks to commit the spec.

## Step 1: Locate SDLC config and inputs

1. Check `.sdlc/config.json` (if missing, default `docsDir` to `docs/sdlc` and mention `/sdlc-init` once as optional).
2. Inspect `$ARGUMENTS` and the recent conversation for any combination of `<feature-id>`, a rough idea, a local markdown path, or a GitHub issue number/URL like `#42`.
   - If nothing was supplied yet, ask: `"What are you working on? Describe the idea, paste notes, or share a file or GitHub issue link."` (If `<docsDir>/` already has features, also mention them briefly in case they want to revise one.)
   - If a GitHub issue is referenced and `gh` is available, read it via `gh issue view <num> --json title,body,labels,comments`.
   - If a local file is given, read it.
3. Check `<docsDir>/` for existing features:
   - If `<docsDir>/<feature-id>/spec.md` already exists, this is a **revision**. Read it in full plus any `plan.md` and `decisions/*.md` under that feature. Ask what changed instead of re-interviewing from scratch.
   - If new, propose a short kebab-case `<feature-id>` (2 to 4 words, lowercase, <=40 chars) and confirm it.

## Step 2: Codebase scan (read-only)

Before asking interview questions, run a quick read-only scan of the repository areas relevant to the feature (entry points, data models, existing patterns, test setup). Summarize relevant findings in 2 to 4 lines only when they sharpen the questions.

## Step 3: Focused interview

Cover only what is genuinely unclear after reading the inputs and codebase:

1. **Problem & scope:** What pain or goal drives this, and what is explicitly a non-goal for v1?
2. **Behavior & user flow:** Inputs, outputs, state transitions, and user interactions (CLI flags, API shape, UI states).
   - **UI changes:** walk through each user action across its changed states: what changes, what stays, pending/loading/locked states, failure recovery, and what the user can do next. Flag unresolved states right beside the action with a link to `## Open questions`.
3. **Edge cases & failure modes:** Empty states, invalid input, retries/offline errors, data migration, limits.
4. **Acceptance criteria (`AC-1` .. `AC-N`):**
   - **Every rule must be testable; not every rule needs a separate `Test:` sentence.** Write the observable outcome once (for example, `"The badge reads 'New'."` does not need `"Test: the badge reads 'New'."`).
   - Add a worked example only where it distinguishes plausible outcomes or clarifies a boundary, calculation, retry, or interaction.
   - Keep exact wording, limits, and binding values in the rule; label only genuinely illustrative numbers as illustrative.

Rules during the interview:
- Skip topics already answered by the prompt, issue, or codebase.
- Push back once on vague criteria ("fast", "clean", "handles errors") and propose a concrete measurable version.
- If the user defers a decision, add it to `## Open questions` with an impact note and safe interim assumption, then keep moving.

## Step 4: Draft and review the spec

1. Assemble `<docsDir>/<feature-id>/spec.md` following `~/.agents/dev-agent-kit/templates/sdlc/spec.md`:
   - Quote free-text YAML frontmatter values (`title`, `sources`, `open_questions`) so frontmatter parses cleanly.
   - On a **revision**, increment `version`, update `updated`, preserve settled decisions, tighten only the changed material (do not rewrite untouched prose unasked), and explicitly note any sections in an existing `plan.md` that are now out of date.
   - Omit empty boilerplate placeholders; keep only real content and real open questions.
2. **First-read consistency check:** Before presenting the draft, compare `## Summary` against the full acceptance criteria, failure modes, and open questions. Ensure no exception or unresolved choice buried below contradicts or qualifies the opening without being flagged up front.
3. **Plan-before-approval rule (`harness-adapter.md`):** Present the proposed spec in full (or a complete diff on revision) in the assistant message **before** asking to save it.
4. Confirm: **Write spec to `<docsDir>/<feature-id>/spec.md` (Recommended)** | **Revise** | **Cancel**.

## Step 5: Write and update index

Only after confirmation:

1. Write `<docsDir>/<feature-id>/spec.md`.
2. Update `<docsDir>/README.md` feature table if that file exists (add or refresh the row for `<feature-id>`).
3. Report the saved path, open question count, and suggest the next step (carrying `<feature-id>` forward):
   - Run `/sdlc-review <feature-id>` to audit for gaps or summarize for review, or
   - Run `/sdlc-plan <feature-id>` to build the implementation plan.
4. Do not run `git commit` unless the user asks (then follow `commit-gate.md`).
