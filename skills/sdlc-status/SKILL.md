---
name: sdlc-status
description: >-
  Show a read-only dashboard of all personal SDLC features under docs/sdlc/ (stage,
  spec version, plan slice progress, open questions, git branch and PR state) and
  recommend the clearest next /sdlc-* command. Start with /sdlc-status or pass a
  feature name.
argument-hint: "[feature]"
---

# /sdlc-status

Give a crisp, accurate snapshot of where personal project features stand and what to run next.

**Shared rules:** `~/.agents/dev-agent-kit/shared/harness-adapter.md`, `~/.agents/dev-agent-kit/shared/writing-style.md`, `~/.agents/dev-agent-kit/shared/commit-gate.md`.

## Invocation

- `/sdlc-status`: show all features in `<docsDir>/` without asking for arguments.
- `/sdlc-status <feature>`: show a detailed snapshot for one feature (accepts title or folder ID).
- Conversational status updates (or shortcuts like `pause`, `resume`, `shipped`): propose the exact status edit and confirm before writing files. Simply asking where things stand stays strictly read-only.

## Step 1: Collect state (parallel, read-only)

1. Read `.sdlc/config.json` (fallback `docsDir = docs/sdlc`, `scratchpadDir = .sdlc/scratchpad`).
2. List feature directories under `<docsDir>/` (skip `decisions/` and `README.md`).
3. For each feature, read:
   - `spec.md` frontmatter (`title`, `status`, `version`, `open_questions`)
   - `plan.md` frontmatter (`version`, `planned_against`) and `## Progress` table (count `done` / total slices)
   - `decisions/*.md` count
   - `<scratchpadDir>/<feature-id>/build-state.md` (if present, note in-flight slice and open build questions)
4. Run lightweight git/PR checks:
   - `git branch --show-current` and `git branch --list`
   - `git worktree list`
   - If `gh` is installed and authenticated (`gh auth status >/dev/null 2>&1`): `gh pr list --state open --limit 30 --json number,title,headRefName,url,isDraft`

## Step 2: Render dashboard

### All features (`/sdlc-status`)

Print one scannable table:

```markdown
| Feature | Stage | Spec | Plan slices | Open Qs | Branch / PR | Next step |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `dark-mode` | building | v2 | 2/3 done | 1 | `dark-mode` (#14) | `/sdlc-build dark-mode 3` |
| `csv-export` | spec | v1 | none | 0 | - | `/sdlc-plan csv-export` |
```

Flag any mismatch plainly in one line below the table (for example: `plan.md` pinned to spec v1 while `spec.md` is v2, or feature status still says `spec` though 2/3 slices are `done`).

### Single feature (`/sdlc-status <feature-id>`)

Show:
- Feature title, stage, spec version, plan version + pinned spec version/commit
- Slice progress table verbatim
- Unresolved open questions from `spec.md` and `<scratchpadDir>/<feature-id>/build-state.md`
- Recorded decisions (`decisions/*.md`)
- Active branch/worktree/PR
- One concrete recommended command to run next

## Step 3: Status transition (only when explicitly requested)

If invoked with `pause`, `resume`, or `shipped`:
1. Show the exact status edit (`spec.md` frontmatter `status` + `<docsDir>/README.md` row).
2. Confirm before writing files.
3. Never auto-commit (follow `commit-gate.md` only if asked to commit).
