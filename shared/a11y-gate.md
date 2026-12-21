# Accessibility gate (shared)

UI changes built through `/sdlc-plan`, `/sdlc-build`, `/ticket-plan`, `/ticket-build`, or reviewed via `/review` and `/review-pr` must not ship with avoidable accessibility regressions.

**Skip this gate** when the diff is backend-only (API, DB, CLI, jobs, config, docs) with no user-facing UI change.

## When

| Stage | Action |
| :--- | :--- |
| Planning (`/sdlc-plan` / `/ticket-plan`) | UI work notes keyboard path, accessible names, focus behavior, and existing UI components. |
| Build (`/sdlc-build` / `/ticket-build`) | Apply the build rules below while implementing UI. |
| Validation | Include keyboard tab-through and primary action checks (see Verify). |
| Review (`/review` / `/review-pr` / `/sdlc-ship`) | Flag verified a11y gaps on UI diffs (`must` / `should`). |

## Build rules (UI)

1. **Prefer existing UI primitives** in the project's component library before building custom widgets.
2. **Semantic HTML first:** `<button>` for actions, `<a href>` for navigation, `<label>` + `<input>`, headings in order. Avoid `<div onClick>` or `<span onClick>` for primary interactions.
3. **Accessible names for every control:** visible `<label htmlFor=...>`, `aria-label`, or `aria-labelledby`. Placeholders are not labels. Icon-only buttons require accessible names.
4. **Keyboard access:** all interactive controls reachable by Tab in logical visual order; Enter/Space activate buttons and custom controls; avoid `tabIndex={0}` on non-interactive wrappers unless required.
5. **Focus management:** modals, dialogs, and menus trap focus while open, close on Escape, and return focus to the trigger on close.
6. **Dynamic updates:** loading states, errors, success banners, and live counts use `aria-live`, `role="status"`, or `role="alert"` as appropriate.
7. **Color and state:** do not rely on color alone for errors, selection, or disabled state. Use existing design tokens where available.
8. **Images and media:** meaningful `alt` text; decorative images use `alt=""`.
9. **Forms:** associate error text with fields (`aria-describedby`, `aria-invalid`) and mark required fields accessibly (`required` or `aria-required`).

## Verify (UI handoff)

Before shipping, confirm (or list as manual UI verification items):

- [ ] Tab through every new or changed interactive control in visual order
- [ ] Enter and Space activate primary actions (buttons, toggles, menu items)
- [ ] Modal or drawer traps focus, Escape closes it, and focus returns to the opener
- [ ] Error and success states are announced or visible without a color-only cue

## Review triggers (flag when verified)

| Issue | Typical severity |
| :--- | :--- |
| Click-only `<div>` / missing keyboard path | `must` |
| Control with no accessible name | `must` |
| Modal without focus trap or Escape | `should` |
| Async state change with no live region | `should` |
| Error indicated by color only | `should` |
| Heading level skip hurting document outline | `nit` / `should` |
