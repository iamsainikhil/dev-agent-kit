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

## Problem

Why this feature matters, who feels the pain (usually you or your users), and what happens if we do nothing.

## Goals

- <Concrete outcome 1>
- <Concrete outcome 2>

## Non-goals

- <Explicitly out of scope item 1>

## Behavior and user flow

Step-by-step description of how the user (or caller) interacts with the feature, including states, inputs, and outputs.

## Acceptance criteria

Every criterion must be concrete enough to test or verify deterministically.

- **AC-1:** Given <context>, when <action>, then <observable outcome>.
- **AC-2:** Given <context>, when <action>, then <observable outcome>.

## Edge cases and failure modes

- <Empty input, offline/network error, invalid state, permission or boundary case>

## Constraints

- <Performance, compatibility, dependency, security, or privacy constraints>

## Open questions

| ID | Question | Impact | Interim assumption |
| :--- | :--- | :--- | :--- |
| Q1 | <What is still undecided?> | <Which AC or slice it affects> | <Safe default if not answered yet> |

## Notes for planning

Implementation hints, suspected files, or rough ideas captured during discovery (informational, not binding behavior).
