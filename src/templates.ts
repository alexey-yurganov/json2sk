import type { AppConfig } from './types.js';

export const T_PACKAGE_JSON = (name: string) => JSON.stringify({
  name: name.toLowerCase().replace(/\s+/g, '-'),
  version: '0.1.0',
  private: true,
  type: 'module',
  scripts: {
    dev: 'vite dev',
    build: 'vite build',
    preview: 'vite preview',
    check: 'svelte-kit sync && svelte-check --tsconfig ./tsconfig.json',
  },
  devDependencies: {
    '@sveltejs/adapter-auto': '^3.0.0',
    '@sveltejs/kit': '^2.0.0',
    '@sveltejs/vite-plugin-svelte': '^5.0.0',
    '@tailwindcss/postcss': '^4.0.0',
    autoprefixer: '^10.4.0',
    postcss: '^8.4.0',
    sass: '^1.80.0',
    svelte: '^5.0.0',
    'svelte-check': '^4.0.0',
    tailwindcss: '^4.0.0',
    typescript: '^5.6.0',
    vite: '^6.0.0',
  },
}, null, 2);

export const T_SVELTE_CONFIG = `import adapter from '@sveltejs/adapter-auto';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
  preprocess: vitePreprocess(),
  kit: {
    adapter: adapter(),
  },
};

export default config;
`;

export const T_VITE_CONFIG = `import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [sveltekit()],
});
`;

export const T_POSTCSS_CONFIG = `export default {
  plugins: {
    '@tailwindcss/postcss': {},
    autoprefixer: {},
  },
};
`;

export const T_TSCONFIG = `{
  "extends": "./.svelte-kit/tsconfig.json",
  "compilerOptions": {
    "allowJs": true,
    "checkJs": true,
    "esModuleInterop": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "skipLibCheck": true,
    "sourceMap": true,
    "strict": true,
    "moduleResolution": "bundler"
  }
}
`;

export const T_APP_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <link rel="icon" href="%sveltekit.assets%/favicon.png" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    %sveltekit.head%
  </head>
  <body>
    <div style="display: contents">%sveltekit.body%</div>
  </body>
</html>
`;

export const T_APP_CSS = `@import "tailwindcss";

:root {
  --primary: {{primaryColor}};
  --font-family: {{fontFamily}};
}

body {
  font-family: var(--font-family, system-ui, sans-serif);
  margin: 0;
  padding: 0;
  background: #f9fafb;
  color: #111827;
}

*,
*::before,
*::after {
  box-sizing: border-box;
}
`;

export const T_STYLE_VARIABLES = (theme: AppConfig['theme']) => `// Theme variables
$primary-color: ${theme?.primaryColor || '#6366f1'};
$secondary-color: ${theme?.secondaryColor || '#8b5cf6'};
$font-family: ${theme?.fontFamily || 'system-ui, sans-serif'};

// Layout
$max-width: 1200px;
$spacing-xs: 0.25rem;
$spacing-sm: 0.5rem;
$spacing-md: 1rem;
$spacing-lg: 1.5rem;
$spacing-xl: 2rem;
`;

export const T_LAYOUT_SVELTE = `<script lang="ts">
  import '../app.css';
  import '../styles/global.scss';
  let { children } = $props();
</script>

{#if children}
  {@render children()}
{/if}
`;

export const T_STYLE_GLOBAL = `@use 'variables' as *;

html {
  font-family: $font-family;
}

.page {
  max-width: $max-width;
  margin: 0 auto;
  padding: $spacing-lg;
  display: flex;
  flex-direction: column;
  gap: $spacing-lg;
}

h1, h2, h3 {
  font-weight: 700;
  margin: 0;
}
`;
