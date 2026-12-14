# Accessibility gate (shared)

UI built through **`/ticket-plan` → `/ticket-build` → `/ticket-ship`** (and reviewed via **`/review`**, **`/review-pr`**) must not ship with avoidable a11y regressions.

**Skip this gate** when the diff is backend-only (API, DB, jobs, config, docs) with **no** user-facing HTML/React/Smarty/LESS UI change.

## When

| Stage | Action |
|-------|--------|
| **`/ticket-plan` §3a** | UI work includes an **Accessibility** subsection (keyboard path, labels, focus, live updates, existing components). |
| **`/ticket-build` §4a** | Apply the build rules below while implementing UI. |
| **`/ticket-build` §4c** | User validation includes keyboard tab-through + primary actions (see **Verify**). |
| **`/ticket-ship` §7f-pre C** | Parity checklist **Accessibility** row when UI files in diff. |
| **`/review` / `/review-pr`** | Flag verified a11y gaps on UI diffs (`must` / `should`). |

## Build rules (UI — mandatory)

1. **Prefer design-system components** already in the project before custom widgets. Read their docs for built-in roles, labels, and keyboard behavior.
2. **Semantic HTML first** — `<button>` for actions, `<a href>` for navigation, `<label>` + `<input>`, headings in order. No `<div onClick>` / `<span onClick>` for primary interactions.
3. **Names for every control** — visible `<label htmlFor=…>` or `aria-label` / `aria-labelledby`. Placeholders are not labels. Icon-only buttons need accessible names.
4. **Keyboard** — all interactive controls reachable by Tab; logical focus order matches visual order; Enter/Space activate buttons and custom controls; no `tabIndex={0}` on non-interactive wrappers unless required.
5. **Focus management** — modals/dialogs/menus: trap focus while open, **Escape** closes, return focus to trigger on close. Do not leave focus on `display:none` or unmounted nodes.
6. **Dynamic updates** — loading, errors, success, and async counts: use `aria-live` / `role="status"` / `role="alert"` (polite vs assertive) so screen readers hear state changes without stealing focus unnecessarily.
7. **Color and state** — do not rely on color alone for meaning (errors, selected, disabled). Use the project's tokens, not raw hex from Figma. Disabled controls need more than grayed color (`disabled`, `aria-disabled`, or visible text).
8. **Images and media** — meaningful `alt` text; decorative images `alt=""`. Video/audio: captions or text alternative when ticket requires it.
9. **Forms** — associate errors with fields (`aria-describedby`, `aria-invalid`). Required fields marked accessibly (`required` or `aria-required`).
10. **Smarty / classic PHP templates** — preserve semantic elements; do not strip headings or labels for styling. Match React admin patterns when the surface is hybrid.

## Verify (§4c handoff — UI work)

Before phase 6 / ship, confirm (agent notes in summary; user validates in browser):

- [ ] Tab through every new/changed interactive control in visual order
- [ ] Enter/Space activates primary actions (buttons, toggles, menu items)
- [ ] Modal or drawer: focus trapped, Escape closes, focus returns to opener
- [ ] Error/success messages announced or visible without color-only cue

Optional: VoiceOver/NVDA spot-check on the critical path when the change is high-traffic or modal-heavy.

## Review triggers (flag when verified)

| Issue | Typical severity |
|-------|------------------|
| Click-only `<div>` / missing keyboard path | `must` |
| Control with no accessible name | `must` |
| Modal without focus trap or Escape | `should` |
| Async state change with no live region | `should` |
| Error indicated by color only | `should` |
| Heading level skip hurting structure | `nit` / `should` |

Detail for reviewers: **`review-pr` skill §4**. User-visible strings: also **`i18n-gate.md`**.
