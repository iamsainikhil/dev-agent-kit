# Find skills (Skills CLI ecosystem)

Read and follow the **`find-skills`** workflow from the installed skill (use the **first path that exists**):

1. **`~/.claude/skills/find-skills/SKILL.md`** — typical when the skill is installed globally for **Claude Code** (`npx skills add …`).
2. **`~/.cursor/skills/find-skills/SKILL.md`** — if you copied or symlinked the same skill for **Cursor**.

If **neither** file exists, explain that **`/find-skills`** needs the **find-skills** skill on disk: install packages with the **[Skills CLI](https://skills.sh/)** — e.g. **`npx skills find <query>`** and **`npx skills add <owner/repo@skill>`** — then run **`/find-skills`** again.

Then help the user discover and vet skills (leaderboard, search, install counts / source reputation) and suggest concrete **`npx skills add`** commands when they want to install — exactly as the skill describes.
