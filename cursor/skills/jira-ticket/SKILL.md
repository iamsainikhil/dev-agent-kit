---
name: jira-ticket
description: >-
  Create or update Jira work items via Atlassian CLI (acli). Use when the user
  asks to create a Jira/JIRA ticket, file a bug, story, or task, or pastes an PROJ-####
  ID to edit a ticket. Writes human-readable descriptions for Jira UI readers (PM,
  eng, QA) — not AI-only dumps. Use the Jira site configured for `acli`. Ask for the project key. Do not assume one.
disable-model-invocation: true
---

# Jira ticket via acli

Create or edit Jira work items in the project the user names. Templates: [templates.md](templates.md).

## Communication

**Agent chat:** same rules as **`~/.claude/CLAUDE.md`** / **`~/.cursor/CURSOR.md`** (concise, technical, no em dashes).

**Jira fields (summary, description):** readable human prose per **`templates.md`**. Not compressed agent-speak. Not AI dump.

**Before mutating Jira:** one clear sentence on what will be written (type, key, summary gist).

**Ticket body audience:** PMs, engineers, QA, and designers read the Jira description in the UI. Write for **human scanability** first.

## Human-readable writing (required)

Every draft must read well in Jira without the user needing chat context.

| Do | Don't |
|----|-------|
| Plain English; short paragraphs (2–4 sentences max) | Walls of text, run-on paragraphs, agent reasoning dumps |
| One clear idea per bullet; ≤2 lines per bullet when possible | Nested bullet trees, 10-line bullets, duplicate content across sections |
| Concrete nouns: page names, endpoints, user-visible behavior | Vague meta ("implement the solution", "handle appropriately") |
| Active voice: "Admin reorders categories on the list page" | Passive / AI filler ("It should be ensured that…", "Leverage the existing…") |
| Descriptive link text: `[Reorder API spec](url)` | Bare URLs or "see link above" |
| `## What` readable aloud in ~30 seconds at refinement | `What` that is a table dump or file list |
| Omit file paths, commands, and code from **Story** descriptions | Code blocks or shell commands in `What` / `Why` / `How` |
| Summary line stands alone in board/backlog views | Summary that only makes sense after reading the description |

**Self-check before Phase 4:** Would a teammate who was not in this chat understand the ticket in one pass? If not, shorten and reorganize — do not add more sections.

---

| Invoke | Mode |
|--------|------|
| `/jira-ticket` or "create a ticket" | **Create** |
| `/jira-ticket PROJ-1234` or browse URL | **Edit** |

ID regex: `[A-Z]{2,}-\d+`.

## Phases

```
0. Auth → 1. Mode → 2. Gather → 3. Draft → 4. Confirm → 5. ADF + acli → 6. Done
```

Never skip **4** on mutations.

---

### Phase 0 — Auth

```bash
acli jira workitem view PROJ-1 --json --fields summary 2>&1
```

Auth error → `acli jira auth login`, stop.

---

### Phase 1 — Mode

**Edit:**

```bash
acli jira workitem view <ID> --json --fields '*all'
```

Render description for user by converting ADF → readable markdown (headings, bullets, links). If Done/Closed/Won't Fix → ask proceed.

**Create:** `AskQuestion` — Story / Bug / Task / Epic. Ask for the project key. Do not assume one.

---

### Phase 2 — Gather

See [templates.md](templates.md). **Edit:** ask what changes; merge with current content.

---

### Phase 3 — Draft

1. Template for type; **all section titles use `##` minimum** (never `#`).
2. Apply **Human-readable writing** (above) — optimize for Jira UI readers, not token density.
3. **Technical / in-depth frontend or backend stories:** use the [Technical Story template](templates.md#technical-story-in-depth) in `templates.md`. Section order: `## What` (2-3 sentence pointing summary) → `## Why` (problem, current state, who is affected) → `## How` (chosen approach, alternatives, scope). Canonical shape: [PROJ-1493](https://<your-org>.atlassian.net/browse/PROJ-1493).
4. Write markdown to `/tmp/jira-<ID-or-new>-desc.md` for preview.
5. **Edit:** diff old → new for changed fields.
6. **Read aloud test:** skim `## What` + first AC bullet — if either sounds like internal notes or chat transcript, rewrite before preview.

**Markdown rules (render correctly in Jira):**

- `##` / `###` for headings (not `#`).
- `-` bullets; `1.` ordered lists.
- `**bold**`, `` `code` ``, `[text](url)` inline.
- ` ```lang ` fenced code blocks render as ADF code blocks (language tag optional) — use them for code, JSON, shell. **Do not** fence the *entire* description body in one block.
- **No** leading 4-space indent on the whole body (becomes code block in Jira).

---

### Phase 4 — Confirm

`AskQuestion`: Apply / Revise / Cancel. Show **summary** + **full markdown preview** formatted for human reading (headings, bullets, links — not a code dump or compressed outline). Call out anything dense and offer to simplify if Revise.

---

### Phase 5 — ADF conversion + acli (required)

**Never** use `--description-file` with `.md` — acli does not parse markdown; Jira shows literal `##` in a plain paragraph.

**Related:** `scripts/md-to-adf.py` in this skill converts the markdown draft to ADF before `acli`.

**Always** convert approved markdown → ADF, then `--from-json`:

```bash
python3 ~/.cursor/skills/jira-ticket/scripts/build-workitem-json.py \
  --mode edit \
  --key "<ID>" \
  --markdown /tmp/jira-<ID>-desc.md \
  --output /tmp/jira-<ID>-payload.json

acli jira workitem edit --from-json /tmp/jira-<ID>-payload.json --yes --json
```

**Create:**

```bash
python3 ~/.cursor/skills/jira-ticket/scripts/build-workitem-json.py \
  --mode create \
  --project <PROJECT_KEY> \
  --type "<Story|Bug|Task|Epic>" \
  --summary "<summary>" \
  --markdown /tmp/jira-new-desc.md \
  --output /tmp/jira-new-payload.json

acli jira workitem create --from-json /tmp/jira-new-payload.json --json
```

**Never** pass `--assignee` on **create** — leave the ticket unassigned. Do not add `assignee` to create JSON payloads.

Optional: inspect ADF only:

```bash
python3 ~/.cursor/skills/jira-ticket/scripts/md-to-adf.py /tmp/jira-<ID>-desc.md
```

Add `--summary` on edit via `build-workitem-json.py` flags. **Never** `--assignee` on create. On edit, set assignee **only** when the user explicitly names someone to assign. Labels/parent: extend payload per `acli jira workitem create --generate-json` if needed.

On failure (required custom field), merge `additionalAttributes` into create payload.

---

### Phase 6 — Done

Link: `https://<your-org>.atlassian.net/browse/<KEY>`. Offer transition / parent link.

---

## Constraints

- **No assignee on create** — never pass `--assignee` or `assignee` in create payloads; tickets stay unassigned unless the user later asks to assign someone on **edit**.
- Project key comes from the user.
- **No mutation without Phase 4.**
- **Human-readable first** — description must stand alone for teammates who were not in the chat (see Human-readable writing).
- **ADF-only** Jira writes for description (markdown preview is for humans only).
- **Headings start at `##`** in drafts and in ADF (level 2+).
- **No inventing** custom field IDs.
- **Acceptance Criteria** → plain bullet list (`- outcome`), not markdown checklists (`- [ ]`).
- **Technical Story section order** → `## What` → `## Why` → `## How` → `## Acceptance Criteria`. `## What` is a 2-3 sentence pointing summary at the very top. `## Why` covers the problem, current state, who is affected, and prior tickets or ADR (inline links, not a separate References section). `## How` covers the chosen approach, alternatives considered, and the scope boundary for this ticket (omit only when the approach is trivial and fully covered by Acceptance Criteria). `### Out of scope` under AC **only** when boundaries are unclear or the user asks.
- **No `## References` or `## Implementation notes` on Story** — never add these sections to Story descriptions. Related tickets, prototypes, and ADRs belong inline in `Why` or `How`. File paths, test commands, and file-level how-to belong in `/implement-ticket <KEY>`, not the Jira body.
- **Do not** add `### Dependencies` tables unless the user asks.

## Examples

**Edit:** Expand Story AC → draft `## Context` / `## Acceptance Criteria` → `build-workitem-json.py` → `acli edit --from-json`.

**Create:** Bug with `## Issue Description` only → create payload with ADF description.
