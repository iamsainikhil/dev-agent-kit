# Create pull request

Optional detail: `~/.claude/docs/implement-ticket-reference.md` § ticket-ship (Phase 7f)

Create-only pull request with a generic body. **Standalone `/pull-request` only.** `/ticket-ship` has inline 7f (do not load this file).

**Quality gates:** `pr-quality-gate.md` · `pr-title-convention.md` · `pr-parity-gate.md` (§7f-pre) · `workflow-speed.md` · `build-gate.md`. At most 15 files. Run §7f-pre before a ready pull request. No unnecessary tests.

**PR body updates:** `pr-quality-gate.md` §5b. Never modify `### Demo` when it has screenshots, video, or other media the user added.

## Steps

### 1. Detect (parallel)

`gh repo view --json nameWithOwner,defaultBranchRef` · `git rev-parse --abbrev-ref HEAD` · `git status -short` · `git log -n 20 --oneline` · `gh pr list --head "$(git rev-parse --abbrev-ref HEAD)" --json number,url,state`

**Halt:** on the default branch | a pull request already exists (print the URL) | uncommitted work (ask before continuing) | more than 15 files in one pull request | §7f-pre not done unless the user skipped it.

### 1b. Build gate

If the diff touches code the project's CI builds, follow `build-gate.md` before `gh pr create`.

### 2. Type

Type: infer from `git diff $(git merge-base HEAD <default>)..HEAD`. If a branch prefix disagrees with the diff, trust the diff.

An id in the title is optional. Include `(<ID>)` only when `[A-Z]{2,}-\d+` is already in the branch name or the user supplied it. Do not ask for one. Do not add a `### Ticket` section.

### 3. Push

No upstream: AskQuestion, then `git push -u origin <branch>`. Ahead of `@{u}`: ask before push. In sync: continue. No `--force`.

### 4. Title

Follow `pr-title-convention.md`. Propose 3 subjects with the same prefix (`<type>: ` or `<type>(<ID>): ` when an id is already known). Combine title, demo yes/no, and draft or ready in one AskQuestion.

### 5. Body

**5a Demo.** Default Yes when the diff changes UI (components, styles, templates, images). Default No for libraries, APIs, tests, migrations, and config only. No means omit `### Demo`.

When Yes: scan `~/Desktop` for recent screenshots or recordings, then AskQuestion `Demo files`. Resolve a path. Do not ask the user to type a path. Under `### Demo`, add `![alt](./path)`. On create, pass `--attach './path#alt'`.

**5b Template.** Keep URLs as `[text](URL)`.

```markdown
### Summary
- <bullets from the diff, real symbols only>

### Testing
- [ ] <unchecked step a reviewer can run>

### Demo
![<alt>](./<path>)
```

Omit `### Demo` when the user chose No. Do not add a ticket heading.

Testing steps use `- [ ]` or plain `-`. Never pre-check a box.

Use `####` groups only when there are at least 7 change bullets or 6 test steps. Short pull requests stay flat.

### 6. Review

Show the body in chat. AskQuestion `Open PR`: draft | ready | edit. If Demo is Yes and no file is resolved yet, AskQuestion `Demo files` first.

### 7. Create

```bash
gh pr create --repo <slug> --base <default> --head <branch> --title "<title>" --body-file .git/PR_BODY.md \
  [--attach './<path>#<alt>']... \
  [--draft]
```

Print the URL. No co-author or generated-with-AI trailers.

## Constraints

No force-push. No invented tickets, flags, or paths. Use the repository default branch unless the user names another.
