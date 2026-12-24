---
id: "2026-12-24-host-on-vercel"
feature: "docs-site"
date: "2026-12-24"
kind: "technical"
status: "accepted"
supersedes: null
---

# Decision: Host the docs site on Vercel

## Context

The site should be reachable at `iamsainikhil.com/dev-agent-kit`. That domain is served by the portfolio app on Vercel. GitHub redirects project pages under `iamsainikhil.github.io` to the same domain, so a GitHub Pages deployment returns 404 at both addresses.

## Decision

Deploy the site as its own Vercel project from `vercel.json`. The portfolio app forwards `/dev-agent-kit` to it with a rewrite in `next.config.ts`, as it does for `/qr-canvas` and `/short-links`.

## Alternatives considered

- **GitHub Pages behind the same rewrite:** needs the custom domain removed from the `iamsainikhil.github.io` repository, which changes what that address shows.
- **GitHub Pages alone:** can't answer requests for a domain that points at Vercel.

## Consequences

- **Upside:** Same setup as the other apps on the domain, with a preview deployment for each pull request.
- **Trade-off:** The public address depends on a rewrite in another repository. The build and tests run on Vercel, not in GitHub Actions.
