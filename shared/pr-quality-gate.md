# PR quality gate (shared)

Referenced by `/sdlc-ship`, `/ticket-ship`, `/ticket-build`, `/pull-request`, `/implement-ticket`, and `/split-to-prs`.

**Speed:** `workflow-speed.md` (parallel gates, batched confirmations, split inherit, Tiny/Small fast path).

## PR title format

Follow `pr-title-convention.md` for every opened PR (monolithic, slice, or stack): `<type>: <subject>` by default, or `<type>(<ID>): <subject>` only when an issue id already exists in the branch or user input.

## 1. No unnecessary unit tests

- Add tests only for acceptance-criteria behavior or real regression risk.
- Skip trivial assertions (existence-only, type-only, restating implementation).
- Avoid duplicate coverage of the same path across multiple test files.
- During build and ship review, consolidate or delete redundant tests.
- **Test files: no new comments** (scoped cleanup only; see `code-comment-rules.md`).

## 1b. Code comments (production + tests)

Follow `code-comment-rules.md`:

- **Test files:** no **new** comments; remove legacy comments **only inside test functions you edit**.
- **Issue IDs in code comments:** only on **`TODO` lines**, never in ordinary comments.

## 1c. Accessibility (UI changes)

When the branch touches user-facing UI (HTML, React, Vue, Svelte, CSS/templates), follow `a11y-gate.md` during build and review. Skip for backend-only diffs.

## 1d. i18n (user-visible copy)

When adding or changing user-visible copy in a localized repo, follow `i18n-gate.md`: match the existing translation wrappers and add translator context when English alone is ambiguous. Skip when the repository has no i18n layer.

## 2. Max 15 files per PR

- Count all branch changes: `git diff --name-only <default>` (includes tests, config, migrations).
- **Hard limit: 15 files per opened PR.** Never open one monolithic PR above this unless the user explicitly overrides it.
- **Build first, split later:** finish the entire feature on one integration branch through validation. Do not split mid-build to stay under 15 files.
- **Before splitting:** confirm end-to-end behavior works on the full branch and record a demo (if UI). Each UI-touching slice gets its own scoped demo when applicable.
- **Integration branch push is optional:** pushing it to `origin` is not required to slice (`split-to-prs` §3.5). The local integration branch is the source of truth for the mandatory `split-to-prs` §4f Split verification gate (every integration file must land in exactly one slice PR).
- **At ship:** if >15 files, skip opening one monolithic PR and hand off to `/split-to-prs`. Ordered chains default to sequential-draft PRs (`gh stack` is opt-in per `gh-stack.md`).

## 3. Pre-PR parity gate (§7f-pre)

Run one thorough review pass on the final branch diff before marking a PR ready (CI/checks, parallel read-only reviewers, parity checklist, optional draft PR external review).

**Triage:** self-verify grind + test-backed verification for behavior claims -> consolidated verified table -> Gate 1 (`Apply fixes?`) -> `commit-gate.md` (Gate 2) -> separate push confirmation -> max 2 fix rounds -> confirmation before marking ready.

Detail: `pr-parity-gate.md` + `review-gate.md`.

## 4. Optional PR body: alternatives considered

When the branch involved material trade-off decisions (API shape, algorithm, storage, naming), add an optional `#### Alternatives considered` subsection under `### Summary` with one short line per rejected option and why the chosen path won.

Skip when the choice was mechanical, single-path, or a pure fix. Never fabricate alternatives.

## 5. Demo section

### 5a. Attach media on create (`gh --attach`, gh >= 2.99.0)

GitHub CLI uploads local images and videos inline via repeatable `--attach` on `gh pr create`, `gh pr edit`, and `gh pr comment`.

**When the user wants a Demo section on PR create:**

1. **Auto-scan `~/Desktop`** (before asking) for recent screenshots/recordings:
   ```bash
   find ~/Desktop -maxdepth 1 -type f \( -iname '*.png' -o -iname '*.jpg' -o -iname '*.jpeg' -o -iname '*.gif' -o -iname '*.webp' -o -iname '*.svg' -o -iname '*.mp4' -o -iname '*.mov' -o -iname '*.webm' \) -newermt '-1 day' -print
   ```
   If none in the last day, take the 5 most recent by mtime.
2. **Confirm `Demo files`** (multi-select): offer scanned matches plus **Attach a different file in chat** and **Skip demo**. If the scan found nothing, ask for a file attachment directly.
3. **Resolve paths:** use the scanned absolute path, chat attachment path, or earlier session path. Verify each file exists (`test -f`).
4. **Alt text:** draft short alt text from PR context and show resolved filename + path + alt before creating the PR.
5. Under `### Demo`, reference each file: `![alt](./path.png)` (images) or a lone `![demo](./clip.mp4)` paragraph for video.
6. Pass `--attach './path#alt text'` per file on `gh pr create` (omit `#alt` for video).

```bash
gh pr create --repo <slug> --base <default> --head <branch> \
  --title "<title>" --body-file .git/PR_BODY.md \
  --attach './demo.png#UI after change' \
  [--attach './demo.mp4'] \
  [--draft]
```

Do not put bare `TBA` in `### Demo` when local media exists or `--attach` is available.

### 5b. Hands off on PR updates

When updating an existing PR description (`gh pr edit --body` / `--body-file`), **never modify `### Demo`** when it already contains images, screenshots, video embeds, or user-added media.

**Required workflow before any PR body update:**

1. Fetch current body: `gh pr view <num> --json body`.
2. Extract and save the full `### Demo` section verbatim (from heading through next `###` heading or EOF).
3. Edit only non-Demo sections (`Summary`, `Testing`, etc.).
4. Reassemble with the byte-identical `### Demo` block preserved.
