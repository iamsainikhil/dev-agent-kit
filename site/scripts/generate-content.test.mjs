import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { BASE, REPO_ROOT, REPO_URL, generate, loadRepo, renderPages, rewriteBody } from './generate-content.mjs';

const FIXTURE = {
  'commands/README.md': '# Commands\n',
  'commands/ship.md': '---\ndescription: Ship <feature> work\nargument-hint: "[feature]"\n---\n\nRead and follow `~/.agents/skills/ship-it/SKILL.md`.\n',
  'commands/find-skills.md': '---\ndescription: Find skills\n---\n\nSee `~/.agents/skills/find-skills/SKILL.md`.\n',
  'skills/ship-it/SKILL.md': '---\nname: ship-it\ndescription: >-\n  Ship a feature\n  safely.\n---\n\n# Ship it\n\nFollow `~/.agents/dev-agent-kit/shared/commit-gate.md`.\n',
  'skills/ship-it/references/notes.md': '# Notes\n',
  'shared/README.md': '# Shared\n\n| File | Purpose |\n| :--- | :--- |\n| [commit-gate.md](commit-gate.md) | Ask before `git commit`. |\n',
  'shared/commit-gate.md': '# Commit gate (shared)\n\nAsk first.\n',
  'docs/commands-catalog.md': '# Catalog\n\n## Git & delivery\n\n| Command | Skill | Use when |\n| :--- | :--- | :--- |\n| `/ship` | `ship-it` | Shipping |\n| `/find-skills` | *(external)* | Searching |\n',
};

function fixture(t, overrides = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'site-generator-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  for (const [file, content] of Object.entries({ ...FIXTURE, ...overrides })) {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), content);
  }
  return root;
}

const render = (root) => renderPages(loadRepo(root));

test('command page shows description, argument hint, group and backing skill', (t) => {
  const page = render(fixture(t)).get('commands/ship.md');
  assert.match(page, /^title: "\/ship"$/m);
  assert.match(page, /^Ship &lt;feature> work$/m);
  assert.ok(page.includes('```text\n/ship [feature]\n```'));
  assert.ok(page.includes(`[\`ship-it\`](${BASE}skills/ship-it/)`));
  assert.ok(page.includes(`[Git & delivery](${BASE}commands/#git--delivery)`));
  assert.ok(!page.includes('~/.agents'));
});

test('external command links to skills.sh', (t) => {
  const page = render(fixture(t)).get('commands/find-skills.md');
  assert.ok(page.includes('**Backing skill:** [skills.sh](https://skills.sh/)'));
});

test('skill page folds the description, lists supporting files and keeps the body', (t) => {
  const page = render(fixture(t)).get('skills/ship-it.md');
  assert.match(page, /^description: "Ship a feature safely\."$/m);
  assert.ok(page.includes(`[references/notes.md](${REPO_URL}/blob/main/skills/ship-it/references/notes.md)`));
  assert.ok(page.includes(`Follow [\`commit-gate.md\`](${BASE}shared/commit-gate/).`));
  assert.ok(!page.includes('# Ship it'));
});

test('shared page drops the title suffix and lists the skills that use it', (t) => {
  const page = render(fixture(t)).get('shared/commit-gate.md');
  assert.match(page, /^title: "Commit gate"$/m);
  assert.ok(page.includes(`**Used by:** [\`ship-it\`](${BASE}skills/ship-it/)`));
});

test('descriptions keep tags inside code spans and escape pipes in tables', (t) => {
  const pages = render(fixture(t, {
    'skills/ship-it/SKILL.md': '---\ndescription: Run `/ship <a|b>` on <name>\n---\n\n# Ship it\n',
  }));
  assert.match(pages.get('skills/ship-it.md'), /^Run `\/ship <a\|b>` on &lt;name>$/m);
  assert.ok(pages.get('skills.md').includes('Run `/ship <a\\|b>` on &lt;name> |'));
});

test('commands index lists every command under its group', (t) => {
  const page = render(fixture(t)).get('commands.md');
  assert.match(page, /^## Git & delivery$/m);
  assert.ok(page.includes(`| [\`/ship\`](${BASE}commands/ship/) | [\`ship-it\`](${BASE}skills/ship-it/) | Shipping |`));
  assert.ok(page.includes(`| [\`/find-skills\`](${BASE}commands/find-skills/) | [skills.sh](https://skills.sh/) | Searching |`));
});

test('body rewriting leaves fences and placeholders alone and escapes tags', (t) => {
  const repo = loadRepo(fixture(t));
  const fence = '```sh\ncat ~/.agents/skills/ship-it/SKILL.md <name>\n```';
  const rewrite = (body) => rewriteBody(repo, body, 'skills/ship-it/SKILL.md');
  assert.equal(rewrite(fence), fence);
  assert.equal(rewrite('Use `~/.agents/skills/<name>/SKILL.md`'), 'Use `~/.agents/skills/<name>/SKILL.md`');
  assert.equal(rewrite('Pick <name> or `<name>`'), 'Pick &lt;name> or `<name>`');
  assert.equal(rewrite('Run `/ship`'), `Run [\`/ship\`](${BASE}commands/ship/)`);
  assert.equal(
    rewrite('[notes](references/notes.md#top)'),
    `[notes](${REPO_URL}/blob/main/skills/ship-it/references/notes.md#top)`,
  );
  assert.equal(rewrite('[`x`](https://example.com)'), '[`x`](https://example.com)');
  assert.equal(rewrite('[gate](../../shared/commit-gate.md "Gate")'), `[gate](${BASE}shared/commit-gate/ "Gate")`);
  assert.equal(rewrite('See `commit-gate.md`'), `See [\`commit-gate.md\`](${BASE}shared/commit-gate/)`);
  const listFence = '- ```sh\n  echo <name>\n  ```\n- Pick <name>';
  assert.equal(rewrite(listFence), listFence.replace('Pick <', 'Pick &lt;'));
});

const CATALOG = FIXTURE['docs/commands-catalog.md'];
const SKILL = FIXTURE['skills/ship-it/SKILL.md'];
const FAILURES = {
  'missing description': [{ 'commands/ship.md': '---\nargument-hint: "[x]"\n---\n' }, /ship\.md: frontmatter 'description'/],
  'missing frontmatter': [{ 'commands/ship.md': '# Ship\n' }, /ship\.md: missing YAML frontmatter/],
  'invalid YAML': [{ 'commands/ship.md': '---\ndescription: Ship (phase 1: go)\n---\n' }, /ship\.md: invalid YAML/],
  'non-string argument hint': [{ 'commands/ship.md': '---\ndescription: Ship\nargument-hint: [x]\n---\n' }, /'argument-hint' must be a string/],
  'description cut off by a comment': [{ 'commands/ship.md': '---\ndescription: Resolve issue #12 now\nargument-hint: "[x]"\n---\n' }, /'description' is cut off/],
  'last frontmatter line cut off by a comment': [{ 'commands/ship.md': '---\ndescription: Resolve issue #12 now\n---\n' }, /'description' is cut off/],
  'dangling skill in a command': [{ 'commands/ship.md': `${FIXTURE['commands/ship.md']}\n\`~/.agents/skills/gone/SKILL.md\`\n` }, /commands\/ship\.md: reference to missing file/],
  'relative reference definition': [{ 'skills/ship-it/SKILL.md': `${SKILL}\n[x]: gone.md\n` }, /relative reference definition/],
  'dangling titled link': [{ 'skills/ship-it/SKILL.md': `${SKILL}\n[x](gone.md "Gone")\n` }, /missing file 'skills\/ship-it\/gone\.md'/],
  'dangling skill': [{ 'skills/ship-it/SKILL.md': `${SKILL}\n\`~/.agents/skills/gone/SKILL.md\`\n` }, /missing file 'skills\/gone\/SKILL\.md'/],
  'dangling gate in a fence': [{ 'skills/ship-it/SKILL.md': `${SKILL}\n\`\`\`\n~/.agents/dev-agent-kit/shared/gone.md\n\`\`\`\n` }, /missing file 'shared\/gone\.md'/],
  'dangling relative link': [{ 'skills/ship-it/SKILL.md': `${SKILL}\n[x](gone.md)\n` }, /missing file 'skills\/ship-it\/gone\.md'/],
  'short catalog row': [{ 'docs/commands-catalog.md': `${CATALOG}| \`/ship\` | \`ship-it\` |\n` }, /row has 2 cells, expected 3/],
  'command missing from catalog': [{ 'commands/extra.md': '---\ndescription: Extra\n---\n' }, /missing from the catalog: extra/],
  'catalog command without a file': [{ 'docs/commands-catalog.md': `${CATALOG}| \`/gone\` | \`ship-it\` | Never |\n` }, /unknown command `\/gone`/],
  'catalog skill mismatch': [{ 'commands/ship.md': '---\ndescription: Ship\n---\n\nNothing here.\n' }, /doesn't reference it/],
  'gate missing from the index': [{ 'shared/new-gate.md': '# New gate\n' }, /gates without a purpose: new-gate/],
};
for (const [name, [overrides, expected]] of Object.entries(FAILURES)) {
  test(`fails the build: ${name}`, (t) => {
    const root = fixture(t, overrides);
    assert.throws(() => render(root), expected);
  });
}

test('regeneration picks up source edits and removes stale pages', (t) => {
  const root = fixture(t);
  const out = path.join(root, 'out');
  const command = path.join(out, 'content/docs/commands/ship.md');
  const stale = path.join(out, 'content/docs/commands/old.md');
  generate(root, out);
  fs.writeFileSync(stale, 'old');
  fs.writeFileSync(path.join(root, 'commands/ship.md'), FIXTURE['commands/ship.md'].replace('Ship <feature> work', 'New words'));
  generate(root, out);
  assert.match(fs.readFileSync(command, 'utf8'), /^New words$/m);
  assert.ok(!fs.existsSync(stale));
});

test('repository sources produce a page for every command, skill and gate', () => {
  const repo = loadRepo(REPO_ROOT);
  const pages = renderPages(repo);
  assert.equal(pages.size, repo.commands.size + repo.skills.size + repo.shared.size + 3);
  assert.equal(repo.groups.length, 5);
});
