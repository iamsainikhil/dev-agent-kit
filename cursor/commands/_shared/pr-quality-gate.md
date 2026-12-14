# PR quality gate (shared)

Referenced by **`/ticket-ship`**, **`/ticket-build`**, **`/pull-request`**, **`/implement-ticket`**, **`/split-to-prs`**.

**Speed:** **`workflow-speed.md`** — parallel gates · batch AskQuestions · split inherit · Tiny/Small fast path.

## PR title format (CI — required)

Follow **`pr-title-convention.md`** for every opened PR (monolithic, slice, or stack). CI rejects titles that do not match `<type>(<JIRA-ISSUE>): <subject>`.

## 1. No unnecessary unit tests

- Add tests only for acceptance-criteria behavior or real regression risk.
- Skip trivial assertions (existence-only, type-only, restating implementation).
- No duplicate coverage of the same path across multiple test files.
- During **`/ticket-build` §6** and ship review: consolidate or delete redundant tests.
- PHP component tests: follow **`component-testing-in-php`** skill — no auto-generated tests unless the user requests them.
- **Test files: no new comments** — scoped cleanup only; see **`code-comment-rules.md`**.

## 1b. Code comments (production + tests)

Follow **`code-comment-rules.md`**:

- **Test files:** no **new** comments; remove legacy comments **only inside test functions you edit** (`code-comment-rules.md`).
- **Ticket IDs in code comments:** only on **`TODO` lines** — never in ordinary comments.

## 1c. Accessibility (UI changes)

When the branch touches user-facing UI (React, Smarty, templates, admin/frontsite LESS), follow **`a11y-gate.md`** during build and §7f-pre review. Backend-only diffs: skip.

## 1d. i18n (`t` / `T` and translator `notes`)

When adding or changing user-visible copy, follow **`i18n-gate.md`**: extractable wrappers, mandatory `project` on React, **`notes`** when English alone is ambiguous. No `.po` / `.yaml` edits in feature PRs unless translation-only.

## 2. Max 15 files per PR

- Count all branch changes: `git diff --name-only <default>` (includes tests, config, migrations).
- **Hard limit: 15 files per opened PR** — never open one monolithic PR above this.
- **Build first, split later:** finish the **entire feature on one integration branch** (`/ticket-build` through user validation). Do **not** split mid-build to stay under 15 files.
- **Before splitting:** user confirms end-to-end behavior works on the full branch and records a **demo** (if UI) from that branch — each FE-touching slice gets its own scoped demo in §4c/§4d, not just a blanket copy.
- **Integration branch push is optional:** pushing it to `origin` is not required to slice (`split-to-prs` §3.5) — only push if the user wants a remote demo reference or compare link. Either way, the local integration branch is the source of truth for the mandatory `split-to-prs` **§4f Split verification gate** (blocking — every integration file must land in exactly one slice PR, or the split is not done. A prior split silently dropped files here; that gate exists specifically so it can't happen unnoticed again).
- **At ship:** if **> 15** files, skip §7f monolithic PR → **`/split-to-prs`**. Each slice: **§7a mechanical** if integration §7f-pre passed (`workflow-speed.md`) · else **§7f-pre** · PR per **`pr-title-convention.md`**. **Ordered chain** / **Hybrid**: default is sequential-draft PRs (no `gh stack`) — **`gh stack`** only if the user opts in (`gh-stack.md`).

## 3. PR parity gate before ready PR (§7f-pre)

**When:** After **`/ticket-ship` §7e** push (and **§7d** merge), **before** ready PR (§7f).

**Replaces:** §7f-pre, §7a-review, §7e-review — one pass on final `origin/<branch>` vs `<default>`.

**Includes:** CI MCP + parallel subagents + Copilot parity checklist + **mandatory Copilot PR review on draft** (or logged skip). See **`pr-parity-gate.md`**.

**Triage:** self-verify grind + **test-backed verification** for behavior claims → consolidated verified table → gate 1 before apply · **`commit-gate.md`** before commit · **AskQuestion** before push → max **2** rounds · **AskQuestion** before §7f ready.

Detail: **`pr-parity-gate.md`** + **`review-gate.md`**.

## 4. Optional PR body: alternatives considered

When the branch went through **material trade-off decisions** during `/ticket-ship` (URL rename, API shape, algorithm choice, storage location), add an optional `#### Alternatives considered` subsection to the PR body — one short line per rejected option and why the chosen path won.

**Include when:**

- ≥2 named alternatives surfaced during ship AskQuestions (e.g. `PUT /foo/reorder` vs `PATCH /foo/order` vs `POST /foo/bulk-move`), or
- A commit message calls out a rejected approach ("chose partial-update over reconcile-sweep because…"), or
- The user asked a "why not X?" question during ship that has a good answer worth preserving.

**Skip when** the choice was mechanical, single-path, or a pure fix. Do not fabricate alternatives to fill the section.

Location in the body: after `### Summary`, before `### Testing`.

## 5. Demo section

### 5a. Attach media on create (`gh --attach`, gh ≥ 2.99.0)

GitHub CLI uploads local images and videos inline via repeatable **`--attach`** on `gh pr create`, `gh pr edit`, and `gh pr comment`. [Changelog](https://github.blog/changelog/2026-09-01-github-cli-media-in-issues-pull-requests-and-comments/) · [Docs](https://docs.github.com/en/github-cli/github-cli/attaching-files-with-github-cli)

**Direction:** agent **auto-scans `~/Desktop` first** and offers matches as pick-list options → user picks or attaches a different file **to chat** → agent **reads local path only** (never uploads into chat) → **`gh --attach`** uploads from disk to the PR/issue body on GitHub.

**When user chose Demo Yes on PR create:**

1. **Auto-scan `~/Desktop`** (before asking) — list candidate screenshots/recordings:
   ```bash
   find ~/Desktop -maxdepth 1 -type f \( -iname '*.png' -o -iname '*.jpg' -o -iname '*.jpeg' -o -iname '*.gif' -o -iname '*.webp' -o -iname '*.svg' -o -iname '*.mp4' -o -iname '*.mov' -o -iname '*.webm' \) -newermt '-1 day' -print
   ```
   No hits in the last day → drop `-newermt` and take the 5 most-recent by mtime instead. Sort newest first (`ls -t` or `stat` mtime).
2. **AskQuestion `Demo files`** (`multiSelect: true`) — one option per scanned file (label: filename, description: relative time, e.g. "2 min ago" + size) plus **Attach a different file in chat** and **Skip demo**. Scan found nothing → skip straight to the attach-in-chat ask (no empty-option AskQuestion).
3. **Resolve paths** (agent-side, in order):
   - File(s) picked from the Desktop scan in step 2 → absolute path already known from the scan.
   - Files attached to chat or referenced with `@` in the user's reply → use the saved workspace path from attachment metadata or tool reads.
   - Files from earlier in the same session (validation, ship) → reuse without re-asking.
   - User describes a file not caught by the scan ("it's in Downloads") → search likely dirs (`~/Downloads`, repo cwd) with `ls` / `glob`; **confirm resolved path(s) in chat** before attach.
4. **Verify** each path exists (`test -f` or Read). Supported: PNG, JPEG, GIF, WebP, SVG, MP4, MOV, WebM.
5. **Alt text:** agent drafts short alt from PR context; show resolved `filename` + path + alt in chat — user corrects in **`Open PR`** gate if needed.
6. No files after AskQuestion → **AskQuestion** again: re-scan Desktop | wait for attach | proceed without `### Demo` | add later via `gh pr edit --attach`.
7. Under `### Demo`, reference each resolved file: `![alt](./path.png)` (images) or a lone `![demo](./clip.mp4)` paragraph for video (gh rewrites to an inline player).
8. Pass **`--attach './path#alt text'`** per file on `gh pr create` (repeatable; omit `#alt` for video). When the body references the path, gh rewrites it to the uploaded URL.

```bash
gh pr create --repo <slug> --base <default> --head <branch> \
  --title "<title>" --body-file .git/PR_BODY.md \
  --attach './demo.png#UI after change' \
  [--attach './demo.mp4'] \
  [--draft]
```

**Do not** use bare `TBA` in `### Demo` when local media exists or `--attach` is available. Draft PRs from §7f-pre may omit Demo until final create.

**Split PRs:** reuse the same local files and uploaded URLs — copy `### Demo` verbatim into slice bodies, or re-`--attach` the same paths on each slice `gh pr create`.

### 5b. Hands off on PR updates

When **updating** an existing PR description (`gh pr edit --body`, `gh pr edit --body-file`, triage body refresh, ship §7f body polish, etc.) — **never modify `### Demo`**.

**Read-only when Demo contains any of:**

- Screenshot or image links / embeds (`![]`, `.png`, `.jpg`, `.gif`, `.webp`, GitHub user-attachments, Drive image URLs)
- Video links or embeds (Loom, YouTube, Vimeo, `.mp4`, screen recording URLs)
- Any user-added demo content (including media attached via `gh --attach`)

**Required workflow before any PR body update:**

1. Fetch current body: `gh pr view <num> --json body` (or read from GitHub UI paste).
2. Extract and save the full `### Demo` section verbatim (from heading through next `###` heading or EOF).
3. Edit **only** other sections (`Summary`, `Testing`, and any other non-Demo section).
4. Reassemble: unchanged Demo block + updated other sections — **byte-identical Demo** when media/links are present.

**Forbidden:**

- Regenerating the full PR body from a template without re-inserting the original Demo block
- Replacing Demo with `TBA`, new screenshots, or "see above"
- Removing Demo because the diff changed
- "Cleaning up" or reformatting Demo text/links

**Updating Demo alone (explicit user request only):** re-scan `~/Desktop` → **AskQuestion `Demo files`** (scanned picks + attach-in-chat fallback — do not ask for typed paths) → resolve paths per §5a steps 1–4 → `gh pr edit <num> --attach './file.png#alt'` or fetch body, edit only `### Demo`, reassemble — never drop existing media.

Applies to **`/pull-request`**, **`/ticket-ship` §7f**, **`/pr-triage`**, **`/split-to-prs`** (reuse Demo assets — copy verbatim into slice bodies; do not regenerate from scratch if source PR already has media).
