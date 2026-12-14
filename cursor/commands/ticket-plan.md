# Ticket plan (phases 1–3)

Jira → clarify → branch + plan. **Next:** user approves plan → `/ticket-build`.

**Also invoked by:** `/implement-ticket` (same flow — read this file end to end).

**Ref (§ ticket-plan only if stuck):** `~/.cursor/docs/implement-ticket-reference.md`

**Input:** `[A-Z]{2,}-\d+` or `atlassian.net/browse/<ID>` from arg — else AskQuestion.

**Rules:** **`writing-style.md`** · AskQuestion gates · no impl before plan approved · never skip clarify (phase 2).

---

### 1 — Ticket (`acli`)

```bash
acli jira workitem view <ID> --json --fields '*all'
acli jira workitem comment list <ID> --json
```
Auth fail → `acli jira auth login` & stop. 404 → stop.

Extract: summary, type, status (ask if Done/Won't Fix), description (keep ADF/code), AC ("Acceptance Criteria"/"AC" or custom field), comments (chrono), links, **Figma URLs** (key + node id), blockers → `acli jira workitem view <ID> --json --fields status`.

Summarize ≤6 lines: title, `https://<your-org>.atlassian.net/browse/<ID>`, intent, numbered AC, questions. Open blocker → AskQuestion proceed|stop.

**Context:** if the ticket depends on docs or code outside this checkout, read what the user links before Phase 3. Do not invent sources.

### 2 — Clarify (mandatory)

2–4 AskQuestions: scope, flags, edges, deps, done-definition — or "no questions" + why → AskQuestion confirm. No plan/code.

### 3 — Branch + plan

Parallel: `git rev-parse --abbrev-ref HEAD`, `gh repo view --json defaultBranchRef`, `git fetch origin`.

| Case | Action |
|------|--------|
| On default | stale `git rev-list --count <d>..origin/<d>`; AskQuestion; `git checkout -b <user>/<ID>-<slug> origin/<d>` — never `-B` |
| Feature | use branch; note missing JIRA; offer `git pull --ff-only` if behind `@{u}` |
| Dirty | ask proceed; no auto-stash |

TodoWrite: real paths (read/grep first) · **core** vs **tests** sections · 15m–2h items · `a repo search` if unfamiliar · UI → skim Figma/the design system before plan (ref §4a).

**3a — Present plan (turn 1 only, mandatory):** Write the **full plan in the assistant message** and **end the turn**. Include: branch · ticket link · intent (1–2 sentences) · numbered **Core** steps with real file paths · **Tests** (if known) · **Accessibility** (if UI/admin/frontsite: keyboard path, labels, focus, the design system components — see **`a11y-gate.md`**) · **i18n** (if user-visible copy: list strings, `t`/`T` wrappers, translator `notes` strategy — see **`i18n-gate.md`**) · risks/open items · estimated file count.

**Cursor UI:** Do **not** call `AskQuestion` in the same turn as the plan. Cursor shows the approval modal before the plan body when batched. Plan text must be a **completed prior assistant message** before any approval gate.

**3b — Approval gate (turn 2+):** After the plan message is visible, call AskQuestion `Plan approval`: **Approve** (proceed to `/ticket-build`) | **Revise** (re-draft from feedback) | **Decline** (stop) | **Other** (free-text in input field — incorporate, re-present full plan on turn 1 rule, approval on next turn).

If the user already chose in chat (`approve`, `revise: …`, `decline`), honor it — skip AskQuestion when explicit.

**Stop here.** If ~10+ unrelated surfaces → suggest split PR/tickets.
