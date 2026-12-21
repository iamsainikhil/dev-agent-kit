---
name: sdlc-spec
description: >-
  Run a concise discovery interview grounded in the current repository and write or
  revise a feature specification at docs/sdlc/<feature-id>/spec.md with concrete,
  testable acceptance criteria. Use when starting a new feature, turning rough ideas
  or a GitHub issue into a clear spec, or revising an existing personal project spec.
---

# /sdlc-spec

Turn an idea, rough notes, or a GitHub issue into a crisp, testable feature specification in `<docsDir>/<feature-id>/spec.md`.

**Shared rules:** `~/.agents/dev-agent-kit/shared/harness-adapter.md`, `~/.agents/dev-agent-kit/shared/commit-gate.md`, `~/.agents/dev-agent-kit/shared/writing-style.md`.

**Template:** `~/.agents/dev-agent-kit/templates/sdlc/spec.md`.

## Ground rules

1. **Research the code before asking.** Never ask the user about routes, schemas, dependencies, or existing behavior you can read directly in this repository.
2. **Normalize, do not invent.** Every requirement must come from the user, a linked issue/file, or verified code facts. Unknown items stay in `## Open questions`, never disguised as fake certainty.
3. **Keep "what" separate from "how".** Acceptance criteria describe observable behavior. Implementation details mentioned during discovery go into `## Notes for planning`, not into acceptance criteria.
4. **One focused topic per turn.** At most 3 tightly related questions per turn. Use the host's structured choice tool (`harness-adapter.md`) for closed trade-off choices (recommended option first); use plain text for open-ended questions.
5. **Never auto-commit.** Follow `commit-gate.md` only if the user asks to commit the spec.

## Step 1: Locate SDLC config and inputs

1. Check `.sdlc/config.json` (if missing, default `docsDir` to `docs/sdlc` and mention `/sdlc-init` once as optional).
2. Inspect `$ARGUMENTS` (can be any combination of `<feature-id>`, a short idea, a local markdown path, or a GitHub issue number/URL like `#42`).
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
3. **Edge cases & failure modes:** Empty states, invalid input, retries/offline errors, data migration, limits.
4. **Acceptance criteria:** Convert every core rule into a concrete, testable `AC-N` statement (`Given ..., when ..., then ...`).

Rules during the interview:
- Skip topics already answered by the prompt, issue, or codebase.
- Push back once on vague criteria ("fast", "clean", "handles errors") and propose a concrete measurable version.
- If the user defers a decision, add it to `## Open questions` with an impact note and safe interim assumption, then keep moving.

## Step 4: Draft and review the spec

1. Assemble `<docsDir>/<feature-id>/spec.md` following `~/.agents/dev-agent-kit/templates/sdlc/spec.md`:
   - Quote free-text YAML frontmatter values (`title`, `sources`, `open_questions`) so frontmatter parses cleanly.
   - On a **revision**, increment `version`, update `updated`, preserve settled decisions, and explicitly list any sections in an existing `plan.md` that are now out of date.
   - Omit empty boilerplate placeholders; keep only real content and real open questions.
2. **Plan-before-approval rule (`harness-adapter.md`):** Present the proposed spec in full (or a complete diff on revision) in the assistant message **before** asking to save it.
3. Confirm: **Write spec to `<docsDir>/<feature-id>/spec.md` (Recommended)** | **Revise** | **Cancel**.

## Step 5: Write and update index

Only after confirmation:

1. Write `<docsDir>/<feature-id>/spec.md`.
2. Update `<docsDir>/README.md` feature table if that file exists (add or refresh the row for `<feature-id>`).
3. Report the saved path, open question count, and suggest the next step:
   - Run `/sdlc-review <feature-id> spec` to check for blind spots, or
   - Run `/sdlc-plan <feature-id>` to build the implementation plan.
4. Do not run `git commit` unless the user asks (then follow `commit-gate.md`).
