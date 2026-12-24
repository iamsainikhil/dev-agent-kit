import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// Sets up the base path for GitHub Pages deployment
export default defineConfig({
  // The base needs to be set to '/dev-agent-kit/' as mentioned in the plan
  base: '/dev-agent-kit/', 
  integrations: [starlight()],
});