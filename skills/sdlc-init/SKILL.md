---
name: sdlc-init
description: >-
  Bootstrap personal-project SDLC tracking (.sdlc/config.json and docs/sdlc/) in any
  git repository. Auto-detects stack test, lint, typecheck, and build commands and sets
  up scratchpad ignore rules. Use when starting structured spec/plan/build work in a
  personal repository or refreshing detected verification commands.
---

# /sdlc-init

Set up lightweight, in-repo SDLC folders and project verification commands for a personal project.

**Shared rules:** `~/.agents/dev-agent-kit/shared/harness-adapter.md`, `~/.agents/dev-agent-kit/shared/commit-gate.md`, `~/.agents/dev-agent-kit/shared/writing-style.md`.

**Template:** `~/.agents/dev-agent-kit/templates/sdlc/config.json`.

## Ground rules

- **Never commit or push** automatically. Leave files ready for review, or follow `commit-gate.md` only if the user asks to commit.
- **Never overwrite existing docs.** If `docs/sdlc/` or `.sdlc/config.json` already exists, inspect and offer an incremental update rather than replacing user edits.
- **Detect, do not guess.** Read real manifest files before proposing test, lint, typecheck, or build commands.

## Step 1: Inspect the repository (parallel)

Run read-only checks from the git root (`git rev-parse --show-toplevel`):

- Default branch: `git symbolic-ref refs/remotes/origin/HEAD 2>/dev/null | sed 's|refs/remotes/origin/||'` (fallback to current branch or `main`).
- Existing setup: check for `.sdlc/config.json`, `docs/sdlc/`, and `.gitignore`.
- Stack manifests at repo root (read whichever exist):
  - `package.json` (scripts: `test`, `lint`, `typecheck`, `build`, `dev`; lockfile -> `npm` / `pnpm` / `yarn` / `bun`)
  - `pyproject.toml`, `setup.cfg`, `requirements.txt` (`pytest`, `ruff`, `mypy`, `pyright`, `uv`)
  - `Cargo.toml` (`cargo test`, `cargo clippy`, `cargo check`, `cargo build`)
  - `go.mod` (`go test ./...`, `go vet ./...`, `go build ./...`)
  - `Makefile`, `justfile`, `.github/workflows/*.yml`

## Step 2: Confirm configuration (one batched confirmation)

Show the detected settings clearly, then confirm via the host question tool (`harness-adapter.md`):

1. **Docs location:** `docs/sdlc` (Recommended) | custom path (e.g., `specs` or a separate path)
2. **Git workflow:** `branch-and-pr` (Recommended for repos with GitHub PRs) | `branch-only` (solo feature branches merged locally) | `direct` (commit directly on default branch for tiny personal repos)
3. **Ignore `.sdlc/scratchpad/`:** Add to `.gitignore` (Recommended) | Add to `.git/info/exclude` (keep repo `.gitignore` untouched)
4. **Detected commands:** Show the proposed `test`, `lint`, `typecheck`, `build`, and `dev` commands and let the user accept or adjust them.

Stop until confirmed.

## Step 3: Write files

Create or update only what was confirmed:

1. **`.sdlc/config.json`** using the schema in `~/.agents/dev-agent-kit/templates/sdlc/config.json`, populated with the confirmed paths, `defaultBranch`, `workflow`, and `commands`.
2. **`<docsDir>/README.md`** (only if missing):

   ```markdown
   # Features & specs

   Lightweight SDLC artifacts for this repository. Managed with `/sdlc-spec`, `/sdlc-plan`, `/sdlc-build`, `/sdlc-review`, `/sdlc-decision`, `/sdlc-status`, and `/sdlc-ship`.

   ## Features

   | Feature | Title | Status | Spec | Plan |
   | :--- | :--- | :--- | :--- | :--- |
   | *(none yet)* | | | | |
   ```

3. **`<docsDir>/decisions/.gitkeep`** (optional, only create `decisions/` on demand or if user wants repo-wide decisions up front).
4. **Ignore rule:** append `.sdlc/scratchpad/` to `.gitignore` or `.git/info/exclude` only if not already present.

## Step 4: Report next step

Summarize the created files and detected commands in 5 lines or fewer, and suggest starting the first feature with `/sdlc-spec <feature-id>`. Do not commit unless the user asks (then follow `commit-gate.md`).
