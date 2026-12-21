---
name: session-facilitator
description: >-
  Bracket a work session with usage accounting: /session-start captures a label,
  optional billing Start, and client surface; after real work, /session-stop captures
  End balance and summarizes models, surface, and commands inferred from the thread
  without inventing dollar amounts.
---

# Session facilitator (start -> work -> stop)

This is a conversation pattern run by the agent when you invoke `/session-start`, do normal work (including other `/` commands and skills), and then run `/session-stop`.

**Shared rules:** `~/.agents/dev-agent-kit/shared/harness-adapter.md`, `~/.agents/dev-agent-kit/shared/writing-style.md`.

---

## A. `/session-start` (begin bracket)

1. **Label:** Ask once for a short name for the session (or `none`). A feature id or issue id works when you already have one; never require a tracker id.
2. **Billing Start (optional):** Ask once for the starting usage/billing balance from your provider screen (Anthropic, OpenAI, OpenRouter, etc.). **Never invent** dollar amounts; if skipped, record `not recorded` and still track commands and models.
3. **Surface (client):** Ask once:
   - **Claude Code (CLI)**
   - **Claude Code (VS Code extension)**
   - **OpenCode (CLI / TUI)**
   - **OpenCode (Desktop / VS Code extension)**
   - **Other** (short free text)
4. **Optional:** Planned commands or skills for this session (user can skip).
5. **Confirm:** Short recap with label, Start balance, surface, ISO timestamp, and a reminder to run `/session-stop` when finished.

---

## B. Middle (actual work)

- Track distinct `/commands` and skills loaded during the conversation (`~/.agents/skills/`, `~/.claude/commands/`, `~/.config/opencode/commands/`).
- At `/session-stop`, ask once which model(s) were used if unknown (`unknown` is valid).

---

## C. `/session-stop` (close bracket)

1. Recall label, surface, and Start balance from earlier in the thread.
2. Ask once for End balance (or Total) from the same billing UI. Never invent numbers.
3. Compute `Total = End - Start` when both are numeric.
4. List distinct `/commands` and skills inferred from the thread and let the user correct the list if needed.
5. Emit the receipt:

```text
<LABEL>: <Surface> (<comma-separated /commands and skills>)
Start: $<before>  End: $<after>  Total: $<computed>
---
Surface: <full surface label>
Models: <model(s) or unknown>
Commands inferred: <list>
```

If billing numbers were declined, emit `Start/End: not recorded` and still include surface, models, and commands.

**Optional log file:** Offer to append the block to `~/.agents/dev-agent-kit/session-costs.log` (create `~/.agents/dev-agent-kit` if needed, only after user says yes).

## Related

- `/session-start` and `/session-stop` are thin wrappers pointing to this skill.
