---
name: linkify-code-refs
description: >-
  Converts bare code references ( `File.php:67` or `File.php:245-246` or File.php:7)
  in markdown documents into clickable GitHub links. Searches the repo to resolve
  the full file path. Use after writing technical explorations, ADRs, or any markdown
  doc that cites file:line references.
---

# Linkify code references

## Purpose

Turn bare `File.php:67` references in markdown into clickable GitHub permalinks:

```
`InvoicesController.php:422`
→ [InvoicesController.php:422](https://github.com/<owner>/<repo>/blob/<branch>/libs/API/V1/InvoicesController.php#L422)

`AddonsController.php:245-246`
→ [AddonsController.php:245-246](https://github.com/<owner>/<repo>/blob/<branch>/libs/API/V1/AddonsController.php#L245-L246)
```

## When invoked

The user passes a file path, a file path + line selection, or asks you to linkify the current document. Process every backtick code reference that matches the pattern `filename:line` or `filename:line-line`.

## Step 1 — identify the document

- If a file path is given as an argument, read that file.
- If no argument, process the document currently in context (selection or last-generated markdown).
- Ask once if it is still unclear.

## Step 2 — detect repo context

Run these in parallel:

```bash
# GitHub remote URL
git remote get-url origin

# Default branch (master or main)
git symbolic-ref refs/remotes/origin/HEAD 2>/dev/null | sed 's|refs/remotes/origin/||'

# Repo root
git rev-parse --show-toplevel
```

Convert the remote URL to a `https://github.com/org/repo` base:
- SSH `git@github.com:org/repo.git` → `https://github.com/org/repo`
- HTTPS already has the right base; strip trailing `.git`

**Default branch** is used in the URL (`blob/master/` vs `blob/main/`).

## Step 3 — parse references

Match all patterns in the document:

```
([A-Za-z][A-Za-z0-9_./-]*\.[A-Za-z0-9]+):(\d+)(?:-(\d+))?
```

- Group 1: filename (may include path components — if it does, use as-is relative to repo root)
- Group 2: start line
- Group 3: end line (optional — range)

**Skip** references that are already inside a markdown link `[…](…)`.

Build a deduplicated list of unique filenames to resolve.

## Step 4 — resolve file paths

For each unique filename (no path prefix in the reference):

```bash
find <repo-root> -name "<filename>" \
  -not -path "*/vendor/*" \
  -not -path "*/node_modules/*" \
  -not -path "*/.git/*" \
  -not -path "*/dist/*" \
  -not -path "*/build/*"
```

Strip the repo root prefix to get the path relative to repo root (no leading slash).

**If zero matches:** leave the reference unchanged; note it in a summary at the end.

**If multiple matches:** use surrounding context in the document (namespace, directory hints, adjacent references) to pick the most likely candidate. If still ambiguous after context, ask the user to choose before proceeding.

**If the reference already includes a partial path** (e.g., `` `libs/API/V1/InvoicesController.php:422` ``): verify the path exists; use it directly if it does.

## Step 5 — verify lines exist in the local file

For each resolved file path, read the relevant lines from disk before building any link. This catches stale references (line moved, function deleted, file refactored) before they become broken URLs.

```bash
# total line count
wc -l < <repo-root>/<resolved-path>

# read the actual line(s) cited
sed -n '<start>[,<end>]p' <repo-root>/<resolved-path>
```

**Rules:**

- **Line out of bounds** (start > total lines): leave the reference unchanged; add to the unresolved report with reason `line <N> out of bounds (file has <M> lines)`.
- **Range end out of bounds** (end > total lines): same — leave unchanged, report.
- **Lines read successfully:** include the content as a one-line snippet in your internal working notes (not shown to user unless there is an ambiguity to resolve). This confirms the reference points at real code.
- **Ambiguous multi-match files:** read the cited lines from each candidate and use the content to pick the match that best fits the surrounding prose in the document. If content does not disambiguate, show the user the two snippets and ask which path is correct before proceeding.

Do not skip this step. A link that compiles but points to the wrong line is worse than no link.

## Step 6 — build GitHub links

Single line:
```
[FileName.php:422](https://github.com/org/repo/blob/master/path/to/FileName.php#L422)
```

Line range:
```
[FileName.php:245-246](https://github.com/org/repo/blob/master/path/to/FileName.php#L245-L246)
```

Rules:
- Link text: original reference text without backticks (e.g., `InvoicesController.php:422`)
- Anchor single line: `#L<line>`
- Anchor range: `#L<start>-L<end>`
- Path in URL: repo-relative, no leading slash

## Step 7 — apply replacements

Replace in-place in the document. Preserve all surrounding prose, formatting, and indentation exactly. Only the reference pattern changes to a markdown link.

**Do not** replace references inside fenced code blocks (` ``` ` … ` ``` `) or inline code that is itself a code example (heuristic: if the surrounding context is clearly showing a pattern rather than citing a file, leave it).

## Step 8 — report

After applying all replacements, output a short summary:

```
Linkified N references across M unique files.
Unresolved (left unchanged):
  - FileX.php:99 — not found in repo
  - FileY.php:450 — line 450 out of bounds (file has 312 lines)
```

If any reference was left unchanged, give the reason so the user knows whether to fix the doc or the code.

## Edge cases

| Situation | Action |
| :--- | :--- |
| File appears in both `src/` and `test/` | Read cited lines from both; pick the match whose content fits the doc context |
| Lines read but content looks unrelated | Note the mismatch in the report; still linkify unless user asks to skip |
| Reference is already a markdown link | Skip |
| Filename has no extension match in repo | Leave unchanged, report |
| Remote is not GitHub | Construct URL best-effort or warn; ask user for base URL |
| Detached HEAD / no `origin/HEAD` | Default to `master`; tell user if it differs |
