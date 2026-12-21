# i18n gate (shared)

When the repository translates user-visible copy, new strings must use that system. Do not add hardcoded copy next to strings that are already extracted.

**Skip** when the diff has no new or changed user-facing copy (backend-only, or a refactor that does not change text).

## When

| Stage | Action |
|-------|--------|
| **`/sdlc-plan` / `/ticket-plan`** | If the change shows new copy, the plan lists the strings and which existing i18n helper they should use. |
| **`/sdlc-build` / `/ticket-build`** | Match the wrapper, namespace, and file style already used beside the change. Add translator context when the English is ambiguous. |
| **`/sdlc-ship` / `/ticket-ship` §7f-pre** | Parity row **i18n** when copy changed. |
| **`/review` / `/review-pr`** | Flag bare strings next to translated siblings, missing context, and concatenation that translators cannot extract. |

## Rules

1. Reuse the helper and namespace already used in the same feature. Do not invent a second i18n API.
2. Keep placeholders named and stable. Do not build a sentence by joining translated fragments.
3. Plurals use the project's plural helper.
4. Translator notes are one or two sentences: who sees the string, and what a variable means. Do not repeat the English alone.
5. If the repository has no i18n layer, leave the copy as the neighboring files do and say that in the plan.
