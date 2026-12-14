# Create ADR (Architecture Decision Record)
/title: Create ADR (Architecture Decision Record)
/visibility: private

Draft an ADR from the **project name**, optional **Figma** (or screenshots when the design file is stale), and an optional **requirements** note. For large migrations, include **Scope**, **Current State**, nested **Architecture**, **Alternatives**, and **Open Items**.

Read and follow: `~/.cursor/skills/adr-authoring/SKILL.md` (from this bundle: `cursor/skills/adr-authoring/SKILL.md`).

If the repository already has an ADR under `docs/adr/`, match that depth. Otherwise use the skill template.

Default: write `docs/adr/adr-<slug>.md`. Publish a Google Doc only after the user confirms.

In the markdown file, do **not** use `---`, `***`, `___`, `<hr>`, or any other horizontal rule. Use one `#` for the title, `##` for major sections, and `###` only under a `##`.
