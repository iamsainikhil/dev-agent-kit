---
name: technical-exploration
description: >-
  Produces a markdown technical exploration document as the prerequisite to an
  ADR. Covers pages/routes, UI, frontend and backend files, tests (unit,
  component, integration, e2e), API shapes and payloads, and gotchas. Use before
  drafting ADRs, when the user asks for a technical exploration, pre-ADR
  discovery, or "what exists today" for a feature or refactor.
---

# Technical exploration (pre-ADR)

## Purpose

An ADR records a **decision**. This workflow produces a **technical exploration** that captures what already exists (UX, paths, code, tests, APIs, quirks) so the ADR can reference grounded facts.

## When invoked

1. If the user did not name the feature or scope, ask once for **Feature/Component name** and optional **ticket / branch**.
2. **Research the codebase** (do not invent paths or endpoints). Use search, route tables, OpenAPI or existing docs, and open files.
3. Emit **one** markdown document using the template below. Fill every section; use `TBD` or `N/A` only when genuinely unknown after search, and note what to verify.
4. Offer a sensible default path for saving the file, e.g. `docs/explorations/technical-exploration-<slug>.md` (create `docs/explorations/` if missing and the user wants it on disk).

## Discovery

Search this repository. Cite files that exist. Use the test command the repo already documents, and name the test file you found.

## Output quality bar

- Cite **concrete** file paths, symbols, and route strings. Pull the latest code from master branch so the code/file references link to the correct line in the corresponding file in this format https://github.com/<owner>/<repo>/blob/<branch>/<file#L<number>>
- For APIs: method, path, notable query/body fields, response shape or representative type; include sample JSON only if grounded in code or existing specs.
- **Gotchas:** feature flags, timezone and formatting, draft flows, multipart, follow-up calls, idempotency.
- **Formatting:** Do not use markdown horizontal rules (`---` on its own line) between sections. Use headings and blank lines only—cleaner for paste into Google Docs and consistent with the ADR authoring skill.
- **Heading hierarchy (required):** Exactly one `#` for the document title. Each template section (`Page and Routes`, `Fields & Model`, `Endpoints`, etc.) is a **`##`**. Use **`###`** only nested under the relevant `##` (e.g. Read/Write under Endpoints). **Never skip a level** (`#` → `###` without `##` in between).

## Document template (use verbatim structure and headings)

The fenced blocks below follow the **heading hierarchy** rules in the quality bar (one `#`, then `##` for each main section, `###` only nested under the parent `##`).

```markdown
# Technical Exploration: [Feature/Component Name]

## Page and Routes
- **Overview:** [Brief 1–2 sentence summary of the feature/UX.]
- **Entry Point:** [File path to main entry component, e.g., react/FeaturePage/]
- **Layout:** [Description of shell, responsiveness, and interaction model.]
- **Routing Table:**

| Flow | Route | Wrapper Component |
| :--- | :--- | :--- |
| Create | [path] | [Component] |
| Edit | [path] | [Component] |
| Duplicate | [path] | [Component] |

## Fields & Model
- **Core Fields:** [List key data fields; specify if naming differs between form and API.]
- **Formatting Quirks:** [e.g., Color hex string handling, unit conversion, optional fields.]

## State & Logic
- **State Management:** [e.g., React Hook Form, Redux.]
- **Logic Workarounds:** [List specific "gotchas," patches, or compound checks (e.g., `isDirty` overrides).]
- **Behavioral Logic:** [Navigation blockers, unsaved-changes machinery, modal triggers.]

## Endpoints

### Read Endpoints
- **[Method] [Path]:** [Description/Purpose]
  // Sample Payload
  { "data": { ... } }

### Write Endpoints
- **[Method] [Path]:** [Purpose/Flow]
  // Request Example
  { "data": { ... } }
- **Notes:** [Specific quirks, e.g., multipart/form-data requirements, follow-up update calls.]

## Draft-state & Precedents
- **Draft Handling:** [Reference existing status models if applicable.]
- **Similar Patterns:** [Reference existing features that handle similar edge cases.]
```

Add optional appendix if useful (not required by template):

```markdown
## Tests & coverage (appendix)
- **Unit (PHP):** [paths]
- **Unit / component (JS):** [paths]
- **Integration / API:** [paths]
- **E2E:** [paths]

## References (appendix)
- [Links to designs, tickets, prior ADRs]

## Notes (optional)
- [Gotchas, grey areas, blockers, things to verify]
```

After the document body, a one-line **ADR readiness** note: what is still ambiguous for a future ADR, if anything.
