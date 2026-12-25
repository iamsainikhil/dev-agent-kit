// Widths are in rem, so they scale with the visitor's font size like the rest of the layout.
export const SIDE_MIN = 12;
const STORAGE_KEY = 'dev-agent-kit-panels';

// `panelHeadScript` serializes the constants and functions it lists into an inline <head> script.
// Those functions can't use anything else from this module.

/** Widest a sidebar can get without squeezing the main content, for a viewport width in rem. */
export function sideMax(viewport) {
  return Math.min(30, Math.max(18.75, viewport * 0.3));
}

/** Drops invalid saved values and fits the rest to the viewport. Unset widths use the CSS default. */
export function resolvePanels(saved, viewport) {
  const { left, right, leftClosed, rightClosed } = saved ?? {};
  const clamp = (value, min, max) =>
    Number.isFinite(value) ? Math.min(Math.max(value, min), max) : undefined;
  return {
    left: clamp(left, SIDE_MIN, sideMax(viewport)),
    right: clamp(right, SIDE_MIN, sideMax(viewport)),
    leftClosed: leftClosed === true,
    rightClosed: rightClosed === true,
  };
}

/** Returns the saved layout, or undefined when there is none or storage is unavailable. */
export function readPanels() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? undefined;
  } catch {
    return undefined;
  }
}

export function applyPanels(saved) {
  const root = document.documentElement;
  const viewport = root.clientWidth / parseFloat(getComputedStyle(root).fontSize);
  const panels = resolvePanels(saved, viewport);
  for (const name of ['left', 'right']) {
    if (panels[name] === undefined) root.style.removeProperty(`--pf-${name}-width`);
    else root.style.setProperty(`--pf-${name}-width`, `${panels[name]}rem`);
  }
  root.toggleAttribute('data-left-closed', panels.leftClosed);
  root.toggleAttribute('data-right-closed', panels.rightClosed);
}

export function savePanels(panels) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(panels));
  } catch {
    // Storage can be blocked or full. The layout still applies to the current page.
  }
}

/** Applies the saved layout before first paint, so pages don't flash the default widths. */
export function panelHeadScript() {
  const constants = Object.entries({ SIDE_MIN, STORAGE_KEY })
    .map(([name, value]) => `const ${name} = ${JSON.stringify(value)};`)
    .join('\n');
  const functions = [sideMax, resolvePanels, readPanels, applyPanels].map(String).join('\n');
  return `(() => {\n${constants}\n${functions}\ndocument.documentElement.toggleAttribute('data-panels', true);\napplyPanels(readPanels());\n})();`;
}
