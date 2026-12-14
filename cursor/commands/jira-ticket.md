# JIRA Ticket (the Jira project)

Create or update **the Jira project** JIRA work items — **markdown file draft** or **apply in JIRA** via **acli**.

Read and follow: `~/.cursor/skills/jira-ticket/SKILL.md` (templates: `templates.md` in same folder).

**Triggers:** `/jira-ticket`, `/jira-ticket PROJ-1234`, "create a Jira ticket", paste `PROJ-####` to edit.

**Delivery (Phase 1b):** `AskQuestion` — **Markdown file** (draft `.md`, no Jira mutation) or **Apply in JIRA** (`acli`). Honor if user already said "markdown only" or "update jira".

**Communication:** agent chat follows **`writing-style.md`**. **Ticket summary + description** stay normal readable prose for **humans** (PM, eng, QA), not compressed agent-speak or AI dumps.

**Human-readable (required):** Short paragraphs · one idea per bullet · plain language in `What`/`Why` · no chat dumps · no duplicate sections · summary stands alone on the backlog · full formatted preview before apply. Detail: SKILL.md § Human-readable writing · `templates.md` § Writing for humans.

**Jira rendering:** Markdown drafts are converted to **ADF JSON** before `acli` (`scripts/md-to-adf.py`). Section headings start at `##`. Never pass raw `.md` to `--description-file`.

**Assignee:** **Never** assign anyone when **creating** a ticket (no `--assignee`, no `@me`). On edit, assign **only** if the user explicitly requests a named assignee.

**Acceptance Criteria:** plain `-` bullets only — never `- [ ]` / `- [x]` checklist syntax (Jira renders those as interactive checkboxes in the description).

**Technical Story shape:** `What` → `Why` → `How` → `Acceptance Criteria` only. No `## References` or `## Implementation notes` on Story. `## What` = 2-3 sentence pointing summary at the very top for refinement. `## Why` = problem, current state, who is affected, prior tickets / ADR (inline links). `## How` = chosen approach, alternatives considered, scope boundary for this ticket (omit only when trivial). `### Out of scope` under AC only when needed. File paths and implementation how-to → `/implement-ticket`. See `templates.md` § Technical Story (in-depth). Canonical example: [PROJ-1493](https://<your-org>.atlassian.net/browse/PROJ-1493).
