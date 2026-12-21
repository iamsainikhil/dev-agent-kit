# Build gate (shared)

Referenced by `/sdlc-ship`, `/ticket-ship` §7a, `/pull-request`, and `/split-to-prs`.

**When:** Before opening a pull request or marking it ready, if the diff touches code the project's CI builds.

**How:** Run the production build commands the repository documents (README, package scripts, Makefile, or CI config). Do not invent a build. If CI lists several required builds, run each one.

**Pass:** each command exits 0.

**Fail:** fix, re-run, and do not open the pull request on a red build.

**Skip:** docs-only diffs, and repositories with no build step.

**Chained slices:** run the build on each slice branch tip before opening that slice's pull request.

**Local iteration:** use the project's dev server during `/sdlc-build` or `/ticket-build`. That does not replace this gate.
