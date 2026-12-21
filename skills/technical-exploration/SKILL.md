---
name: technical-exploration
description: >-
  Produces a markdown technical exploration document as the prerequisite to an ADR
  or major refactor. Covers routes, UI, backend/core modules, tests, API shapes and
  payloads, and gotchas grounded in the actual codebase.
---

# Technical exploration (pre-ADR)

## Purpose

An ADR records a **decision**. A technical exploration captures **what exists today** (entry points, data models, state flow, APIs, tests, and quirks) so the decision rests on verified facts rather than guesses.

## When invoked

1. If the user did not name the feature or area, ask once for the feature/component name and optional scope.
2. **Research the codebase** (never invent paths, symbols, or endpoints). Read actual files, route tables, schemas, and tests.
3. Emit one markdown document using the template below. Use `TBD` or `N/A` only when genuinely unknown after searching, and note what still needs verification.
4. Offer a default path such as `docs/explorations/technical-exploration-<slug>.md` (create `docs/explorations/` if missing and confirmed).

## Output quality bar

- Cite **concrete** file paths, symbols, and route strings. Link GitHub permalinks when helpful (`https://github.com/<owner>/<repo>/blob/<branch>/<path>#L<line>`).
- For APIs: method, path, notable query/body fields, and grounded response shapes.
- Call out real gotchas: feature flags, timezones, partial updates, retries, caching, idempotency.
- **Heading hierarchy:** exactly one `#` for the title, `##` for major sections, `###` only nested under `##`. Never skip heading levels. Avoid `---` horizontal rules between sections so the markdown pastes cleanly into external docs.

## Document template

```markdown
# Technical Exploration: [Feature or Component Name]

## Entry Points and Routes
- **Overview:** [1 to 2 sentence summary of what exists today.]
- **Entry Point:** [Main file or module path.]
- **Routing / Interface Table:**

| Flow | Route / Command | Handler / Component |
| :--- | :--- | :--- |
| Read | [path or CLI] | [symbol] |
| Write | [path or CLI] | [symbol] |

## Data Model and Fields
- **Core Entities:** [Tables, structs, or schemas; note if naming differs across layers.]
- **Formatting and Constraints:** [Serialization quirks, ordering, validation limits.]

## State and Logic
- **State Management:** [Stores, caches, persistence.]
- **Behavioral Logic & Gotchas:** [Known workarounds, invariants, race conditions.]

## Interfaces and Endpoints

### Read Paths
- **[Method / Function] [Path]:** [Purpose and sample shape if grounded in code.]

### Write Paths
- **[Method / Function] [Path]:** [Purpose, side effects, idempotency notes.]

## Existing Precedents
- **Similar Patterns:** [Sibling modules solving analogous problems.]

## Tests and Coverage
- **Unit / Component:** [paths and runner command]
- **Integration / E2E:** [paths and runner command]

## References
- [Links to issues, specs, or prior ADRs]
```

End with a one-line **ADR readiness** note naming anything still ambiguous before drafting an ADR.
