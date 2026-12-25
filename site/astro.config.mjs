// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { BASE, GUIDES, REPO_ROOT, REPO_URL, loadRepo } from './scripts/generate-content.mjs';
import { panelHeadScript } from './scripts/panel-layout.mjs';

const { groups } = loadRepo(REPO_ROOT);

export default defineConfig({
  site: 'https://iamsainikhil.com',
  base: BASE,
  trailingSlash: 'never',
  integrations: [
    starlight({
      title: 'dev-agent-kit',
      description: 'Agent Skills, shared safety gates, and slash commands for Claude Code and OpenCode.',
      customCss: ['./src/styles/custom.css', './src/styles/panels.css'],
      head: [{ tag: 'script', content: panelHeadScript() }],
      components: { PageFrame: './src/components/PageFrame.astro' },
      social: [{ icon: 'github', label: 'GitHub', href: REPO_URL }],
      sidebar: [
        { label: 'Guides', items: GUIDES.map(({ slug }) => slug) },
        {
          label: 'Commands',
          items: [
            { label: 'All commands', slug: 'commands' },
            ...groups.map((group) => ({
              label: group.name,
              collapsed: true,
              items: group.commands.map(({ name }) => ({ label: `/${name}`, slug: `commands/${name}` })),
            })),
          ],
        },
        {
          label: 'Skills',
          collapsed: true,
          items: [{ label: 'All skills', slug: 'skills' }, { autogenerate: { directory: 'skills' } }],
        },
        {
          label: 'Shared gates',
          collapsed: true,
          items: [{ label: 'All shared gates', slug: 'shared' }, { autogenerate: { directory: 'shared' } }],
        },
      ],
    }),
  ],
});
