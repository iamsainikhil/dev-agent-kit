# HTML shell for PR review artifacts

Implementation companion to [html-playbook.md](html-playbook.md). One file on disk; all CSS and JS inline.

## Design goals

- High information density without clutter (tables, tabs, SVG, diff annotations)
- Readable in one pass: TL;DR first, then drill-down
- Mobile-friendly layout; print-friendly export
- Accessible: semantic landmarks, `summary`/`details`, focusable controls

## Severity colors (CSS variables)

```css
:root {
  --bg: #0f1419;
  --surface: #1a2332;
  --text: #e7ecf3;
  --muted: #9aa8bc;
  --critical: #ff6b6b;
  --high: #ffa94d;
  --medium: #ffd43b;
  --low: #69db7c;
  --accent: #74c0fc;
  --border: #2d3a4f;
  --blocking: var(--critical);
  --major: var(--high);
  --question: var(--medium);
  --nit: var(--muted);
  --nice: var(--low);
}
@media (prefers-color-scheme: light) {
  :root {
    --bg: #f8f9fa;
    --surface: #fff;
    --text: #212529;
    --muted: #6c757d;
    --border: #dee2e6;
  }
}
```

## Skeleton (tabs + sidebar + copy actions)

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>PR #NUM — Review walkthrough</title>
  <style>
    /* layout: .app { display: grid; grid-template-columns: 260px 1fr; } */
    /* @media (max-width: 900px) { .app { grid-template-columns: 1fr; } } */
    /* .tabs input[type=radio] + label + .panel { display:none } */
    /* .tabs input:checked + label + .panel { display:block } */
    /* .summary-table, .file-map { width:100%; border-collapse: collapse; } */
    /* .diff-layout { display:grid; grid-template-columns: 12rem 1fr; gap:0.5rem; } */
    /* .margin-notes .note.blocking { border-left: 3px solid var(--blocking); } */
    /* .hidden { display: none !important; } */
    @media print { .sidebar, .tab-labels, .toolbar { display: none; } details { display: block; } }
  </style>
</head>
<body>
  <div class="app">
    <aside class="sidebar">
      <h1>PR #NUM</h1>
      <p class="meta"><a href="PR_URL">PR title</a></p>
      <p class="meta">Author · base ← head · +A −D · N files</p>
      <p class="meta">Mode: reviewer | author briefing</p>
      <div class="toolbar">
        <button type="button" id="copy-md">Copy markdown summary</button>
        <button type="button" id="copy-questions">Copy open questions</button>
      </div>
      <div class="filters">
        <span>Filter decisions</span>
        <button type="button" data-filter="all">All</button>
        <button type="button" data-filter="critical">Critical</button>
        <button type="button" data-filter="high">High</button>
        <button type="button" data-filter="medium">Medium</button>
        <button type="button" data-filter="low">Low</button>
      </div>
      <nav id="toc" aria-label="Decision areas"></nav>
    </aside>

    <main>
      <section class="tldr" id="tldr">
        <h2>TL;DR</h2>
        <ul><!-- 3–5 bullets --></ul>
        <p class="recommendation"><strong>Reviewer stance:</strong> …</p>
      </section>

      <table class="summary-table" aria-label="Decision summary">
        <thead><tr><th>Severity</th><th>Area</th><th>Decision</th><th></th></tr></thead>
        <tbody><!-- rows with <a href="#area-N">Jump</a> --></tbody>
      </table>

      <div class="tabs">
        <input type="radio" name="tab" id="tab-overview" checked />
        <label class="tab-labels" for="tab-overview">Overview</label>
        <section class="panel" id="panel-overview">
          <!-- intent, scope check, optional inline SVG diagram -->
          <table class="file-map"><!-- Path, delta, subsystem, depth --></table>
        </section>

        <input type="radio" name="tab" id="tab-decisions" />
        <label class="tab-labels" for="tab-decisions">Decisions</label>
        <section class="panel" id="panel-decisions">
          <article class="area-card" id="area-1" data-severity="high">
            <header>
              <span class="badge high">high</span>
              <h2>Area title</h2>
            </header>
            <p><strong>Files:</strong> <a href="GITHUB_BLOB_URL">path</a></p>
            <details open><summary>What changed</summary><p>…</p></details>
            <details open><summary>Decision / risk</summary><p>…</p></details>
            <details><summary>Options</summary><ul><li>…</li></ul></details>
            <details open><summary>Expected outcome</summary><p>…</p></details>
            <details><summary>Reviewer actions</summary><ul class="checklist"><li>…</li></ul></details>
          </article>
        </section>

        <input type="radio" name="tab" id="tab-diffs" />
        <label class="tab-labels" for="tab-diffs">Diffs</label>
        <section class="panel" id="panel-diffs">
          <!-- diff-block per hot file: margin-notes + pre.diff -->
        </section>

        <input type="radio" name="tab" id="tab-questions" />
        <label class="tab-labels" for="tab-questions">Open questions</label>
        <section class="panel" id="panel-questions">
          <ol id="open-questions"><li>… <button type="button" class="copy-one">Copy</button></li></ol>
        </section>
      </div>

      <footer>
        <p>Generated YYYY-MM-DD · <code>/pr-review-artifact</code> · <a href="PR_URL">PR</a></p>
      </footer>
    </main>
  </div>

  <script>
    (function () {
      var cards = document.querySelectorAll('.area-card');
      var toc = document.getElementById('toc');
      cards.forEach(function (card) {
        var h = card.querySelector('h2');
        if (!h || !toc) return;
        var a = document.createElement('a');
        a.href = '#decisions-' + card.id;
        a.textContent = h.textContent;
        a.className = 'toc-' + card.getAttribute('data-severity');
        toc.appendChild(a);
      });
      document.querySelectorAll('[data-filter]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var f = btn.getAttribute('data-filter');
          cards.forEach(function (card) {
            card.classList.toggle('hidden', f !== 'all' && f !== card.getAttribute('data-severity'));
          });
        });
      });
      var tldr = document.getElementById('tldr');
      var prUrl = 'PR_URL';
      document.getElementById('copy-md').addEventListener('click', function () {
        var text = '## PR review walkthrough\\n' + prUrl + '\\n\\n' + (tldr ? tldr.innerText : '');
        navigator.clipboard.writeText(text);
      });
      document.getElementById('copy-questions').addEventListener('click', function () {
        var ol = document.getElementById('open-questions');
        navigator.clipboard.writeText(ol ? ol.innerText : '');
      });
    })();
  </script>
</body>
</html>
```

Wire `copy-md` to include severity counts and top 3 decisions (build string in JS from DOM, not hard-coded).

## GitHub blob URL pattern

```
https://github.com/{owner}/{repo}/blob/{headRefName}/{path}#L{start}-L{end}
```

## Optional inline SVG (data flow)

Keep SVG under ~80 lines: `<rect>`, `<text>`, `<path marker-end="url(#arrow)">`. Label nodes with subsystem names from the PR, not generic "Service A".

## Content tone

- **What changed:** neutral, specific
- **Decision / risk:** question or "confirm X because Y"
- **Expected outcome:** observable if shipped unchanged
- **Diff annotations:** tie each note to one line or hunk; no orphan warnings
