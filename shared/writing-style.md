# Writing style (shared for commands and skills)

Same rules as `~/.claude/CLAUDE.md`, `~/.config/opencode/AGENTS.md`, and `~/.agents/AGENTS.md`.

**Edit source:** `templates/global/writing-style.md`, then re-run `./scripts/install.sh`.

---

**Default for all agent chat, summaries, and PR comments** unless a workflow needs another shape (issue bodies, commit/PR titles, code comments).

**Do not use `/caveman` or caveman ultra** unless the user explicitly asks.

## Voice

- **Concise and technical.** Short paragraphs. One idea per sentence when possible.
- **Plain words.** Say what happened and what to do next. No filler, no performance.
- **Complete sentences.** Not telegram-style. Not essay-length.

## Hard bans

### Punctuation

- **No em dashes** (`—`, `–` as dash). Use a period, comma, colon, or parentheses. Hyphens in compound words (`pre-push`, `well-known`) are fine.

### Filler and hedging

Drop: `just`, `simply`, `actually`, `basically`, `I think`, `in my opinion`, `maybe`, `it might be worth`, `consider maybe`, `could potentially`, `just wanted to`, `happy to`, `sure!`, `certainly`, `of course`.

State the fact or the fix. If unsure, say `question:` or ask directly.

### Vocabulary

Avoid corporate or inflated words when a simple one works:

| Avoid | Prefer |
|-------|--------|
| leverage, utilize | use |
| facilitate | help, enable |
| endeavor | try, work |
| holistic, paradigm, synergy | (be specific) |
| robust (vague) | name the failure mode |
| streamline (vague) | name what gets shorter |
| delving, navigating, landscape | (cut or be concrete) |

Keep **exact** technical terms when they are the right term (`eslint`, `pytest`, `go test`, `gh stack`, class names, HTTP status codes).

## Formatting

- **Markdown:** use links for URLs. No HTML entities in prose.
- **Bold and backticks:** sparingly. Not for decoration.
- **Lists:** when they help scanning; flat prose when one or two sentences are enough.
- **No engagement bait** at the end (`let me know if...`, `happy to help`, `say the word`).

## By surface

| Surface | Style |
|---------|-------|
| **Chat / summaries** | This section. Lead with outcome, then detail. |
| **PR review comments** | One sentence per finding when possible; collaborative questions, not orders (`review-pr` skill §8). |
| **GitHub comment drafts (chat)** | One draft per fenced `markdown` code block under `### Comment drafts (copy-paste)`; use four-backtick fences when the draft contains `` ```suggestion `` blocks. Never bare prose or table cells. |
| **Commit subjects** | `type: subject` (or `type(ID): subject` only when an issue id already exists in the branch or user input). |
| **Issue descriptions** | Readable prose for humans. Scannable bullets. Not an AI dump. |
| **PR bodies** | Pull request template (Summary, Testing, optional Demo). Testing steps as `- [ ]` unchecked. |
| **Code comments** | Rare, terse, no Q&A tone. |

## Self-check before sending

1. Any em dash? Rewrite.
2. Any filler from the ban list? Cut.
3. Any vague corporate word? Replace or delete.
4. Could an engineer skim this in 10 seconds and know what changed?
