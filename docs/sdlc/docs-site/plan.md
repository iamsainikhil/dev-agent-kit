---
feature: "docs-site"
title: "Starlight documentation site"
status: "building"
version: 3
planned_against:
  spec_version: 2
  commit: "de7f8a3"
updated: "2026-12-24"
---

# Plan: Starlight documentation site

> Contract: derived from [`spec.md`](./spec.md) v2 at commit `de7f8a3`. Keep slices small and verifiable.

## Approach

Two decisions shape the slice list, and both need a flag up front. First, Q1 is answered: skill and gate pages render the full source body below a summary block, so search covers the full text. Generated pages are `.md`, not `.mdx`, because source bodies contain `{...}` and `<...>` that MDX would parse as code. Second, deploying to GitHub Pages needs a one-time repository setting (Pages source set to GitHub Actions) that no code in this repo can flip; Slice 3 lists it as a manual verification step.

Design choice: a build-time generator script owns catalog pages, instead of Astro content collections reaching outside the site root. Starlight gives search, sidebar, and theming for free, which removes the custom web app cost discussed before planning. The trade-off is one small script to maintain, in exchange for a single tested path that parses frontmatter, reads catalog groups, rewrites `~/.agents/...` references into site links, and fails the build on malformed source. The validator already proves these file shapes, so the generator mirrors proven behavior.

One representative flow, end to end: a maintainer edits the description in `commands/commit.md`. On `npm --prefix site run build`, the generator reads `commands/commit.md`, `skills/commit/SKILL.md`, `shared/*.md`, and the group tables in `docs/commands-catalog.md`. It writes a command page under the generated docs tree, resolves the `~/.agents/skills/commit/SKILL.md` reference to the internal skill page, and records the shared gates the skill names. Astro then builds static HTML, Pagefind indexes the output, and the Pages workflow publishes the result. Critical failure handling sits at generation: missing frontmatter or a dangling reference exits nonzero, the workflow fails before deploy, and the live site keeps serving the previous build unchanged.

## Codebase anchors

- `commands/*.md` (28 files): slash-command routers. Frontmatter carries `description` on all 28 and `argument-hint` on parameterized commands. Bodies mostly point at `~/.agents/skills/<name>/SKILL.md`.
- `skills/*/SKILL.md` (26 skills): frontmatter `name` and `description` on every skill. Supporting files exist in a few folders, for example `skills/jira-ticket/scripts/` and `skills/sdlc-build/references/`.
- `shared/*.md` (14 gates plus `README.md`): harness-agnostic rules, indexed by the table in `shared/README.md`.
- `docs/commands-catalog.md`: the five command groups with command, backing skill, and use-when columns. This is the grouping source for AC-5 and the `find-skills` external exception for AC-1.
- `docs/sdlc-guide.md` and `docs/PERSONAL_AI_WORKFLOWS.md`: guide content for AC-7, including mermaid diagrams.
- `scripts/validate-skills.py`: parses frontmatter with `parse_frontmatter` and extracts references with the `REF_SKILL_RE`, `REF_SHARED_RE`, `REF_TMPL_RE`, and `REF_DOC_RE` patterns near the top of the file. The generator mirrors these shapes.
- `INSTALL.md` and `README.md`: install instructions and kit overview that the home and install pages summarize.
- `.sdlc/config.json`: workflow `branch-and-pr`, `maxPrFiles` 15, `test` command already set to the validator. Site build and dev commands are added to this config in Slice 3.

## AC coverage

| Criterion | Slice | Notes |
| :--- | :--- | :--- |
| `AC-1` | Slice 1 | Command pages generated from `commands/` plus catalog groups |
| `AC-2` | Slice 1 | Full source body below a summary block, per Q1 |
| `AC-3` | Slice 1 | Shared gate pages generated from `shared/` |
| `AC-4` | Slice 1 | Pagefind index produced by the same build; spot-checked in Slice 3 |
| `AC-5` | Slice 1 | Grouped index from `docs/commands-catalog.md`; interactive filter lands in Slice 3 |
| `AC-6` | Slice 1 | Generator runs in the site build; no hand-written catalog pages |
| `AC-7` | Slice 2 | Guides imported with rendered mermaid |
| `AC-8` | Slice 3 | GitHub Pages workflow under `/dev-agent-kit/` |
| `AC-9` | Slices 1 and 2 | Reference rewriting in the generator, guide paths in Slice 2 |
| `AC-10` | Slice 3 | Validator pass recorded; installer untouched in every slice |

## Slices

### Slice 1: Scaffold Starlight and generate catalog pages

- **Goal:** `site/` builds with Astro Starlight, and the roster pages for all 28 commands, 26 skills, and 14 shared gates exist as generated content with working cross-links and search indexing.
- **Covers:** `AC-1`, `AC-2`, `AC-3`, `AC-4`, `AC-5`, `AC-6`, `AC-9`
- **Files:**
  - `site/package.json` (create, scaffold output plus generator dependency)
  - `site/package-lock.json` (create, scaffold output)
  - `site/astro.config.mjs` (create, Starlight integration with `base: '/dev-agent-kit/'`)
  - `site/tsconfig.json` (create, scaffold output)
  - `site/src/content.config.ts` (create, docs collection wiring)
  - `site/src/content/docs/index.mdx` (create, home page with install snippet and grouped entries)
  - `site/scripts/generate-content.mjs` (create, reads repo-root `commands/`, `skills/`, `shared/`, and `docs/commands-catalog.md`; writes generated command, skill, and shared pages; rewrites `~/.agents/...` references to site links)
  - `site/src/content/docs/commands/*.md` and `commands.md` (generated, gitignored, regenerated on every build)
  - `site/src/content/docs/skills/*.md` and `skills.md` (generated, gitignored)
  - `site/src/content/docs/shared/*.md` and `shared.md` (generated, gitignored)
  - `site/src/generated/catalog.json` (generated, gitignored, command groups for the home page and the Slice 3 finder)
  - `site/scripts/generate-content.test.mjs` (create, rewriting and build-failure tests)
  - `site/.npmrc` (create, public npm registry)
  - `site/public/favicon.svg` (create, terminal-prompt mark)
  - `site/src/astro.config.mjs`, `site/src/env.d.ts`, `site/.astro/types.d.ts` (delete, leftovers from the placeholder scaffold)
  - `commands/{implement-ticket,ticket-plan,ticket-build,ticket-ship}.md` (modify, quote descriptions that were invalid YAML)
  - `.gitignore` (modify, ignore `site/node_modules/`, `site/dist/`, and the generated docs folders)
- **Pitfalls:**
  - Astro glob content collections reaching outside the site root pull in Vite filesystem constraints and a second frontmatter dialect. The generator keeps one path; do not wire `commands/` or `skills/` as collection sources directly.
  - Frontmatter descriptions use YAML folded scalars. Parse with a real YAML frontmatter parser added as a site dev dependency, not a hand-rolled line splitter.
  - Generated pages must stay out of git. If they are committed, the next source edit drifts from the rendered page and AC-6 fails silently.
  - `find-skills` has no backing skill in this repo. The generator links it to `https://skills.sh/` per the catalog instead of emitting a dead internal link.
- **Done when:**
  - `npm --prefix site run build` succeeds and the generated folders hold 28 command pages, 26 skill pages, and 14 shared pages.
  - A command page for `/commit` shows the source description and links to the `commit` skill page, which links onward to its shared gates.
  - The build output contains a Pagefind index directory.
- **Verify:**
  - `npm --prefix site test`
  - `npm --prefix site run build`
  - `find site/src/content/docs/commands -name '*.md' | wc -l` (expect 28)
  - `find site/src/content/docs/skills -name '*.md' | wc -l` (expect 26)
  - `find site/src/content/docs/shared -name '*.md' | wc -l` (expect 14)
  - `python3 scripts/validate-skills.py`

### Slice 2: Import guides with rendered diagrams

- **Goal:** The SDLC guide, the personal workflows doc, and install instructions render as navigable site pages, with mermaid diagrams drawn rather than fenced.
- **Covers:** `AC-7`, `AC-9`
- **Files:**
  - `site/scripts/generate-content.mjs` (modify, add guide import and reference rewriting for `docs/` pages)
  - `site/package.json`, `site/package-lock.json` (modify, add `beautiful-mermaid`, which renders SVG in Node at build time without a browser)
  - `site/scripts/generate-content.test.mjs` (modify, guide, diagram, and failure tests)
  - `.gitignore` (modify, ignore the generated guide and install pages)
  - `site/astro.config.mjs` (modify, register sidebar guide entries)
  - `site/src/content/docs/guides/*.md` (generated, gitignored, built from `docs/sdlc-guide.md` and `docs/PERSONAL_AI_WORKFLOWS.md`)
  - `site/src/content/docs/install.md` (generated, gitignored, built from `INSTALL.md`; installed home-directory paths stay because they describe what the installer changes)
  - `docs/sdlc-guide.md` (modify, label the spec-to-decision edge so the renderer routes it clear of other nodes)
- **Pitfalls:**
  - Starlight renders fenced mermaid as code, so the generator replaces each fence with inline SVG and fails the build if a diagram is invalid or loses an edge. Confirm the rendered SVG or diagram markup in built HTML before calling this slice done; a green build alone proves nothing here.
  - Guide bodies contain relative repo links and `~/.agents/...` references. The import step rewrites repo-relative links to site routes and converts harness-local references, per AC-9. The install page keeps installed paths.
  - `docs/implement-ticket-reference.md` stays out of the site in v1 per Q4. Do not widen this slice to import it.
- **Done when:**
  - The SDLC guide page in the built site shows the lifecycle diagram as rendered markup and links each `sdlc-*` command name to its command page.
  - The install page shows the clone-and-install flow for Claude Code and OpenCode without raw home-directory instruction lines as navigation.
- **Verify:**
  - `npm --prefix site test`
  - `npm --prefix site run build`
  - `grep -l "mermaid" site/dist/guides/sdlc-guide/index.html` (diagram marker emitted by the chosen integration)
  - `! grep -rq '```mermaid' site/dist/guides/` (no raw mermaid fence ships as visible code)
  - `python3 scripts/validate-skills.py`

### Slice 3: Command finder polish and GitHub Pages deploy

- **Goal:** The home page gains an interactive, keyboard-operable command finder with group filtering, the site deploys through GitHub Actions to Pages, and repo docs point at the site.
- **Covers:** `AC-5`, `AC-8`, `AC-10`
- **Files:**
  - `site/src/components/CommandFinder.astro` (create, group filter chips over the generated command manifest)
  - `site/src/content/docs/index.mdx` (modify, mount the finder)
  - `.github/workflows/pages.yml` (create, `npm ci`, build, `actions/deploy-pages`)
  - `README.md` (modify, one-line pointer to the documentation site near the top)
  - `.sdlc/config.json` (modify, set `build` to `npm --prefix site run build` and `dev` to `npm --prefix site run dev`)
  - `site/scripts/generate-content.mjs` (modify only if the finder manifest needs a field the Slice 1 output lacks)
- **Pitfalls:**
  - The workflow Node version must satisfy the Astro version the scaffold installs. Read the scaffold `engines` field at build time and pin the workflow to match, rather than guessing an LTS number in the plan.
  - Base path mistakes break assets only on the deployed site, not in a local build. Check built HTML asset URLs carry the `/dev-agent-kit/` prefix before merging.
  - The finder is a progressive enhancement. With scripts disabled, the grouped static lists from Slice 1 must still let a visitor reach every command page.
  - Custom component work follows `shared/a11y-gate.md`: real buttons, visible focus, accessible names, and results announced in text.
- **Done when:**
  - A push-shaped local run of the workflow steps succeeds: clean install, build, Pagefind index present, asset URLs carry the base path.
  - Filtering by the personal SDLC group narrows the finder to the eight `sdlc-*` commands.
  - The validator passes and `.sdlc/config.json` records the site build and dev commands.
- **Verify:**
  - `npm --prefix site run build`
  - `test -d site/dist/pagefind`
  - `python3 scripts/validate-skills.py`
  - Workflow file reviewed line by line against the Pages action inputs, since no local runner exists in this repo yet

## Risks and assumptions

| Item | Type | Mitigation or fallback |
| :--- | :--- | :--- |
| Q3 grouping source: catalog tables versus new frontmatter field | assumption | Generator parses `docs/commands-catalog.md`. A malformed table fails the build instead of dropping a command, and the 28-page count check in Slice 1 catches silent loss. |
| Mermaid integration quality varies across Starlight versions | risk | Slice 2 verifies rendered markup in built HTML. Worst case the diagram becomes a static SVG exported from the same source, with the mermaid source retained in `docs/`. |
| GitHub Pages source setting is manual, outside the repo | risk | Slice 3 verification lists the one-time setting step. The workflow merges safely before the setting flips; deploys start working once it is set to GitHub Actions. |
| Astro scaffold version drift between planning and build | risk | Slice 1 pins whatever the scaffold installs that day and records Node requirements from its own metadata. The plan names file roles, not versions. |
| Generated content committed by habit breaks AC-6 | risk | `.gitignore` excludes generated folders in Slice 1, and the count checks prove regeneration from sources. |

## Manual and UI verification

- [ ] Keyboard-only flow: tab to search, run a query, open a result, and confirm visible focus at every step.
- [ ] Command finder with scripts disabled still exposes every command through static grouped lists.
- [ ] Group filter narrows to the eight personal SDLC commands and back to all 28.
- [ ] Command page for `/sdlc-plan` links to the `sdlc-plan` skill page and to `docs/sdlc/` outputs named in the skill.
- [ ] Built HTML asset URLs carry `/dev-agent-kit/` and pages load styled from that path.
- [ ] Repository Pages source is set to GitHub Actions (one-time manual setting, then the workflow deploys on push to `main`).
- [ ] Mobile viewport: home finder and guide tables remain readable without horizontal scrolling of the page body.

## Progress

| Slice | Title | Status | Commit / PR |
| :--- | :--- | :--- | :--- |
| 1 | Scaffold Starlight and generate catalog pages | done | [#1](https://github.com/iamsainikhil/dev-agent-kit/pull/1) |
| 2 | Import guides with rendered diagrams | done | branch `docs-site-guides` |
| 3 | Command finder polish and GitHub Pages deploy | todo | - |
