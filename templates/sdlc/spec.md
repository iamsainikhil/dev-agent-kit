---
feature: "<feature-id>"
title: "<Feature Title>"
status: "spec" # idea | spec | planned | building | shipped | paused
version: 1
created: "<YYYY-MM-DD>"
updated: "<YYYY-MM-DD>"
sources: [] # e.g. ["conversation", "github-issue:#42", "docs/notes.md"]
open_questions: []
---

# Spec: <Feature Title>

## Summary

Lead with what changes and why in 2 to 4 sentences. Flag material exclusions, failure behavior, and open choices here, linking to their sections below. Do not recap every requirement.

## Problem

Why this feature matters, who feels the pain (you or your users), and what happens if we do nothing.

## Goals

- <Concrete outcome 1>
- <Concrete outcome 2>

## Non-goals

- <Explicitly out of scope item 1>

## Behavior and user flow

Step-by-step description of how the user (or caller) interacts with the feature, including inputs, outputs, and state transitions.

For UI changes, group by user action so a reviewer can scan what changes, what stays, pending/loading/locked states, failure recovery, and what the user can do next. Put any unresolved state right beside the action with a link to `## Open questions`.

## Acceptance criteria

Write each observable outcome once. Every rule must be testable, without adding boilerplate `Test:` sentences for directly observable rules. Add a worked example only where it distinguishes plausible outcomes or clarifies a boundary, limit, retry, or interaction. Keep exact limits and binding values; label only genuinely illustrative numbers as illustrative.

- **AC-1:** <Concrete, observable rule or Given/When/Then outcome>.
- **AC-2:** <Concrete, observable rule or Given/When/Then outcome>.

## Edge cases and failure modes

- <Empty input, offline/network error, invalid state, permission or boundary case, and recovery behavior>

## Constraints

- <Performance, compatibility, dependency, security, or privacy constraints>

## Open questions

| ID | Question | Impact | Interim assumption |
| :--- | :--- | :--- | :--- |
| Q1 | <What is still undecided?> | <Which AC or slice it affects> | <Safe default if not answered yet> |

## Notes for planning

Implementation hints, suspected files, or rough ideas captured during discovery (informational, not binding behavior).
