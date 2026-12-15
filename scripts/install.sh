#!/usr/bin/env bash
# dev-agent-kit — symlink Cursor + Claude + OpenCode commands, skills, and shared ticket reference doc.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DRY_RUN="${DRY_RUN:-}"

say() { printf '%s\n' "$*"; }

usage() {
	cat <<'EOF'
Usage: ./scripts/install.sh [options]

  Default: symlink Cursor/Claude/OpenCode commands, skills, and ticket reference doc.

Options:
  -h, --help           Show this help.

Environment:
  DRY_RUN=1            Print actions only (no symlinks).
EOF
}

while [[ $# -gt 0 ]]; do
	case "$1" in
		-h | --help)
			usage
			exit 0
			;;
		*)
			say "Unknown option: $1 (try --help)" >&2
			exit 1
			;;
	esac
done

link_file() {
	local src="$1" dest="$2"
	if [[ -n "$DRY_RUN" ]]; then
		say "[dry-run] ln -sfn $src -> $dest"
		return
	fi
	mkdir -p "$(dirname "$dest")"
	ln -sfn "$src" "$dest"
}

link_dir() {
	local src="$1" dest="$2"
	if [[ -n "$DRY_RUN" ]]; then
		say "[dry-run] ln -sfn $src -> $dest"
		return
	fi
	mkdir -p "$(dirname "$dest")"
	ln -sfn "$src" "$dest"
}

# Inline writing-style into CLAUDE.md, CURSOR.md, Cursor rules, and CLAUDE.local.md (not command-only symlinks).
install_global_writing_style() {
	local body="$ROOT/templates/global/writing-style.md"
	local claude_header="$ROOT/templates/global/CLAUDE.md"
	local cursor_header="$ROOT/templates/global/CURSOR.md"

	if [[ ! -f "$body" ]]; then
		say "Missing $body — skip global writing style." >&2
		return 1
	fi

	if [[ -n "$DRY_RUN" ]]; then
		say "[dry-run] write ~/.claude/CLAUDE.md (header + writing-style body)"
		say "[dry-run] write ~/.cursor/CURSOR.md (header + writing-style body)"
		say "[dry-run] write ~/.cursor/rules/writing-style.mdc (frontmatter + body)"
		say "[dry-run] patch ~/CLAUDE.local.md § Communication"
		return 0
	fi

	mkdir -p "$HOME/.claude" "$HOME/.cursor/rules"

	cat "$claude_header" "$body" >"$HOME/.claude/CLAUDE.md"
	cat "$cursor_header" "$body" >"$HOME/.cursor/CURSOR.md"

	write_mdc() {
		local dest="$1"
		cat >"$dest" <<'FRONT'
---
description: Concise technical writing — no em dashes, no filler, plain vocabulary
alwaysApply: true
---

# Writing style

<!-- dev-agent-kit: managed by scripts/install.sh — edit templates/global/writing-style.md -->

FRONT
		cat "$body" >>"$dest"
	}

	write_mdc "$HOME/.cursor/rules/writing-style.mdc"
	write_mdc "$ROOT/cursor/rules/writing-style.mdc"

	python3 - "$HOME/CLAUDE.local.md" "$body" <<'PY'
import re
import sys
from pathlib import Path

target = Path(sys.argv[1])
body = Path(sys.argv[2]).read_text()
section = "## Communication (all chat)\n\n" + body.rstrip() + "\n"

if target.is_file():
    text = target.read_text()
    pattern = r"## Communication \(all chat\).*?(?=\n## |\Z)"
    if re.search(pattern, text, flags=re.DOTALL):
        text = re.sub(pattern, section.rstrip() + "\n\n", text, count=1, flags=re.DOTALL)
    else:
        lines = text.splitlines(keepends=True)
        insert_at = 1 if lines else 0
        for i, line in enumerate(lines):
            if line.startswith("## ") and i > 0:
                insert_at = i
                break
        else:
            insert_at = len(lines)
        lines[insert_at:insert_at] = [section + "\n"]
        text = "".join(lines)
    target.write_text(text)
else:
    target.write_text("# CLAUDE.local.md\n\n" + section)
PY

	say "Global writing style: ~/.claude/CLAUDE.md · ~/.cursor/CURSOR.md · ~/.cursor/rules/writing-style.mdc · ~/CLAUDE.local.md § Communication"
}

# Inline commit-gate into CLAUDE.md, CURSOR.md, and commit-gate.mdc (alwaysApply).
install_global_commit_gate() {
	local body="$ROOT/templates/global/commit-gate.md"

	if [[ ! -f "$body" ]]; then
		say "Missing $body — skip global commit gate." >&2
		return 1
	fi

	if [[ -n "$DRY_RUN" ]]; then
		say "[dry-run] append commit-gate to ~/.claude/CLAUDE.md and ~/.cursor/CURSOR.md"
		say "[dry-run] write ~/.cursor/rules/commit-gate.mdc"
		return 0
	fi

	printf '\n' >>"$HOME/.claude/CLAUDE.md"
	cat "$body" >>"$HOME/.claude/CLAUDE.md"
	printf '\n' >>"$HOME/.cursor/CURSOR.md"
	cat "$body" >>"$HOME/.cursor/CURSOR.md"

	write_commit_mdc() {
		local dest="$1"
		cat >"$dest" <<'FRONT'
---
description: Never git commit without AskQuestion approval and agreed message — including ad-hoc fix requests
alwaysApply: true
---

FRONT
		cat "$body" >>"$dest"
	}

	write_commit_mdc "$HOME/.cursor/rules/commit-gate.mdc"
	write_commit_mdc "$ROOT/cursor/rules/commit-gate.mdc"

	say "Global commit gate: ~/.claude/CLAUDE.md · ~/.cursor/CURSOR.md · ~/.cursor/rules/commit-gate.mdc"
}

CURSOR_CMDS=(
	adr.md
	technical-exploration.md
	jira-ticket.md
	implement-ticket.md
	ticket-plan.md
	ticket-build.md
	ticket-ship.md
	commit.md
	pull-request.md
	split-to-prs.md
	review.md
	pr-triage.md
	fix-pr-conflicts.md
	review-pr.md
	pr-review-artifact.md
	session-start.md
	session-stop.md
	find-skills.md
	worktree-parallel.md
	linkify-code-refs.md
)

say "dev-agent-kit install (root: $ROOT)"
say "Set DRY_RUN=1 to print actions only."
say ""

for f in "${CURSOR_CMDS[@]}"; do
	link_file "$ROOT/cursor/commands/$f" "$HOME/.cursor/commands/$f"
done

link_file "$ROOT/cursor/commands/README.md" "$HOME/.cursor/commands/README.md"

# Shared snippets (kit-owned; always refresh)
link_file "$ROOT/cursor/commands/_shared/README.md" "$HOME/.cursor/commands/_shared/README.md"
link_file "$ROOT/cursor/commands/_shared/review-gate.md" "$HOME/.cursor/commands/_shared/review-gate.md"
link_file "$ROOT/cursor/commands/_shared/pr-quality-gate.md" "$HOME/.cursor/commands/_shared/pr-quality-gate.md"
link_file "$ROOT/cursor/commands/_shared/pr-title-convention.md" "$HOME/.cursor/commands/_shared/pr-title-convention.md"
link_file "$ROOT/cursor/commands/_shared/workflow-speed.md" "$HOME/.cursor/commands/_shared/workflow-speed.md"
link_file "$ROOT/cursor/commands/_shared/writing-style.md" "$HOME/.cursor/commands/_shared/writing-style.md"
link_file "$ROOT/cursor/commands/_shared/code-comment-rules.md" "$HOME/.cursor/commands/_shared/code-comment-rules.md"
link_file "$ROOT/cursor/commands/_shared/pr-parity-gate.md" "$HOME/.cursor/commands/_shared/pr-parity-gate.md"
link_file "$ROOT/cursor/commands/_shared/gh-stack.md" "$HOME/.cursor/commands/_shared/gh-stack.md"
link_file "$ROOT/cursor/commands/_shared/build-gate.md" "$HOME/.cursor/commands/_shared/build-gate.md"
link_file "$ROOT/cursor/commands/_shared/a11y-gate.md" "$HOME/.cursor/commands/_shared/a11y-gate.md"
link_file "$ROOT/cursor/commands/_shared/i18n-gate.md" "$HOME/.cursor/commands/_shared/i18n-gate.md"
link_file "$ROOT/cursor/commands/_shared/core-rethink-gate.md" "$HOME/.cursor/commands/_shared/core-rethink-gate.md"
link_file "$ROOT/cursor/commands/_shared/commit-gate.md" "$HOME/.cursor/commands/_shared/commit-gate.md"

for f in "${CURSOR_CMDS[@]}"; do
	link_file "$ROOT/claude/commands/$f" "$HOME/.claude/commands/$f"
done

link_file "$ROOT/claude/commands/_shared/README.md" "$HOME/.claude/commands/_shared/README.md"
link_file "$ROOT/claude/commands/_shared/review-gate.md" "$HOME/.claude/commands/_shared/review-gate.md"
link_file "$ROOT/claude/commands/_shared/pr-quality-gate.md" "$HOME/.claude/commands/_shared/pr-quality-gate.md"
link_file "$ROOT/claude/commands/_shared/pr-title-convention.md" "$HOME/.claude/commands/_shared/pr-title-convention.md"
link_file "$ROOT/claude/commands/_shared/workflow-speed.md" "$HOME/.claude/commands/_shared/workflow-speed.md"
link_file "$ROOT/claude/commands/_shared/writing-style.md" "$HOME/.claude/commands/_shared/writing-style.md"
link_file "$ROOT/claude/commands/_shared/code-comment-rules.md" "$HOME/.claude/commands/_shared/code-comment-rules.md"
link_file "$ROOT/claude/commands/_shared/pr-parity-gate.md" "$HOME/.claude/commands/_shared/pr-parity-gate.md"
link_file "$ROOT/claude/commands/_shared/gh-stack.md" "$HOME/.claude/commands/_shared/gh-stack.md"
link_file "$ROOT/claude/commands/_shared/build-gate.md" "$HOME/.claude/commands/_shared/build-gate.md"
link_file "$ROOT/claude/commands/_shared/a11y-gate.md" "$HOME/.claude/commands/_shared/a11y-gate.md"
link_file "$ROOT/claude/commands/_shared/i18n-gate.md" "$HOME/.claude/commands/_shared/i18n-gate.md"
link_file "$ROOT/claude/commands/_shared/core-rethink-gate.md" "$HOME/.claude/commands/_shared/core-rethink-gate.md"
link_file "$ROOT/claude/commands/_shared/commit-gate.md" "$HOME/.claude/commands/_shared/commit-gate.md"

# Every subdirectory of cursor/skills/ that contains SKILL.md.
# Symlinked into both ~/.cursor/skills/ and ~/.claude/skills/.
for skill_dir in "$ROOT/cursor/skills"/*/; do
	[[ -f "${skill_dir}SKILL.md" ]] || continue
	name="$(basename "${skill_dir%/}")"
	link_dir "$ROOT/cursor/skills/$name" "$HOME/.cursor/skills/$name"
	link_dir "$ROOT/cursor/skills/$name" "$HOME/.claude/skills/$name"
done

link_file "$ROOT/cursor/skills/README.md" "$HOME/.cursor/skills/README.md"
link_file "$ROOT/cursor/skills/README.md" "$HOME/.claude/skills/README.md"

# OpenCode (global): ~/.config/opencode/commands + skills are auto-discovered.
# Uses the Cursor variants (no Claude `/title:` lines); their ~/.cursor/...
# references resolve via the Cursor links above. Do not link _shared/ or
# commands/README.md here: OpenCode registers every .md under commands/ as a
# slash command, nested paths included, so _shared/ would add /_shared/*.
for f in "${CURSOR_CMDS[@]}"; do
	link_file "$ROOT/cursor/commands/$f" "$HOME/.config/opencode/commands/$f"
done

for skill_dir in "$ROOT/cursor/skills"/*/; do
	[[ -f "${skill_dir}SKILL.md" ]] || continue
	name="$(basename "${skill_dir%/}")"
	link_dir "$ROOT/cursor/skills/$name" "$HOME/.config/opencode/skills/$name"
done

install_global_writing_style
install_global_commit_gate

# _shared copy for commands that @-include (header + same body as template)
sync_shared_writing_style() {
	local dest="$ROOT/cursor/commands/_shared/writing-style.md"
	local header="# Writing style (shared — commands/skills)

Same rules as **\`~/.claude/CLAUDE.md\`**, **\`~/.cursor/CURSOR.md\`**, **\`~/.cursor/rules/writing-style.mdc\`**, and **\`~/CLAUDE.local.md\`** § Communication.

**Edit source:** \`templates/global/writing-style.md\` · then \`./scripts/install.sh\`.

---
"
	if [[ -n "$DRY_RUN" ]]; then
		say "[dry-run] refresh cursor/claude _shared/writing-style.md from template"
		return 0
	fi
	{
		printf '%s\n' "$header"
		cat "$ROOT/templates/global/writing-style.md"
	} >"$dest"
	cp "$dest" "$ROOT/claude/commands/_shared/writing-style.md"
}
sync_shared_writing_style

mkdir -p "$HOME/.cursor/docs" "$HOME/.claude/docs"
link_file "$ROOT/docs/implement-ticket-reference.md" "$HOME/.cursor/docs/implement-ticket-reference.md"
link_file "$ROOT/docs/implement-ticket-reference.md" "$HOME/.claude/docs/implement-ticket-reference.md"
link_file "$ROOT/docs/implement-ticket-reference.md" "$HOME/.config/opencode/docs/implement-ticket-reference.md"
link_file "$ROOT/docs/PERSONAL_AI_WORKFLOWS.md" "$HOME/.cursor/PERSONAL_AI_WORKFLOWS.md"

install_gh_stack_extension() {
	if ! command -v gh >/dev/null 2>&1; then
		say "gh not found — skip gh-stack extension (install gh for /split-to-prs stacked PRs)."
		return 0
	fi
	if gh stack --help >/dev/null 2>&1; then
		say "gh-stack extension: already available."
		return 0
	fi
	say "Installing gh-stack extension (github/gh-stack) …"
	if [[ -n "$DRY_RUN" ]]; then
		say "[dry-run] gh extension install github/gh-stack"
		return 0
	fi
	if gh extension install github/gh-stack; then
		say "gh-stack extension installed."
	else
		say "gh-stack extension install failed — run manually: gh extension install github/gh-stack" >&2
	fi
}

say ""
install_gh_stack_extension

say ""
say "Done. Commands expect:"
say "  - Skills at ~/.cursor/skills/<each folder with SKILL.md> and ~/.claude/skills/<same> (see cursor/skills/README.md)"
say "  - OpenCode: commands at ~/.config/opencode/commands/*.md, skills at ~/.config/opencode/skills/<each folder with SKILL.md>"
say "  - Ticket reference: ~/.cursor/docs/implement-ticket-reference.md (and ~/.claude/docs/ mirror)"
say "  - Jira skill scripts: ~/.cursor/skills/jira-ticket/scripts/*.py"
say ""
say "Prerequisites (optional): acli (Jira), gh (pull requests). gh-stack is installed when gh is present."
