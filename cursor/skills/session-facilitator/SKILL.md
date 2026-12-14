---
name: session-facilitator
description: >-
  Bracket a work session with usage accounting: /session-start captures ticket + billing
  Start + client surface; after real work (other commands or skills), /session-stop
  captures End balance and summarizes models, surface, and commands inferred from
  the thread. Use when the user invokes /session-start or /session-stop, asks for a
  facilitated or metered session, or wants a structured usage receipt without inventing
  dollar amounts.
---

# Session facilitator (start → work → stop)

This is a **conversation pattern** implemented by **you** (the agent) when the user runs **`/session-start`**, does normal work (including other **`/`** commands and skills), then runs **`/session-stop`**.

**There is no separate background agent** in Cursor or Claude Code that automatically wraps every chat. Hooks and the Cursor SDK can automate *other* things, but this kit stays inside **commands + skill behavior**: the user (or product) must **begin** and **end** the bracket explicitly unless they adopt a custom hook/SDK flow elsewhere.

---

## A — `/session-start` (begin bracket)

Run when the user selects **`/session-start`** or clearly starts a “metered” session.

1. **Label** — Ask once: a short name for the session, or `none`. A tracker id is fine when the user already has one. Do not require one.
2. **Billing Start** — Ask once: **Start** account balance from their **Cursor → Settings → Usage** (or Anthropic billing for Claude-only usage). **Never invent** dollars; if they do not know, say they can paste **Start** later at **`/session-stop`** and still record commands/models.
3. **Surface (client)** — Ask once; store for the stop summary:
   - **Cursor — Agent chat** (default Cursor agent/composer)
   - **Cursor — Claude Code** (Claude Code extension / integration inside Cursor or VS Code)
   - **Claude Code — terminal / app** (standalone `claude` or Anthropic app)
   - **Other** (short free text)
4. **Optional** — Planned commands or skills for this session (user can skip).
5. **Confirm** — Short recap: ticket, Start `$`, surface, ISO timestamp (you generate), and a reminder: *“When you’re done, run **`/session-stop`** and paste **End** from the same usage screen.”*

**During the rest of the thread:** Whenever the user invokes another **`/command`** or you read another kit skill by path, treat that as **in scope** for the stop summary unless the user says otherwise.

---

## B — Middle (actual work)

- The user drives normal work: **`/ticket-plan`**, **`/adr`**, freeform tasks, etc.
- **Infer “commands used”** from the conversation: user messages that start with **`/`**, tool or transcript lines that reference **`~/.cursor/commands/*.md`**, and explicit skill names you were told to read.
- **Models:** You usually **do not** get a stable API field for “current model” in plain chat. At **`/session-stop`**, ask once if unknown: *“Which model(s) did this session use (as shown in the UI), if you care for the log?”* Accept `unknown`.

---

## C — `/session-stop` (close bracket)

Run when the user selects **`/session-stop`** or clearly ends a metered session.

1. **Recall** ticket, surface, and **Start** from **this thread’s** earlier messages. If **Start** was never given, ask once now (or accept **Total** only for the session if they prefer).
2. **Billing End** — Ask once: **End** balance from the same usage UI used at start — **never invent**.
3. **Compute** — `Total = End − Start` when both are numeric; if only **Total** given, print Total only (per prior kit conventions).
4. **Commands used** — List distinct **`/slash`** commands and notable **skills** (`SKILL.md` names or paths) you infer from **this conversation**; ask the user to add or remove one line if your list is wrong.
5. **Surface** — Re-state the value from start, or ask once if ambiguous.
6. **Models** — Use what the user supplied at stop (or earlier); else `unknown`.

Emit:

```text
<TICKET>: <Surface short label> (<comma-separated /commands and skills>)
Start - $<before>  End - $<after>
Total - $<computed>
---
Surface: <full label from A3>
Models: <e.g. claude-sonnet-4 / Auto / unknown>
Commands inferred: <list>
```

If **Start** or **End** missing and user declines, emit the extension block only with `Start/End: not recorded` and still list commands/models/surface.

**Optional log file:** If the user wants a persistent line, offer to append the same text block to **`~/.cursor/dev-agent-kit/session-costs.log`**. They may need **`mkdir -p ~/.cursor/dev-agent-kit`** once on the machine; do not assume the directory exists.

---

## Limits

- **No silent chaining:** Cursor and Claude Code **do not** auto-run **`/session-stop`** after **`/ticket-ship`** (or any other command). The user must invoke stop when ready.
- **Dollars** always come from the user’s billing/usage UI for **Start** / **End** / **Total**.
- **Accuracy of “commands inferred”** depends on the visible thread; prefer asking the user to correct the list.

---

## Related

- **`/session-start`** and **`/session-stop`** — thin wrappers; this file is the source of truth.
