# Docs

Two kinds of pages live here. Read the first kind. Leave the second kind to the agent unless you are changing a command.

## For you

| Page | Read it when |
| :--- | :--- |
| [PERSONAL_AI_WORKFLOWS.md](PERSONAL_AI_WORKFLOWS.md) | You want the shape of a session: feature, already-built branch, someone else's pull request, architecture, or a metered afternoon. |
| [cursor-commands-catalog.md](cursor-commands-catalog.md) | You want every `/command` in one index, with the moment it is for. |
| [claude-commands-catalog.md](claude-commands-catalog.md) | Same commands, loaded from `~/.claude/commands/`. |

The narrative versions, with the pipeline drawn out, are the repo [README](../README.md), the [command guide](../cursor/commands/README.md), and the [skill guide](../cursor/skills/README.md).

## For the agent

[implement-ticket-reference.md](implement-ticket-reference.md) is the long form of plan, build, and ship. Commands tell the agent to read **one** section. Reading the whole file into a session wastes the context those commands are trying to protect.

Install copies that file to `~/.cursor/docs/` and `~/.claude/docs/` so the commands can find it after the symlinks are in place.
