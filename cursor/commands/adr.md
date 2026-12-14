# Create ADR (Architecture Decision Record)

Draft an ADR from the **project name**, optional **Figma** (or screenshots when the design file is stale), and an optional **requirements** note. For large migrations, include **Scope**, **Current State**, nested **Architecture**, **Alternatives**, and **Open Items**.

Read and follow: `~/.cursor/skills/adr-authoring/SKILL.md` (from this repo: [`cursor/skills/adr-authoring/SKILL.md`](../skills/adr-authoring/SKILL.md)).

If the repository already has an ADR under `docs/adr/`, match that depth. Otherwise use the skill template.

Default file output: `docs/adr/adr-<slug>.md`. Publish a Google Doc only after the user confirms.

In the markdown file, do **not** use `---` horizontal rules between sections. Use one `#` for the title, `##` for major sections, and `###` only under a `##`.
