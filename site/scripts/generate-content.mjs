import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderMermaidSVG } from 'beautiful-mermaid';
import { parseDocument } from 'yaml';

export const BASE = '/dev-agent-kit/';
export const REPO_URL = 'https://github.com/iamsainikhil/dev-agent-kit';
export const REPO_ROOT = fileURLToPath(new URL('../../', import.meta.url));
export const GUIDES = [
  { source: 'INSTALL.md', slug: 'install' },
  { source: 'docs/sdlc-guide.md', slug: 'guides/sdlc-guide' },
  { source: 'docs/PERSONAL_AI_WORKFLOWS.md', slug: 'guides/personal-ai-workflows' },
];

const SITE_SRC = fileURLToPath(new URL('../src/', import.meta.url));
const CATALOG = 'docs/commands-catalog.md';
const SHARED_INDEX = 'shared/README.md';
const SKILLS_SH = 'https://skills.sh/';
const EXTERNAL_SKILLS = new Set(['find-skills']);

const INSTALLED_PATH_RE = /~\/\.agents\/(?:dev-agent-kit\/)?((?:skills\/[a-z0-9-]+|shared|docs|templates\/sdlc)\/[\w./-]*\w)/g;
const LINK_OR_CODE_RE = /(!?\[(?:`[^`]*`|[^[\]`])*\])\(([^()\s]+)(\s+"[^"]*")?\)|(`+)(?!`)(.+?)(?<!`)\4(?!`)/g;

export function splitFrontmatter(text, file) {
  const match = text.match(/^---\n([\s\S]*?)\n---\n/);
  if (!match) throw new Error(`${file}: missing YAML frontmatter`);
  const document = parseDocument(match[1]);
  if (document.errors.length) throw new Error(`${file}: invalid YAML frontmatter: ${document.errors[0].message}`);
  const data = document.toJS();
  if (typeof data?.description !== 'string' || !data.description.trim()) {
    throw new Error(`${file}: frontmatter 'description' must be a non-empty string`);
  }
  const hint = data['argument-hint'];
  if (hint !== undefined && typeof hint !== 'string') {
    throw new Error(`${file}: frontmatter 'argument-hint' must be a string`);
  }
  for (const key of ['description', 'argument-hint']) {
    if (document.get(key, true)?.comment) throw new Error(`${file}: frontmatter '${key}' is cut off by an unquoted ' #'`);
  }
  return { description: data.description.trim(), argumentHint: hint, body: text.slice(match[0].length) };
}

export function parseTables(markdown, file) {
  const tables = [];
  let heading = '';
  let table = null;
  for (const line of markdown.split('\n')) {
    if (!line.startsWith('|')) {
      table = null;
      if (line.startsWith('## ')) heading = line.slice(3).trim();
      continue;
    }
    const cells = line.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((cell) => cell.trim());
    if (!table) {
      table = { heading, header: cells, rows: [] };
      tables.push(table);
    } else if (cells.length !== table.header.length) {
      throw new Error(`${file}: table row has ${cells.length} cells, expected ${table.header.length}: ${line}`);
    } else if (!cells.every((cell) => /^:?-+:?$/.test(cell))) {
      table.rows.push(cells);
    }
  }
  return tables;
}

function assertSameNames(expected, actual, message) {
  const missing = [...expected].filter((name) => !actual.has(name));
  if (missing.length) throw new Error(`${message}: ${missing.join(', ')}`);
}

function slugify(heading) {
  return heading.toLowerCase().replace(/[^\w\- ]/g, '').replaceAll(' ', '-');
}

function readCatalog(root, commands, skills) {
  const seen = new Set();
  const groups = parseTables(fs.readFileSync(path.join(root, CATALOG), 'utf8'), CATALOG).map((table) => {
    if (table.header.join('|') !== 'Command|Skill|Use when' || !table.heading) {
      throw new Error(`${CATALOG}: expected a Command, Skill, Use when table under a heading, got: ${table.header.join(', ')}`);
    }
    const entries = table.rows.map(([commandCell, skillCell, useWhen]) => {
      const name = commandCell.match(/^`\/([a-z0-9-]+)`$/)?.[1];
      if (!commands.has(name)) throw new Error(`${CATALOG}: unknown command ${commandCell}`);
      if (seen.has(name)) throw new Error(`${CATALOG}: /${name} is listed twice`);
      seen.add(name);
      const skill = skillCell === '*(external)*' ? null : skillCell.match(/^`([a-z0-9-]+)`$/)?.[1];
      if (skill === null ? !EXTERNAL_SKILLS.has(name) : !skills.has(skill)) {
        throw new Error(`${CATALOG}: /${name} has unknown skill ${skillCell}`);
      }
      if (skill && !commands.get(name).body.includes(`~/.agents/skills/${skill}/SKILL.md`)) {
        throw new Error(`${CATALOG}: /${name} lists skill '${skill}', but commands/${name}.md doesn't reference it`);
      }
      return { name, skill, useWhen };
    });
    return { name: table.heading, slug: slugify(table.heading), commands: entries };
  });
  assertSameNames(commands.keys(), seen, `${CATALOG}: commands missing from the catalog`);
  return groups;
}

function readTitle(body, file) {
  const title = body.match(/^# (.+)$/m)?.[1];
  if (!title) throw new Error(`${file}: missing a top-level heading`);
  return title.replaceAll('`', '');
}

function readGuides(root) {
  return GUIDES.map(({ source, slug }) => {
    const body = fs.readFileSync(path.join(root, source), 'utf8');
    const intro = body.split(/\n{2,}/)[1]?.trim() ?? '';
    const description = /^[A-Z]/.test(intro) ? intro.replaceAll('`', '').replaceAll('\n', ' ') : undefined;
    return { source, slug, title: readTitle(body, source), description, body };
  });
}

function readShared(root) {
  const shared = new Map();
  for (const file of fs.readdirSync(path.join(root, 'shared')).sort()) {
    if (!file.endsWith('.md') || file === 'README.md') continue;
    const body = fs.readFileSync(path.join(root, 'shared', file), 'utf8');
    const title = readTitle(body, `shared/${file}`).replace(/ \(shared[^)]*\)$/, '');
    shared.set(file.slice(0, -3), { title, body });
  }
  for (const { rows } of parseTables(fs.readFileSync(path.join(root, SHARED_INDEX), 'utf8'), SHARED_INDEX)) {
    for (const [fileCell, purpose] of rows) {
      const name = fileCell.match(/\(([a-z0-9-]+)\.md\)$/)?.[1];
      if (!shared.has(name)) throw new Error(`${SHARED_INDEX}: unknown shared gate ${fileCell}`);
      shared.get(name).purpose = purpose;
    }
  }
  const described = new Set([...shared].filter(([, gate]) => gate.purpose).map(([name]) => name));
  assertSameNames(shared.keys(), described, `${SHARED_INDEX}: gates without a purpose`);
  return shared;
}

function listSupportingFiles(root, dir) {
  return fs
    .readdirSync(path.join(root, dir), { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && !entry.name.startsWith('.') && !entry.name.endsWith('.pyc'))
    .map((entry) => path.relative(root, path.join(entry.parentPath, entry.name)).split(path.sep).join('/'))
    .filter((file) => file !== `${dir}/SKILL.md`)
    .sort();
}

export function loadRepo(root) {
  const commands = new Map();
  for (const file of fs.readdirSync(path.join(root, 'commands')).sort()) {
    if (!file.endsWith('.md') || file === 'README.md') continue;
    const text = fs.readFileSync(path.join(root, 'commands', file), 'utf8');
    commands.set(file.slice(0, -3), splitFrontmatter(text, `commands/${file}`));
  }
  const skills = new Map();
  for (const entry of fs.readdirSync(path.join(root, 'skills'), { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith('.')) continue;
    const dir = `skills/${entry.name}`;
    const text = fs.readFileSync(path.join(root, dir, 'SKILL.md'), 'utf8');
    skills.set(entry.name, { ...splitFrontmatter(text, `${dir}/SKILL.md`), files: listSupportingFiles(root, dir) });
  }
  return {
    root,
    commands,
    skills,
    shared: readShared(root),
    guides: readGuides(root),
    groups: readCatalog(root, commands, skills),
  };
}

const sourceUrl = (file) => `${REPO_URL}/blob/main/${file}`;
const commandLink = (name) => `[\`/${name}\`](${BASE}commands/${name}/)`;
const skillLink = (name) => (name ? `[\`${name}\`](${BASE}skills/${name}/)` : `[skills.sh](${SKILLS_SH})`);
const sharedLink = (name) => `[\`${name}.md\`](${BASE}shared/${name}/)`;

function resolveRepoPath(repo, file, source) {
  const guide = GUIDES.find((entry) => entry.source === file);
  if (guide) return `${BASE}${guide.slug}/`;
  const [, area, name, rest] = file.match(/^(skills|shared)\/([\w-]+)(?:\.md|\/(.+))?$/) ?? [];
  if (area === 'skills' && EXTERNAL_SKILLS.has(name)) return SKILLS_SH;
  if (area === 'skills' && rest === 'SKILL.md' && repo.skills.has(name)) return `${BASE}skills/${name}/`;
  if (area === 'shared' && repo.shared.has(name)) return `${BASE}shared/${name}/`;
  if (file.startsWith('../') || !fs.existsSync(path.join(repo.root, file))) {
    throw new Error(`${source}: reference to missing file '${file}'`);
  }
  return sourceUrl(file);
}

function linkCodeSpan(repo, code, source) {
  const [installed] = code.matchAll(INSTALLED_PATH_RE);
  if (installed?.[0] === code) {
    const file = installed[1];
    const label = file.replace(/^skills\/([a-z0-9-]+)\/SKILL\.md$/, '$1').replace(/^shared\//, '');
    return `[\`${label}\`](${resolveRepoPath(repo, file, source)})`;
  }
  const gate = code.match(/^(?:shared\/)?([a-z0-9-]+)\.md$/)?.[1];
  if (repo.shared.has(gate) && source !== `shared/${gate}.md`) return sharedLink(gate);
  const command = code.match(/^\/([a-z0-9-]+)(?: |$)/)?.[1];
  return repo.commands.has(command) ? `[\`${code}\`](${BASE}commands/${command}/)` : null;
}

const escapeHtml = (text) => text.replace(/<(?=[A-Za-z/])(?!https?:)/g, '&lt;');

export function rewriteInline(repo, line, source) {
  let output = '';
  let last = 0;
  for (const match of line.matchAll(LINK_OR_CODE_RE)) {
    const [whole, label, target, title = '', , code] = match;
    output += escapeHtml(line.slice(last, match.index));
    last = match.index + whole.length;
    if (code !== undefined) {
      output += linkCodeSpan(repo, code.trim(), source) ?? whole;
    } else if (/^(?:[a-z]+:|#)/i.test(target)) {
      output += whole;
    } else {
      const [file, hash] = target.split('#');
      const resolved = resolveRepoPath(repo, path.posix.join(path.posix.dirname(source), file), source);
      output += `${label}(${resolved}${hash ? `#${hash}` : ''}${title})`;
    }
  }
  return output + escapeHtml(line.slice(last));
}

function checkReferences(repo, body, source) {
  for (const [, file] of body.matchAll(INSTALLED_PATH_RE)) resolveRepoPath(repo, file, source);
}

// The renderer silently drops flowchart statements it can't parse, so accept only the syntax it draws.
function countFlowchartEdges(definition) {
  const [header, ...statements] = definition.split('\n').map((line) => line.trim()).filter((line) => line && !line.startsWith('%%'));
  if (!/^(?:flowchart|graph)\b/.test(header)) return 0;
  let edges = 0;
  for (const statement of statements) {
    if (/^(?:subgraph|end|classDef|class|style|linkStyle|direction)\b/.test(statement)) continue;
    const bare = statement
      .replace(/"[^"]*"/g, '')
      .replace(/\|[^|]*\|/g, '')
      .replace(/(\w)(?:\[+[^[\]]*\]+|\(+[^()]*\)+|\{+[^{}]*\}+)/g, '$1');
    if (!/^\w+(?:-\w+)*(?:\s*(?:-->|---|-\.->|==>)\s*\w+(?:-\w+)*)*;?$/.test(bare)) {
      throw new Error(`unsupported flowchart syntax: ${statement}`);
    }
    edges += bare.match(/-->|---|-\.->|==>/g)?.length ?? 0;
  }
  return edges;
}

function renderDiagram(definition, heading, source) {
  // A left-to-right chart is wider than the content column.
  const vertical = definition.replace(/^(\s*(?:flowchart|graph)\s+)(?:LR|RL)\b/m, '$1TD');
  let svg;
  let expected;
  try {
    expected = countFlowchartEdges(definition);
    svg = renderMermaidSVG(vertical, {
      bg: 'var(--sl-color-bg)',
      fg: 'var(--sl-color-text)',
      font: 'system-ui',
      transparent: true,
      padding: 8,
      nodeSpacing: 16,
      layerSpacing: 32,
    });
  } catch (error) {
    throw new Error(`${source}: mermaid diagram under '${heading}' failed to render: ${error.message}`);
  }
  const drawn = svg.match(/class="edge"/g)?.length ?? 0;
  if (drawn < expected) {
    throw new Error(`${source}: mermaid diagram under '${heading}' drew ${drawn} of ${expected} edges`);
  }
  const inline = svg
    .replace(/^\s*@import .*\n/m, '')
    .replace(' style="', ' style="max-width:none;')
    .replace(/\n\s*\n/g, '\n');
  const label = `${heading.replace(/["`<>&]/g, '')} diagram`;
  return `<div class="mermaid-diagram" role="region" aria-label="${label}" tabindex="0" style="overflow-x:auto">\n${inline.trim()}\n</div>`;
}

export function rewriteBody(repo, body, source) {
  checkReferences(repo, body, source);

  let fence = null;
  let diagram = null;
  let heading = '';
  let titleDropped = false;
  const lines = [];
  for (const line of body.split('\n')) {
    if (fence) {
      const closing = line.match(/^[\s>]*(`{3,}|~{3,})\s*$/)?.[1];
      const closed = closing?.startsWith(fence);
      if (!diagram) lines.push(line);
      else if (closed) lines.push(renderDiagram(diagram.join('\n'), heading, source));
      else diagram.push(line);
      if (closed) fence = diagram = null;
      continue;
    }
    heading = line.match(/^#{2,6} (.+)$/)?.[1] ?? heading;
    const opening = line.match(/^[\s>]*(?:(?:[-*+]|\d+[.)])\s+)*(`{3,}(?=[^`]*$)|~{3,})\s*(\w*)/);
    if (opening) {
      fence = opening[1];
      if (opening[2] === 'mermaid') diagram = [];
      else lines.push(line);
    } else if (/^ {0,3}\[[^\]]+\]:\s*(?![a-z]+:|#)\S/i.test(line)) {
      throw new Error(`${source}: use an inline link instead of a relative reference definition: ${line}`);
    } else if (!titleDropped && line.startsWith('# ')) {
      titleDropped = true;
      heading ||= line.slice(2);
    } else {
      lines.push(rewriteInline(repo, line, source));
    }
  }
  if (fence) throw new Error(`${source}: unclosed code fence`);
  return lines.join('\n').trim();
}

function gatesUsedBy(repo, body) {
  return [...repo.shared.keys()].filter((name) => new RegExp(`(?<![\\w-])${name}\\.md`).test(body));
}

function page({ title, description, blocks }) {
  const frontmatter = ['---', `title: ${JSON.stringify(title)}`, description && `description: ${JSON.stringify(description)}`, '---'];
  return `${[frontmatter.filter(Boolean).join('\n'), ...blocks.filter(Boolean)].join('\n\n')}\n`;
}

const facts = (entries) =>
  entries.filter(([, value]) => value).map(([label, value]) => `- **${label}:** ${value}`).join('\n');

const table = (header, rows) =>
  [header, header.map(() => ':---'), ...rows].map((cells) => `| ${cells.join(' | ')} |`).join('\n');

const escapePipes = (text) => text.replace(/(?<!\\)\|/g, '\\|');

export function renderPages(repo) {
  const pages = new Map();
  const catalog = repo.groups.flatMap((group) => group.commands.map((command) => ({ ...command, group })));
  const commandsFor = (skill) => catalog.filter((command) => command.skill === skill).map(({ name }) => commandLink(name));

  for (const { name, skill, useWhen, group } of catalog) {
    const { description, argumentHint, body } = repo.commands.get(name);
    const source = `commands/${name}.md`;
    checkReferences(repo, body, source);
    pages.set(source, page({
      title: `/${name}`,
      description,
      blocks: [
        rewriteInline(repo, description, source),
        `\`\`\`text\n/${[name, argumentHint].filter(Boolean).join(' ')}\n\`\`\``,
        facts([
          ['Use when', rewriteInline(repo, useWhen, CATALOG)],
          ['Backing skill', skillLink(skill)],
          ['Argument hint', argumentHint && `\`${argumentHint}\``],
          ['Group', `[${group.name}](${BASE}commands/#${group.slug})`],
          ['Source', `[${source}](${sourceUrl(source)})`],
        ]),
      ],
    }));
  }

  for (const [name, { description, argumentHint, body, files }] of repo.skills) {
    const source = `skills/${name}/SKILL.md`;
    pages.set(`skills/${name}.md`, page({
      title: name,
      description,
      blocks: [
        rewriteInline(repo, description, source),
        facts([
          ['Commands', commandsFor(name).join(', ')],
          ['Argument hint', argumentHint && `\`${argumentHint}\``],
          ['Shared gates', gatesUsedBy(repo, body).map(sharedLink).join(', ')],
          ['Supporting files', files.map((file) => `[${file.slice(`skills/${name}/`.length)}](${sourceUrl(file)})`).join(', ')],
          ['Source', `[${source}](${sourceUrl(source)})`],
        ]),
        '---',
        rewriteBody(repo, body, source),
      ],
    }));
  }

  for (const [name, { title, purpose, body }] of repo.shared) {
    const source = `shared/${name}.md`;
    const users = [...repo.skills].filter(([, skill]) => gatesUsedBy(repo, skill.body).includes(name));
    pages.set(source, page({
      title,
      description: purpose.replaceAll('`', ''),
      blocks: [
        rewriteInline(repo, purpose, SHARED_INDEX),
        facts([
          ['Used by', users.map(([skill]) => skillLink(skill)).join(', ')],
          ['Source', `[${source}](${sourceUrl(source)})`],
        ]),
        '---',
        rewriteBody(repo, body, source),
      ],
    }));
  }

  for (const { source, slug, title, description, body } of repo.guides) {
    pages.set(`${slug}.md`, page({
      title,
      description,
      blocks: [rewriteBody(repo, body, source), '---', `Source: [${source}](${sourceUrl(source)})`],
    }));
  }

  pages.set('commands.md', page({
    title: 'Commands',
    description: 'Every slash command, grouped by situation.',
    blocks: [
      'Pick a group from the page contents, then open a command.',
      ...repo.groups.flatMap((group) => [
        `## ${group.name}`,
        table(['Command', 'Skill', 'Use when'], group.commands.map(({ name, skill, useWhen }) => [
          commandLink(name), skillLink(skill), rewriteInline(repo, useWhen, CATALOG),
        ])),
      ]),
    ],
  }));
  pages.set('skills.md', page({
    title: 'Skills',
    description: 'Every Agent Skill and the commands that run it.',
    blocks: [table(['Skill', 'Commands', 'Description'], [...repo.skills].map(([name, { description }]) => [
      skillLink(name), commandsFor(name).join(', '), escapePipes(rewriteInline(repo, description, `skills/${name}/SKILL.md`)),
    ]))],
  }));
  pages.set('shared.md', page({
    title: 'Shared gates',
    description: 'Reusable rules that skills and commands reference.',
    blocks: [table(['Gate', 'Purpose'], [...repo.shared].map(([name, { purpose }]) => [
      sharedLink(name), rewriteInline(repo, purpose, SHARED_INDEX),
    ]))],
  }));
  return pages;
}

export function generate(root = REPO_ROOT, outDir = SITE_SRC) {
  const repo = loadRepo(root);
  const pages = renderPages(repo);
  const docsDir = path.join(outDir, 'content/docs');
  for (const area of ['commands', 'skills', 'shared', 'guides']) fs.rmSync(path.join(docsDir, area), { recursive: true, force: true });
  for (const [file, content] of pages) {
    fs.mkdirSync(path.dirname(path.join(docsDir, file)), { recursive: true });
    fs.writeFileSync(path.join(docsDir, file), content);
  }
  const groups = repo.groups.map((group) => ({
    ...group,
    commands: group.commands.map((command) => ({ ...command, description: repo.commands.get(command.name).description })),
  }));
  fs.mkdirSync(path.join(outDir, 'generated'), { recursive: true });
  fs.writeFileSync(path.join(outDir, 'generated/catalog.json'), `${JSON.stringify({ groups }, null, 2)}\n`);
  return repo;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    const { commands, skills, shared, guides } = generate();
    console.log(`Generated ${commands.size} command, ${skills.size} skill, ${shared.size} shared gate, and ${guides.length} guide pages.`);
  } catch (error) {
    console.error(`Content generation failed: ${error.message}`);
    process.exit(1);
  }
}
