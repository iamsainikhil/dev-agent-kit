---
feature: "docs-site"
title: "Starlight documentation site"
status: "building"
version: 3
created: "2026-12-23"
updated: "2026-12-24"
sources: ["conversation"]
open_questions: ["Q3", "Q4"]
---

# Spec: Starlight documentation site

## Summary

Build a static documentation site for dev-agent-kit with Astro Starlight, generated at build time from the markdown files already in this repository. A visitor can search and browse every command, skill, and shared gate, follow the command-to-skill chain, and read the SDLC and workflow guides as rendered pages. Repo markdown stays the single source of truth. Material exclusions: no backend, database, accounts, CMS, or in-browser editing (see `## Non-goals`). Q1 and Q2 are answered; open choices Q3 and Q4 below carry safe interim assumptions that planning and build can proceed against.

## Problem

The kit now spans 28 commands, 26 skills, and 14 shared gates, documented through the README, `INSTALL.md`, `docs/commands-catalog.md`, and per-folder README files. Finding the right command for a situation means scanning long tables on GitHub. Command, skill, and gate pages are not individually linkable in a readable form, cross-references such as `~/.agents/skills/<name>/SKILL.md` only make sense inside a harness, and the SDLC lifecycle diagram lives inside README prose. If nothing changes, every new command or skill makes discovery harder and the catalog tables drift further from the source files.

## Goals

- Every command, skill, and shared gate gets a readable page with a stable URL.
- Full-text search across all pages, including guide content.
- Commands grouped by situation (personal SDLC, Git and pull requests, architecture and docs, workspace, tracker pipeline) so a visitor starts from the problem, not the file name.
- Pages generated from `commands/`, `skills/`, `shared/`, and `docs/` at build time. No hand-maintained duplicate catalog in the site.
- Site deployed as static files from the default branch, at `iamsainikhil.com/dev-agent-kit`.

## Non-goals

- No backend, database, authentication, analytics, or comment system.
- No editing of commands, skills, or gates from the browser. The site presents the kit; the repo remains where work happens.
- No multi-version documentation. The site documents the current default branch.
- No translation of content into other languages for v1.
- No change to install targets, `install.sh` behavior, or harness paths on a user machine.
- No replacement of the README. The README gains a short pointer to the site and stays useful on its own.

## Behavior and user flow

1. **Arrive and orient.** The home page states what the kit is in one or two sentences, gives a copyable clone-and-install snippet, and routes the three common entries: start the personal SDLC, pick a command for a situation, browse all commands and skills.
2. **Search.** The visitor types a query in the site search. Matching command, skill, gate, and guide pages appear with title and excerpt. Pagefind loads its index in fragments, so a slow connection delays results rather than blocking the page. A query with no matches shows the default empty state and the visitor can clear the query and continue through navigation. Unresolved choice: none for search mechanics; Starlight provides this by default.
3. **Pick a command by situation.** The visitor scans grouped command lists (SDLC, Git and pull requests, architecture and docs, workspace, tracker pipeline) or filters them, opens a command page, and sees its description, argument hint when present, the backing skill, and the full source on GitHub.
4. **Follow the chain.** From a command page the visitor opens the backing skill page, then the shared gates that skill references. Each hop is a normal link. References to `~/.agents/...` paths in source files render as site links or are trimmed where they only describe local harness wiring (see Q1 interim assumption and AC-9).
5. **Read a guide.** The visitor opens the SDLC guide or workflow guide from the sidebar, reads rendered diagrams and tables, and jumps to the commands named in the guide. A guide diagram that fails to render shows raw mermaid source; the build gate in the plan treats that as a defect, not a cosmetic issue.
6. **Build and deploy (maintainer flow).** A maintainer edits a source markdown file in the repo, runs the site build locally or pushes to `main`. The generator rebuilds every catalog page from current sources, Astro builds the static site, Pagefind indexes the output, and Vercel publishes it. If tests, generation, or build fail, the deployment fails and the previously published site stays live unchanged.

## Acceptance criteria

- **AC-1:** Each of the 28 commands in `commands/` has a page listing its frontmatter description, its `argument-hint` when the source defines one, and a working link to its backing skill page (the external `find-skills` command links to skills.sh instead).
- **AC-2:** Each of the 26 skills in `skills/` has a page with its frontmatter description and, where the skill folder contains supporting files (scripts, references, templates), a list of those files.
- **AC-3:** Each of the 14 files in `shared/` (excluding `shared/README.md`) has a page reachable from the site navigation.
- **AC-4:** Site search returns the relevant command, skill, gate, or guide page for queries such as `commit gate`, `sdlc-plan`, and `split to prs`, using the index produced at build time.
- **AC-5:** The home or commands index groups commands under the five catalog groups (personal SDLC, Git and pull requests, architecture and documentation, workspace and discovery, tracker pipeline) and a visitor can narrow the list by group without editing any file.
- **AC-6:** Catalog pages are generated from `commands/`, `skills/`, `shared/`, `docs/commands-catalog.md`, and `docs/` guides during the site build. Changing a command description in `commands/` and rebuilding changes the rendered page, with no manual edit under the site source tree.
- **AC-7:** The SDLC guide and the personal workflows guide are reachable from the site navigation, and their mermaid diagrams render as diagrams in the built HTML, not as fenced code blocks.
- **AC-8:** Pushing to `main` triggers a Vercel deployment that builds the site and serves it under the `/dev-agent-kit` base path, with CSS and script assets loading correctly at that path. The site is reachable at `iamsainikhil.com/dev-agent-kit` through a rewrite in the portfolio app.
- **AC-9:** Rendered pages do not present raw `~/.agents/...` instruction lines as the primary navigation path. Harness-local references become internal site links or source links. The install page keeps installed home-directory paths, because they state which files the installer creates or edits.
- **AC-10:** `python3 scripts/validate-skills.py` still passes, and installer behavior is unchanged: `./scripts/install.sh` still installs the same targets and flags as before the site existed.

## Edge cases and failure modes

- A command or skill file missing frontmatter description fails the validator today. The site generator must also fail the build loudly in that case rather than publish a page with an empty description.
- A body reference to a skill or gate that does not exist fails validation today. The generator maps references through the same names and must not invent pages for missing targets.
- Search index loading fails or returns nothing on a poor connection. The visitor still has sidebar navigation and grouped indexes as the fallback path.
- The site isn't public until the repository is imported as a Vercel project and the portfolio app forwards `/dev-agent-kit` to it. Both are one-time manual steps recorded in the plan verification list.
- A source file with YAML frontmatter shapes the generator does not parse (for example a new folded field) must surface as a build error, not a silently truncated description.

## Constraints

- Static hosting only: a Vercel project that serves the `/dev-agent-kit` base path. No server runtime. The portfolio app removes trailing slashes, so site URLs don't use them.
- Repo markdown remains the source of truth. The site tree holds build configuration, templates, and the generator, not duplicate content.
- `scripts/validate-skills.py` hygiene rules apply to anything written into the repo, including site source files that duplicate prose.
- Build slices stay within the kit limit of 15 files per PR slice (`branch-and-pr`, `maxPrFiles: 15`), with generated output excluded from the count.
- Accessibility follows the Starlight defaults plus the kit a11y gate for any custom component: semantic landmarks, visible focus, keyboard-operable search and filters, accessible names on controls.

## Open questions

| ID | Question | Impact | Interim assumption |
| :--- | :--- | :--- | :--- |
| Q1 | Do skill and gate pages render the full source body, or a summary with a link to the full source on GitHub? | AC-2, AC-3, AC-4 search depth | Answered 2026-12-24: full body content is rendered in the generated page, below summary and reference links. |
| Q2 | Is a custom domain wanted for v1? | AC-8 URL and workflow config | Answered 2026-12-24: yes, `iamsainikhil.com/dev-agent-kit`, hosted on Vercel. See [the decision](decisions/2026-12-24-host-on-vercel.md). |
| Q3 | Should command groups come from a new `category` frontmatter field or from the existing catalog groupings? | AC-5, generator complexity | Parse the group tables in `docs/commands-catalog.md` at build time. No source schema change in v1. |
| Q4 | Does the deep tracker reference (`docs/implement-ticket-reference.md`, 365 lines) become a site guide page in v1? | AC-7 scope | No. Guides in v1 are the SDLC guide, the personal workflows doc, and install instructions. The tracker reference stays a repo document linked from the tracker pipeline pages. |

## Notes for planning

- `scripts/validate-skills.py` already parses frontmatter (`parse_frontmatter`) and extracts skill, shared, template, and doc references with regexes at the top of the file. The generator can mirror that proven parsing rather than invent a second dialect.
- Catalog groups already exist as tables in `docs/commands-catalog.md` with command, skill, and use-when columns. AC-1 and AC-3 groupings and the `find-skills` external exception come from there.
- Command frontmatter today carries `description` on all 28 commands and `argument-hint` on parameterized ones such as `sdlc-build`.
- Astro content collections with glob loaders pointing outside the site root are the alternative to a generator script. The plan evaluates that trade-off; the generator keeps one tested code path for reference rewriting.
- Local toolchain present for planning: Node `v23.11.0`, npm `10.9.2`. No root `package.json` exists yet, so the site gets its own package under `site/`.
