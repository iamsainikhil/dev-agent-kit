---
name: linkify-code-refs
description: >-
  Converts bare code references (`file.ts:67` or `file.ts:245-246`) in markdown
  documents into clickable GitHub permalinks by resolving paths and verifying line
  numbers against the local repository. Use after writing specs, explorations, ADRs,
  or docs that cite file:line references.
---

# Linkify code references

Turn bare `file.ext:line` references in markdown into verified, clickable GitHub links:

```text
`export.ts:42`
-> [export.ts:42](https://github.com/<owner>/<repo>/blob/<branch>/src/billing/export.ts#L42)

`orders.ts:118-124`
-> [orders.ts:118-124](https://github.com/<owner>/<repo>/blob/<branch>/src/api/orders.ts#L118-L124)
```

## Step 1: Identify the document

- If a file path is provided, read it.
- Otherwise process the document in context, or ask once if unclear.

## Step 2: Detect repo context (parallel)

```bash
git remote get-url origin
git symbolic-ref refs/remotes/origin/HEAD 2>/dev/null | sed 's|refs/remotes/origin/||'
git rev-parse --show-toplevel
```

Convert SSH (`git@github.com:owner/repo.git`) or HTTPS remotes to `https://github.com/owner/repo`. Use the detected default branch (`main` or `master`, or a commit SHA if the user requests pinned permalinks).

## Step 3: Parse references

Match `([A-Za-z][A-Za-z0-9_./-]*\.[A-Za-z0-9]+):(\d+)(?:-(\d+))?`.

- Skip references already inside markdown links `[...](...)`.
- Skip references inside fenced code blocks or obvious placeholder examples.

## Step 4: Resolve file paths

For bare filenames without directory prefixes, search the repository (excluding `.git`, `node_modules`, `vendor`, `dist`, `build`, `target`, `.venv`).

- **Zero matches:** leave unchanged and list in the report.
- **Multiple matches:** inspect surrounding context and the cited line content to disambiguate; ask if still ambiguous.
- **Partial/full path:** verify the file exists relative to repo root.

## Step 5: Verify lines exist on disk

Check total line count (`wc -l`) and read the cited line range before generating any URL.

- If start or end line exceeds total lines, leave unchanged and report `line <N> out of bounds (file has <M> lines)`.

## Step 6: Build and apply links

- Single line: `[File.ext:42](https://github.com/<owner>/<repo>/blob/<ref>/<path>#L42)`
- Range: `[File.ext:118-124](https://github.com/<owner>/<repo>/blob/<ref>/<path>#L118-L124)`

Replace in-place while preserving surrounding formatting, then print a short summary of linkified counts and any unresolved references with reasons.
