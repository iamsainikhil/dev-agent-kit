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
  Spec -.-> Dec["/sdlc-decision\ndecisions/YYYY-MM-DD-*.md"]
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

| Command | When to use | Output / effect |
| :--- | :--- | :--- |
| `/sdlc-init` | Once per personal repo (or when scripts change) | Detects test/lint/typecheck/build commands, writes `.sdlc/config.json`, adds `.sdlc/scratchpad/` ignore rule |
| `/sdlc-spec [id] [idea / #issue / file]` | Starting or revising a feature | Codebase-aware interview (one topic per turn) -> `docs/sdlc/<id>/spec.md` with testable `AC-*` rules |
| `/sdlc-plan <id> [status]` | Ready to design implementation (or sync progress) | Deep codebase read -> `docs/sdlc/<id>/plan.md` with bottom-up slices, exact files, and verify commands |
| `/sdlc-review <id> [spec\|plan\|all] [deep]` | Before spending build tokens | Read-only audit for vague criteria, missing edge cases, scope drift, or fake file paths (`deep` runs a fresh read-only subagent) |
| `/sdlc-build <id> [slice]` | Executing the plan | Builds one slice at a time within its file boundary, runs tests, spawns a fresh read-only verifier, then runs `commit-gate.md` |
| `/sdlc-decision [id\|repo] [summary]` | Locking a design or scope trade-off | Writes an immutable dated record under `decisions/` (uses `supersedes:` rather than editing history) |
| `/sdlc-status [id] [pause\|resume\|shipped]` | Returning to a project after days or weeks | Cross-feature table: stage, spec version, slice progress, open questions, branches/PRs, recommended next command |
| `/sdlc-ship <id>` | All slices done | Audits every `AC-*`, settles build questions, runs build + review gates, updates docs to `shipped`, and optionally opens a PR (or hands off to `/split-to-prs` if >15 files) |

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
