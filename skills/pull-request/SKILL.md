---
name: pull-request
description: >-
  Open a GitHub pull request with conventional title (type: subject), Summary/Testing/
  optional Demo template, 15-file size check, documented build gate, and gh --attach
  media support. Never force-pushes or creates a PR without explicit confirmation.
---

# Create pull request

Optional detail: `~/.agents/dev-agent-kit/docs/implement-ticket-reference.md` § ticket-ship (Phase 7f).

**Shared rules:** `~/.agents/dev-agent-kit/shared/harness-adapter.md`, `~/.agents/dev-agent-kit/shared/pr-quality-gate.md`, `~/.agents/dev-agent-kit/shared/pr-title-convention.md`, `~/.agents/dev-agent-kit/shared/pr-parity-gate.md`, `~/.agents/dev-agent-kit/shared/workflow-speed.md`, `~/.agents/dev-agent-kit/shared/build-gate.md`.

**Standalone `/pull-request` only.** `/ticket-ship` and `/sdlc-ship` run PR creation inline.

**PR body updates:** Follow `pr-quality-gate.md` §5b. Never modify `### Demo` when it already has screenshots, video, or user media.

## Steps

### 1. Detect (parallel)

```bash
gh repo view --json nameWithOwner,defaultBranchRef
git rev-parse --abbrev-ref HEAD
git status --short
git log -n 20 --oneline
gh pr list --head "$(git rev-parse --abbrev-ref HEAD)" --json number,url,state
```

**Halt when:**
- On the default branch
- A PR already exists for this branch (print its URL)
- Uncommitted work exists (ask before continuing)
- Diff exceeds 15 files (`git diff --name-only <default> | wc -l`) -> offer `/split-to-prs`

### 1b. Build gate

If the diff touches code the repository builds in CI, run the documented build commands (`build-gate.md`) before `gh pr create`.

### 2. Type and title prefix

Infer `type` from `git diff $(git merge-base HEAD <default>)..HEAD`. Trust the diff if a branch prefix disagrees.

Include `(<ID>)` only when `[A-Z]{2,}-\d+` or `#\d+` already exists in the branch name or user input. Do not ask for an id. Do not add a `### Ticket` section.

### 3. Push (separate confirmation)

- No upstream: confirm before `git push -u origin <branch>`.
- Ahead of `@{u}`: confirm before `git push`.
- In sync: continue. Never `--force`.

### 4. Title and body

Draft 3 title options (`pr-title-convention.md`) and the body in chat:

**Demo heuristic:** Default Yes when the diff changes user-facing UI; default No for libraries, APIs, CLI, tests, migrations, and config only. When No, omit `### Demo`.

When Yes, scan `~/Desktop` for recent screenshots/recordings (`pr-quality-gate.md` §5a), confirm `Demo files`, resolve paths, reference each as `![alt](./path)`, and pass `--attach './path#alt'` on `gh pr create` (omit `#alt` for video).

**Body template:**

```markdown
### Summary
- <bullets grounded in the diff using real symbols>

### Testing
- [ ] <unchecked step a reviewer can run>

### Demo
![<alt>](./<path>)
```

Use `- [ ]` unchecked checkboxes (never `- [x]`). Add `####` sub-headers only when there are >=7 summary bullets or >=6 testing steps.

### 5. Confirm and create

Show the full body in chat, then confirm `Open PR`: pick title (3 options) + **ready** | **draft** | **edit**.

```bash
gh pr create --repo <slug> --base <default> --head <branch> \
  --title "<title>" --body-file .git/PR_BODY.md \
  [--attach './<path>#<alt>']... \
  [--draft]
```

Print the PR URL. No unsolicited co-author or generated-with-AI trailers.
