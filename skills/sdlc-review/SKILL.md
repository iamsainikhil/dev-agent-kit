---
name: sdlc-review
description: >-
  Run a read-only review on a personal project's SDLC spec, plan, or decision artifact:
  find gaps or contradictions, produce a one-screen reviewer brief, show what changed
  since a prior commit or PR, or run an independent fresh-reader check against the
  codebase. Start with /sdlc-review or pass a feature and doc name.
argument-hint: "[feature] [doc]"
---

# /sdlc-review

Audit, summarize, or diff an SDLC artifact before investing build time. **Strictly read-only:** never edit files, approve a PR, or post a review here. A short answer changes how much you report, not how much you read.

**Shared rules:** `~/.agents/dev-agent-kit/shared/harness-adapter.md`, `~/.agents/dev-agent-kit/shared/writing-style.md`.

**Independent check brief:** `references/fresh-reader.md` (relative to this skill directory).

## Step 1: Start the conversation

1. Read `.sdlc/config.json` (fallback `docsDir = docs/sdlc`).
2. Use any feature name, document name (`spec`, `plan`, `all`, or a decision filename), and goal already given in `$ARGUMENTS` or the conversation, in any order.
   - If the feature is missing or ambiguous, list folders under `<docsDir>/` and ask which feature. Never ask the user to retype the command.
   - Default document target when unspecified: `all` (`spec.md`, `plan.md`, and `decisions/*.md` if present).
3. Use what the user already asked. If their goal is not yet clear, ask once (**"What would help you most?"**) via the host question tool (or concise options in chat):
   - **Find gaps or contradictions (Recommended):** report verified findings.
   - **Summarize for review:** give the one-screen Reviewer Brief below.
   - **Show what changed:** give the Reviewer Brief focused on changes.
   - **Check against codebase & sources:** add an independent fresh-reader subagent check.
4. Skip the menu whenever the user's goal is already clear. Recognize shorthand (`brief` for summary, `since` for changes, `deep` for independent check) automatically without asking anyone to learn syntax.

## Step 2: Load and pin the target (read-only)

1. Pin the revision being reviewed: the working tree + current `HEAD` commit (distinguishing uncommitted edits from committed state), or a requested PR/branch ref if supplied.
2. Read the **entire** target artifact(s) and their immediate neighbors under `<docsDir>/<feature-id>/` (`spec.md`, `plan.md`, `decisions/*.md`).
3. For **"Show what changed"** (`since`):
   - Default comparison: diff against the repository's default branch (`git merge-base <defaultBranch> HEAD` -> `HEAD`, plus working tree if dirty) or the PR's base branch -> head.
   - If the user asks *"what changed since I last reviewed it?"* and provides a commit SHA, tag, or PR link, resolve and compare against that exact revision even if the doc's `version:` stayed the same.
   - Never guess a prior revision from a version number or date alone. If the exact earlier revision is unavailable, explain that limitation clearly and label the fallback honestly (`"Whole branch/PR, not changes since your last review"` or `"Current document snapshot only"`).

## Step 3: Standard review checks

Run every applicable check against the full artifacts and actual codebase:

1. **Handoff readiness:** Could a developer or agent build this without guessing a consequential behavior rule, failure path, UI state transition, or file boundary?
2. **First-read vs detail consistency:** Compare `## Summary` / `## Approach` against the full tables, slice details, and open questions. Flag any exception, interim assumption, or open question buried in detail that contradicts or qualifies the opening without being flagged up front.
3. **Testability & UI states (`spec.md`):**
   - Is every `AC-*` concrete and observable? Flag vague adjectives ("fast", "clean", "graceful") without a testable rule. Do not flag directly observable rules for lacking a redundant `Test:` line.
   - For UI changes, can a reader trace what changes, what stays, pending/loading/locked states, failure recovery, and unresolved states beside each action?
4. **Belonging & cross-artifact consistency (`spec.md` vs `plan.md` vs `decisions/`):**
   - Flag implementation choices leaking into `spec.md` acceptance criteria, or unapproved scope additions sneaking into `plan.md`.
   - Check `plan.md` assumptions, slice `Pitfalls`, and `Done when` items for user behavior that `spec.md` left unspecified (flag as a spec gap / open question, not a silent plan rule).
   - Check end-to-end handoffs across slices: do adjacent slices agree on interfaces, data shapes, and who handles critical failure?
   - Verify every `AC-*` maps cleanly in `## AC coverage` and a slice, `planned_against.spec_version` matches `spec.md` `version`, and no slice contradicts accepted `decisions/*.md`.
   - Different heading labels or a combined table are not findings.
5. **Codebase reality (`plan.md`):** Verify every cited file path, symbol, and `Verify:` command against the actual repository checkout. Flag missing files, renamed symbols, or non-existent commands.
6. **Slice discipline (`plan.md`):** Flag slices >15 files (when `workflow` is `branch-and-pr`), circular slice dependencies, or slices missing verification commands.

## Step 4: Independent check (`deep` / "Check against codebase & sources")

Run only when requested:

1. Spawn a fresh, read-only subagent (`harness-adapter.md`) using `references/fresh-reader.md` as its instructions.
2. Give it **only**: the repository path, the artifact file paths (`spec.md`, `plan.md`, `decisions/`), and current `HEAD` commit. Do **not** pass this session's chat history, reasoning, or scratchpad.
3. When the fresh reader returns, **verify every finding yourself** against the actual files before showing it to the user. Drop false positives with a one-line count (`Dropped N unverified findings`).
4. If the host runtime does not support subagents, run an explicit adversarial second pass re-reading the cited files and note that it ran in-session.

## Step 5: Report output

### Mode A: Findings (`Find gaps or contradictions` or `Check against codebase & sources`)

Group verified findings by severity (`blocker`, `should-fix`, `nit`), one concise line per finding (consequence + proposed fix or question):

```text
- [blocker] plan.md (Slice 2): AC-3 (rate-limit retry) is not covered by any slice or test. Fix: add retry test and handler update to Slice 2.
- [should-fix] spec.md (Summary vs Open questions): Q2 leaves offline failure behavior undecided, but Summary implies full offline sync. Fix: flag Q2 in Summary.
- [should-fix] plan.md (Slice 1): cites `src/auth/tokens.ts`, which does not exist; token helpers live in `src/auth/jwt.ts`. Fix: update file path.
```

Then list any checks that could not run (for example, no `plan.md` yet). If nothing fails, say `Nothing to flag.` and stop.

### Mode B: Reviewer brief (`Summarize for review` / `brief` or `Show what changed` / `since`)

Answer in chat in about one screen, even when there are zero findings. Link to the reviewed files and relevant sections.

- **Decision:** What agreement or build contract is being reviewed (or already settled). Lead with anything that could change that decision, including a mismatch hidden in the details.
- **What's different:** Label both revisions (`<base> -> <head>` or fallback label). Separate behavioral and scope changes (with who/what they affect) from wording moves or formatting. For a snapshot with no comparison base, summarize the current state concisely.
- **Review closely:** The few choices, assumptions, UI state transitions, or cross-slice failure paths that matter most. Include unresolved open questions, affected slices, and any checks that could not run. Distinguish planned verification from verified results. Group minor notes; never hide a material risk to fit one screen.

A brief is not approval, a saved artifact, or a substitute for the full build contract.

## Step 6: Optional handoff

If findings exist and the user wants fixes applied, hand off cleanly to `/sdlc-spec <feature-id>`, `/sdlc-plan <feature-id>`, or `/sdlc-decision <feature-id>` with the selected findings (or confirm exact edits explicitly before writing). Never write files or commit here without explicit approval (`commit-gate.md`).
