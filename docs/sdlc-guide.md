# Personal SDLC guide (`/sdlc-*`)

A lightweight, in-repo software development lifecycle built from scratch for personal, indie, and open-source projects.

No external wiki, no corporate triad, no Jira required. Specs, plans, and decisions live as plain versioned Markdown files right inside your repository under `docs/sdlc/`.

## Lifecycle

```mermaid
flowchart LR
  Init["/sdlc-init\n.sdlc/config.json"] --> Spec["/sdlc-spec\ndocs/sdlc/<id>/spec.md"]
  Spec --> Review["/sdlc-review\n(optional deep audit)"]
  Review --> Plan["/sdlc-plan\ndocs/sdlc/<id>/plan.md"]
  Plan --> Build["/sdlc-build\nslice + tests + verifier"]
  Build -->|next slice| Build
  Build --> Ship["/sdlc-ship\naudit + review + PR/merge"]
  Spec -.->|record| Dec["/sdlc-decision\ndecisions/YYYY-MM-DD-*.md"]
  Plan -.-> Dec
  Build -.-> Dec
  Status["/sdlc-status\ndashboard at any time"] -.-> Build
```

## Repository layout (created in your project)

```text
your-project/
├── .sdlc/
│   ├── config.json                 # stack test/lint/typecheck/build commands + workflow mode
│   └── scratchpad/                 # gitignored ephemeral per-session build state (Q1, Q2, active slice)
└── docs/
    └── sdlc/
        ├── README.md               # feature index table
        ├── decisions/              # optional repo-wide immutable decisions
        └── <feature-id>/
            ├── spec.md             # problem, goals, non-goals, testable AC-1..AC-N, open questions
            ├── plan.md             # pinned to spec version + git commit; ordered verifiable slices
            └── decisions/
                └── 2026-05-01-sqlite-over-postgres.md
```

## Commands

Start any command with just its short name (for example `/sdlc-spec`, `/sdlc-plan`, `/sdlc-review`, or `/sdlc-build`). Each skill uses the current conversation and branch context, asks only for missing details in plain language, and still accepts shorthand arguments (`status`, `brief`, `since`, `deep`, or a slice number) if you pass them. Choosing a feature or slice is never approval to write code, commit, or ship.

| Command | When to use | Output / effect |
| :--- | :--- | :--- |
| `/sdlc-init` | Once per personal repo (or when scripts change) | Detects test/lint/typecheck/build commands, writes `.sdlc/config.json`, adds `.sdlc/scratchpad/` ignore rule |
| `/sdlc-spec [feature or source]` | Starting or revising a feature | Codebase-aware interview (one topic per turn) -> `docs/sdlc/<id>/spec.md` with first-read Summary, UI state walkthroughs, and testable `AC-*` rules |
| `/sdlc-plan [feature]` | Ready to design implementation, revise slices, or update progress | Deep codebase read -> `docs/sdlc/<id>/plan.md` with an end-to-end architecture walkthrough, compact `AC coverage` index, and bottom-up slices |
| `/sdlc-review [feature] [doc]` | Before spending build tokens or sharing for review | Read-only 4-mode review: find gaps, one-screen Reviewer Brief (`brief`), changes since a prior commit/PR (`since`), or independent fresh-reader check (`deep`) |
| `/sdlc-build [feature]` | Executing the plan | Builds one slice at a time within its file boundary, runs tests, spawns a fresh read-only verifier, then runs `commit-gate.md` |
| `/sdlc-decision [feature\|repo]` | Locking a design or scope trade-off | Writes an immutable dated record under `decisions/` (uses `supersedes:` rather than editing history) |
| `/sdlc-status [feature]` | Returning to a project after days or weeks | Cross-feature table: stage, spec version, slice progress, open questions, branches/PRs, recommended next command |
| `/sdlc-ship [feature]` | All slices done | Audits every `AC-*`, settles build questions, runs build + review gates, updates docs to `shipped`, and optionally opens a PR (or hands off to `/split-to-prs` if >15 files) |

## Write for review (two reading depths)

Every spec and plan is structured for two reading depths in one file:

- **First read (`## Summary` / `## Approach`):** Lead with what changes, why, material exclusions, failure behavior, and open questions (never pad or truncate over word count). In UI specs, walk through each user action across pending, failure, and recovery states right inside the spec. In plans, trace one representative flow end to end (component handoffs and who handles critical failure) before listing slices.
- **Build detail:** Keep exact acceptance criteria, binding limits, compact `## AC coverage`, file boundaries, concrete `Pitfalls`, `Done when` outcomes, and `Verify` commands in the same artifact without narrating obvious edits in advance. Link directly to detail sections from the opening.

## Three workflow modes (`.sdlc/config.json`)

| Mode | Best for | Behavior |
| :--- | :--- | :--- |
| `branch-and-pr` (default) | Projects with GitHub PRs, CI, or collaborators | Guards default branch, enforces 15-file PR limit (or `/split-to-prs`), syncs default branch, opens PR after confirmation |
| `branch-only` | Solo repos where you want clean feature branches without PR ceremony | Guards default branch, runs all verification + review gates, prints or runs merge to default only on confirmation |
| `direct` | Tiny personal scripts or early prototypes | Allows working directly on default branch while keeping specs, plans, verifiers, and commit confirmation gates intact |

## Why the verifier and commit gate matter

1. **Plan-before-build stops 40-file drift:** pinning `plan.md` to `spec.md` version + HEAD commit catches stale assumptions immediately.
2. **Fresh read-only verification catches blind spots:** `/sdlc-build` and `/sdlc-review deep` pass only the artifacts and diff (never chat history) to a read-only verifier subagent, then grind every finding against actual code and tests.
3. **You stay in control of git:** no `/sdlc-*` command ever runs `git commit` or `git push` without showing the diff, proposing 3 commit subjects, and receiving explicit approval (`shared/commit-gate.md`).

## Pairing with the rest of the kit

- Need a deep repo-wide architecture record before building? Run `/technical-exploration`, then `/adr`.
- Need to run two features simultaneously? Run `/worktree-parallel`, then run `/sdlc-build` inside each worktree.
- Branch grew past 15 files during build? `/sdlc-ship` hands off cleanly to `/split-to-prs`.
