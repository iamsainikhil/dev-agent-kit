# Harness adapter (shared)

Skills and shared gates in `dev-agent-kit` are written to be **harness-agnostic**. Primary targets are **Claude Code** (standalone CLI and VS Code extension) and **OpenCode** (CLI, Desktop app, and VS Code extension), with full compatibility for any Agent Skills runtime reading `~/.agents/skills/` (Codex, Gemini CLI, Amp, Windsurf, and others).

When a skill or shared gate refers to a capability (structured confirmation, subagent delegation, task list, or skill paths), map it to the current host runtime using the table below.

## Capability mapping

| Concept in skills/gates | Claude Code (CLI + VS Code ext) | OpenCode (CLI + Desktop + VS Code ext) | Codex / Other Agent Skills hosts |
| :--- | :--- | :--- | :--- |
| **Global rules file** | `~/.claude/CLAUDE.md` | `~/.config/opencode/AGENTS.md` (falls back to `~/.claude/CLAUDE.md`) | `~/.agents/AGENTS.md` or `~/.codex/AGENTS.md` |
| **Global skills directory** | `~/.claude/skills/<name>/SKILL.md` | `~/.config/opencode/skills/<name>/SKILL.md` (also reads `~/.agents/skills/` and `~/.claude/skills/`) | `~/.agents/skills/<name>/SKILL.md` |
| **Global slash commands** | `~/.claude/commands/<name>.md` | `~/.config/opencode/commands/<name>.md` | `~/.codex/prompts/<name>.md` (regular files, `--with-codex`) or invoke skill directly |
| **Shared gates directory** | `~/.agents/dev-agent-kit/shared/` | `~/.agents/dev-agent-kit/shared/` | `~/.agents/dev-agent-kit/shared/` |
| **SDLC templates directory** | `~/.agents/dev-agent-kit/templates/sdlc/` | `~/.agents/dev-agent-kit/templates/sdlc/` | `~/.agents/dev-agent-kit/templates/sdlc/` |
| **Structured confirmation gate** | `AskUserQuestion` | `question` tool (or numbered options in chat when non-interactive) | `request_user_input` or numbered options in chat |
| **Subagent / parallel review** | `Agent` / `Task` tool (multiple calls in one assistant turn) | `task` tool / subagents (multiple calls in one turn) | Subagent spawn tool, or sequential read-only verification passes when unavailable |
| **Task / checklist tracking** | `TodoWrite` / built-in task tools | `todowrite` / markdown checklist in chat | Built-in task tool or markdown checklist in chat |
| **Shell execution** | `Bash` | `bash` | Shell / terminal tool |
| **File search & read** | `Read`, `Grep`, `Glob`, `Edit`, `Write` | `read`, `grep`, `glob`, `edit`, `write` | Equivalent file tools |

## Rules for every runtime

1. **Confirmation gates are mandatory everywhere.** If the host has a structured choice tool (`AskUserQuestion`, `question`, `request_user_input`), use it for closed choices (commit subjects, apply fixes, push, open PR, plan approval). Put the recommended option first marked `(Recommended)`. Make each prompt standalone because modal dialogs can hide prior reply text. If no choice tool exists (headless CLI, plain terminal), print numbered options in chat and **stop until the user replies explicitly**.
2. **Plan-before-approval rule.** Whenever a workflow presents a spec or plan for approval (`/sdlc-spec`, `/sdlc-plan`, `/ticket-plan`), output the full spec or plan in the assistant message and end the turn (or ensure the full text is visible before prompting). Never bury an unread plan behind a modal dialog.
3. **Read-only independent verification.** When a workflow requests a fresh verifier or independent reviewer (`/sdlc-review deep`, `/sdlc-build`, `/review`, `/review-pr`), spawn a separate read-only subagent with **only** the pinned artifacts, diff range, and repo path (never pass your reasoning or chat history). If the runtime does not support subagents, run an explicit second-pass read-only verification against the actual files and test output, and disclose that it ran in-session rather than in an isolated subagent.
4. **Canonical paths.** Always resolve shared gates via `~/.agents/dev-agent-kit/shared/<file>.md`, SDLC templates via `~/.agents/dev-agent-kit/templates/sdlc/<file>`, and skills via `~/.agents/skills/<name>/SKILL.md`.
