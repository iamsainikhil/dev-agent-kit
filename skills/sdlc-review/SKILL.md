---
name: sdlc-review
description: >-
  Run a read-only audit on a personal project's SDLC spec, plan, or decision artifact
  to catch untestable acceptance criteria, missing edge cases, scope drift, or stale
  codebase paths. Supports a "deep" mode with a fresh read-only subagent.
---

# /sdlc-review

Audit an SDLC artifact before investing build time. **Strictly read-only** unless the user explicitly asks to apply specific fixes afterward.

**Shared rules:** `~/.agents/dev-agent-kit/shared/harness-adapter.md`, `~/.agents/dev-agent-kit/shared/writing-style.md`.

**Deep-mode prompt:** `references/fresh-reader.md` (relative to this skill directory).

## Usage

`/sdlc-review <feature-id> [spec | plan | all] [deep]`

Default target: `all` (reviews `spec.md`, `plan.md`, and `decisions/*.md` if present).

## Step 1: Load artifacts (read-only)

1. Read `.sdlc/config.json` (fallback `docsDir = docs/sdlc`).
2. If no `<feature-id>` was given, list `<docsDir>/` and ask which feature to audit.
3. Read `<docsDir>/<feature-id>/spec.md`, `<docsDir>/<feature-id>/plan.md` (if present), and `<docsDir>/<feature-id>/decisions/*.md` (if any).

## Step 2: Standard review checks

Evaluate every applicable check against the actual codebase:

1. **Handoff readiness:** Could a developer or agent build this without guessing a consequential behavior rule, error state, or file boundary?
2. **Testability (spec):** Is every `AC-*` concrete and observable? Flag vague adjectives ("fast", "clean", "graceful") without a testable criterion.
3. **Belonging (spec vs plan):** Flag implementation choices leaking into `spec.md` acceptance criteria, or unapproved scope additions sneaking into `plan.md`.
4. **Coverage & consistency (plan vs spec):**
   - Does `plan.md` cover every `AC-*` from `spec.md`?
   - Does `plan.md` match the current `spec.md` `version` (`planned_against.spec_version`)?
   - Does `plan.md` contradict any accepted file in `decisions/`?
   - Are unresolved spec `Open questions` tracked in `Risks and assumptions` rather than silently decided?
5. **Codebase reality (plan):** Verify every file path, function/class name, and `Verify:` command listed in `plan.md` against the actual repository checkout. Flag missing files, renamed symbols, or non-existent npm/make/pytest commands.
6. **Slice discipline (plan):** Flag slices >15 files (when `workflow` is `branch-and-pr`), circular slice dependencies, or slices missing verification commands.

## Step 3: Deep mode (`deep` argument)

When `deep` is requested:

1. Spawn a fresh, read-only subagent (`harness-adapter.md`) using `references/fresh-reader.md` as its system/task instructions.
2. Give it **only**: the repository path, the artifact file paths (`spec.md`, `plan.md`, `decisions/`), and current HEAD commit. Do **not** pass this session's chat history, reasoning, or scratchpad.
3. When the fresh reader returns, **verify every finding yourself** against the actual files before showing it to the user. Drop false positives with a one-line count (`Dropped N unverified findings`).
4. If the host runtime does not support subagents, run an explicit adversarial second pass re-reading the cited files and note that it ran in-session.

## Step 4: Report findings

Group verified findings by severity (`blocker`, `should-fix`, `nit`), one concise line per finding:

```text
- [blocker] plan.md (Slice 2): AC-3 (rate-limit retry) is not covered by any slice or test. Fix: add retry test and handler update to Slice 2.
- [should-fix] plan.md (Slice 1): cites `src/auth/tokens.ts`, which does not exist; token helpers live in `src/auth/jwt.ts`. Fix: update file path.
```

Then list any checks that could not run (for example, no `plan.md` yet). If nothing fails, say `Nothing to flag.` and stop.

## Step 5: Optional handoff

If findings exist, ask whether to apply selected fixes now (never write files without explicit approval; never commit without `commit-gate.md`).
