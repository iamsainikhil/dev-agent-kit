#!/usr/bin/env bash
# dev-agent-kit — harness-agnostic installer for Claude Code, OpenCode, and ~/.agents/skills.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DRY_RUN="${DRY_RUN:-}"
TARGETS="agents,claude,opencode"
INSTALL_GH_STACK=1

say() { printf '%s\n' "$*"; }

usage() {
	cat <<'EOF'
Usage: ./scripts/install.sh [options]

  Default targets: agents,claude,opencode
    - agents:   ~/.agents/{skills,AGENTS.md,dev-agent-kit/{shared,templates,docs}}
    - claude:   ~/.claude/{commands,skills,docs,CLAUDE.md} (Claude Code CLI + VS Code ext)
    - opencode: ~/.config/opencode/{commands,skills,AGENTS.md} (OpenCode CLI + Desktop + VS Code ext)

Options:
  --targets=LIST   Comma-separated subset of: agents,claude,opencode,codex,cursor
  --with-codex     Also sync regular prompt files to ~/.codex/prompts and ~/.codex/AGENTS.md
  --with-cursor    Also install legacy ~/.cursor mirrors
  --no-gh-stack    Skip checking/installing the optional github/gh-stack CLI extension
  -h, --help       Show this help

Environment:
  DRY_RUN=1        Print planned actions without writing or linking files
EOF
}

while [[ $# -gt 0 ]]; do
	case "$1" in
		--targets=*)
			TARGETS="${1#*=}"
			shift
			;;
		--with-codex)
			TARGETS="${TARGETS},codex"
			shift
			;;
		--with-cursor)
			TARGETS="${TARGETS},cursor"
			shift
			;;
		--no-gh-stack)
			INSTALL_GH_STACK=0
			shift
			;;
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

has_target() {
	local want="$1"
	[[ ",${TARGETS}," == *",${want},"* ]]
}

link_path() {
	local src="$1" dest="$2"
	if [[ -n "$DRY_RUN" ]]; then
		say "[dry-run] ln -sfn $src -> $dest"
		return
	fi
	mkdir -p "$(dirname "$dest")"
	ln -sfn "$src" "$dest"
}

prune_stale_links() {
	local dir="$1" prune_readme="${2:-0}"
	[[ -d "$dir" ]] || return 0
	local entry target base
	for entry in "$dir"/*; do
		[[ -L "$entry" ]] || continue
		target="$(readlink "$entry" || true)"
		base="$(basename "$entry")"
		if [[ "$target" == "$ROOT/"* && ( ! -e "$entry" || ( "$prune_readme" == "1" && "$base" == "README.md" ) ) ]]; then
			if [[ -n "$DRY_RUN" ]]; then
				say "[dry-run] rm stale symlink $entry -> $target"
			else
				rm -f "$entry"
			fi
		fi
	done
}

patch_managed_doc() {
	local dest="$1" header="$2"
	local writing_body="$ROOT/templates/global/writing-style.md"
	local commit_body="$ROOT/templates/global/commit-gate.md"

	if [[ -n "$DRY_RUN" ]]; then
		say "[dry-run] patch managed block in $dest"
		return 0
	fi

	mkdir -p "$(dirname "$dest")"
	python3 - "$dest" "$header" "$writing_body" "$commit_body" <<'PY'
import re
import sys
from pathlib import Path

dest = Path(sys.argv[1])
header = Path(sys.argv[2]).read_text().rstrip()
writing = Path(sys.argv[3]).read_text().rstrip()
commit = Path(sys.argv[4]).read_text().rstrip()

start_marker = "<!-- dev-agent-kit:start -->"
end_marker = "<!-- dev-agent-kit:end -->"
managed_block = (
    f"{start_marker}\n"
    "## Communication (all chat)\n\n"
    f"{writing}\n\n"
    f"{commit}\n"
    f"{end_marker}"
)

if dest.is_file():
    existing = dest.read_text()
    pattern = re.compile(
        re.escape(start_marker) + r".*?" + re.escape(end_marker),
        flags=re.DOTALL,
    )
    if pattern.search(existing):
        updated = pattern.sub(lambda _: managed_block, existing, count=1)
    else:
        sep = "\n\n" if existing.strip() else ""
        updated = existing.rstrip() + sep + managed_block + "\n"
else:
    updated = f"{header}\n\n{managed_block}\n"

dest.write_text(updated)
PY
}

sync_shared_writing_style() {
	local dest="$ROOT/shared/writing-style.md"
	local src="$ROOT/templates/global/writing-style.md"
	if [[ -n "$DRY_RUN" ]]; then
		say "[dry-run] refresh shared/writing-style.md from templates/global/writing-style.md"
		return 0
	fi
	{
		cat <<'HDR'
# Writing style (shared for commands and skills)

Same rules as `~/.claude/CLAUDE.md`, `~/.config/opencode/AGENTS.md`, and `~/.agents/AGENTS.md`.

**Edit source:** `templates/global/writing-style.md`, then re-run `./scripts/install.sh`.

---

HDR
		cat "$src"
	} >"$dest"
}

sync_codex_prompts() {
	local prompts_dir="$HOME/.codex/prompts"
	if [[ -n "$DRY_RUN" ]]; then
		say "[dry-run] copy regular-file prompts from commands/*.md into $prompts_dir"
		say "[dry-run] ensure project_doc_fallback_filenames = [\"CLAUDE.md\"] in ~/.codex/config.toml"
		return 0
	fi
	mkdir -p "$prompts_dir"
	for cmd in "$ROOT/commands"/*.md; do
		local base
		base="$(basename "$cmd")"
		[[ "$base" == "README.md" ]] && continue
		local dest="$prompts_dir/$base"
		[[ -L "$dest" ]] && rm -f "$dest"
		cp "$cmd" "$dest"
	done

	local cfg="$HOME/.codex/config.toml"
	mkdir -p "$HOME/.codex"
	python3 - "$cfg" <<'PY'
import sys
from pathlib import Path

cfg = Path(sys.argv[1])
line = 'project_doc_fallback_filenames = ["CLAUDE.md"]'
if cfg.is_file():
    text = cfg.read_text()
    if "project_doc_fallback_filenames" in text:
        sys.exit(0)
    lines = text.splitlines(keepends=True)
    insert_at = len(lines)
    for idx, entry in enumerate(lines):
        if entry.lstrip().startswith("["):
            insert_at = idx
            break
    lines.insert(insert_at, line + "\n")
    cfg.write_text("".join(lines))
else:
    cfg.write_text(line + "\n")
PY
}

install_legacy_cursor() {
	for cmd in "$ROOT/commands"/*.md; do
		local base
		base="$(basename "$cmd")"
		[[ "$base" == "README.md" ]] && continue
		link_path "$cmd" "$HOME/.cursor/commands/$base"
	done
	prune_stale_links "$HOME/.cursor/commands" 1
	for skill_dir in "$ROOT/skills"/*/; do
		[[ -f "${skill_dir}SKILL.md" ]] || continue
		local name
		name="$(basename "${skill_dir%/}")"
		link_path "$ROOT/skills/$name" "$HOME/.cursor/skills/$name"
	done
	prune_stale_links "$HOME/.cursor/skills" 0
	for f in "$ROOT/shared"/*.md; do
		link_path "$f" "$HOME/.cursor/commands/_shared/$(basename "$f")"
	done
	link_path "$ROOT/docs/implement-ticket-reference.md" "$HOME/.cursor/docs/implement-ticket-reference.md"
	patch_managed_doc "$HOME/.cursor/CURSOR.md" "$ROOT/templates/global/AGENTS.md"
}

install_gh_stack_extension() {
	[[ "$INSTALL_GH_STACK" -eq 1 ]] || return 0
	if ! command -v gh >/dev/null 2>&1; then
		say "gh not found: skipping optional gh-stack check (install gh for PR commands)."
		return 0
	fi
	if gh stack --help >/dev/null 2>&1; then
		say "gh-stack extension: already installed."
		return 0
	fi
	say "Optional: run 'gh extension install github/gh-stack' if you opt into stacked PRs."
}

say "dev-agent-kit install (root: $ROOT)"
say "Targets: $TARGETS"
[[ -n "$DRY_RUN" ]] && say "Mode: DRY_RUN=1 (no changes written)"
say ""

sync_shared_writing_style

# 1. Canonical ~/.agents/ layer (cross-harness Agent Skills standard)
if has_target "agents"; then
	for skill_dir in "$ROOT/skills"/*/; do
		[[ -f "${skill_dir}SKILL.md" ]] || continue
		name="$(basename "${skill_dir%/}")"
		link_path "$ROOT/skills/$name" "$HOME/.agents/skills/$name"
	done
	link_path "$ROOT/skills/README.md" "$HOME/.agents/skills/README.md"
	prune_stale_links "$HOME/.agents/skills" 0

	for f in "$ROOT/shared"/*.md; do
		link_path "$f" "$HOME/.agents/dev-agent-kit/shared/$(basename "$f")"
	done
	for f in "$ROOT/templates/sdlc"/*; do
		link_path "$f" "$HOME/.agents/dev-agent-kit/templates/sdlc/$(basename "$f")"
	done
	for f in "$ROOT/docs"/*.md; do
		link_path "$f" "$HOME/.agents/dev-agent-kit/docs/$(basename "$f")"
	done

	patch_managed_doc "$HOME/.agents/AGENTS.md" "$ROOT/templates/global/AGENTS.md"
	say "Installed canonical layer: ~/.agents/skills, ~/.agents/dev-agent-kit, ~/.agents/AGENTS.md"
fi

# 2. Claude Code (standalone CLI + VS Code extension)
if has_target "claude"; then
	for cmd in "$ROOT/commands"/*.md; do
		base="$(basename "$cmd")"
		[[ "$base" == "README.md" ]] && continue
		link_path "$cmd" "$HOME/.claude/commands/$base"
	done
	prune_stale_links "$HOME/.claude/commands" 1
	for skill_dir in "$ROOT/skills"/*/; do
		[[ -f "${skill_dir}SKILL.md" ]] || continue
		name="$(basename "${skill_dir%/}")"
		link_path "$ROOT/skills/$name" "$HOME/.claude/skills/$name"
	done
	prune_stale_links "$HOME/.claude/skills" 0
	link_path "$ROOT/docs/implement-ticket-reference.md" "$HOME/.claude/docs/implement-ticket-reference.md"
	patch_managed_doc "$HOME/.claude/CLAUDE.md" "$ROOT/templates/global/CLAUDE.md"
	if [[ -f "$HOME/CLAUDE.local.md" ]]; then
		patch_managed_doc "$HOME/CLAUDE.local.md" "$ROOT/templates/global/CLAUDE.md"
	fi
	say "Installed Claude Code: ~/.claude/commands, ~/.claude/skills, ~/.claude/CLAUDE.md"
fi

# 3. OpenCode (standalone CLI + Desktop app + VS Code extension)
if has_target "opencode"; then
	for cmd in "$ROOT/commands"/*.md; do
		base="$(basename "$cmd")"
		[[ "$base" == "README.md" ]] && continue
		link_path "$cmd" "$HOME/.config/opencode/commands/$base"
	done
	prune_stale_links "$HOME/.config/opencode/commands" 1
	for skill_dir in "$ROOT/skills"/*/; do
		[[ -f "${skill_dir}SKILL.md" ]] || continue
		name="$(basename "${skill_dir%/}")"
		link_path "$ROOT/skills/$name" "$HOME/.config/opencode/skills/$name"
	done
	prune_stale_links "$HOME/.config/opencode/skills" 0
	patch_managed_doc "$HOME/.config/opencode/AGENTS.md" "$ROOT/templates/global/AGENTS.md"
	say "Installed OpenCode: ~/.config/opencode/commands, ~/.config/opencode/skills, ~/.config/opencode/AGENTS.md"
fi

# 4. Optional Codex target (--with-codex)
if has_target "codex"; then
	sync_codex_prompts
	patch_managed_doc "$HOME/.codex/AGENTS.md" "$ROOT/templates/global/AGENTS.md"
	say "Installed Codex: ~/.codex/prompts (regular files), ~/.codex/AGENTS.md, ~/.codex/config.toml"
fi

# 5. Optional legacy Cursor target (--with-cursor)
if has_target "cursor"; then
	install_legacy_cursor
	say "Installed legacy Cursor mirrors: ~/.cursor/commands, ~/.cursor/skills, ~/.cursor/CURSOR.md"
fi

say ""
install_gh_stack_extension
say ""
say "Done. Verify repository integrity anytime with: python3 scripts/validate-skills.py"
