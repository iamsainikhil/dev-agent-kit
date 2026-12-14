# Linkify code references
/title: Linkify code references
/visibility: private

Turn code references (`File.php:67`, `File.php:245-246` or File.php:7) in a markdown document into clickable GitHub links. Searches the repo to resolve each filename to its full path, then rewrites every match in-place.

Read and follow: `~/.cursor/skills/linkify-code-refs/SKILL.md` (from this bundle: `cursor/skills/linkify-code-refs/SKILL.md`)

Pass the target file path as an argument, or run without an argument to process the document currently in context.
