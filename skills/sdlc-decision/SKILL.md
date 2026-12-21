---
name: sdlc-decision
description: >-
  Record a lightweight, immutable technical, product, scope, or design decision at
  docs/sdlc/<feature-id>/decisions/YYYY-MM-DD-<slug>.md (or repo-wide under
  docs/sdlc/decisions/). Start with /sdlc-decision or describe the trade-off in chat.
argument-hint: "[feature or repo] [summary]"
---

# /sdlc-decision

Capture a concise, immutable decision record in under a minute.

**Shared rules:** `~/.agents/dev-agent-kit/shared/harness-adapter.md`, `~/.agents/dev-agent-kit/shared/commit-gate.md`, `~/.agents/dev-agent-kit/shared/writing-style.md`.

**Template:** `~/.agents/dev-agent-kit/templates/sdlc/decision.md`.

## Ground rules

1. **Start conversationally.** Users can type just `/sdlc-decision` and rely on the active conversation or current branch. Infer whether the decision is feature-scoped or repo-wide; ask only for missing details in plain language, offering actual features under `<docsDir>/`. Never ask users to retype the command.
2. **Decisions are immutable.** Never overwrite an earlier decision to flip its meaning. Write a new dated decision with `supersedes: "<old-id>"` and update only the old file's `status` from `accepted` to `superseded`.
3. **Keep it short.** Four sections (Context, Decision, Alternatives considered, Consequences). For deep multi-system architecture proposals, point the user to `/technical-exploration` and `/adr` instead.
4. **Never auto-commit.** Follow `commit-gate.md` only if the user asks to commit.

## Step 1: Identify scope and content

1. Read `.sdlc/config.json` (fallback `docsDir = docs/sdlc`).
2. Resolve destination:
   - Feature-scoped: `<docsDir>/<feature-id>/decisions/YYYY-MM-DD-<slug>.md`
   - Repo-wide: `<docsDir>/decisions/YYYY-MM-DD-<slug>.md`
3. Check existing decisions in that directory to see if this supersedes a prior decision.
4. Extract Context, Decision, Alternatives considered, and Consequences from `$ARGUMENTS` and the current conversation. Ask at most 2 short clarifying questions only if the decision or rationale is missing.

## Step 2: Preview and confirm

1. Draft the markdown file following `~/.agents/dev-agent-kit/templates/sdlc/decision.md` (with `kind` set to `technical`, `product`, `scope`, or `design`).
2. Show the proposed filename and full markdown in chat.
3. Confirm: **Write decision file (Recommended)** | **Revise** | **Cancel**.

## Step 3: Write and check downstream impact

Only after confirmation:

1. Write `<target>/decisions/YYYY-MM-DD-<slug>.md` (and mark any superseded decision `status: superseded`).
2. If this decision answers an open question in `<docsDir>/<feature-id>/spec.md` or contradicts a slice in `plan.md`, mention it in one line and offer to update those docs next.
3. Do not commit automatically (follow `commit-gate.md` if asked).
