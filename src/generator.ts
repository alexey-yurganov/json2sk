import fs from 'fs-extra';
import path from 'path';
import { execSync } from 'child_process';
import { parseOpenApiSpec } from './openapi.js';
import type { AppConfig } from './types.js';

import {
  T_PACKAGE_JSON, T_SVELTE_CONFIG, T_VITE_CONFIG, T_POSTCSS_CONFIG,
  T_TSCONFIG, T_APP_HTML, T_APP_CSS, T_STYLE_VARIABLES, T_STYLE_GLOBAL,
  T_LAYOUT_SVELTE,
} from './templates.js';

import {
  convertRoutePath,
  generatePageLoad,
  generatePageSvelte,
  generatePageScss,
} from './page-gen.js';

import { components } from './components/index.js';

export async function generateApp(
  appConfig: AppConfig,
  specPath: string,
  outputDir: string,
  force: boolean = false,
): Promise<void> {
  if (fs.existsSync(outputDir)) {
    if (force) {
      fs.removeSync(outputDir);
    } else {
      throw new Error(`Output directory "${outputDir}" already exists. Use --force to overwrite.`);
    }
  }

  console.log('Parsing OpenAPI spec...');
  const api = parseOpenApiSpec(specPath);

  console.log('Creating project structure...');
  const dirs = [
    'src/lib/api',
    'src/lib/components',
    'src/styles',
    'src/routes',
  ];
  for (const d of dirs) {
    fs.mkdirpSync(path.join(outputDir, d));
  }

  // Base scaffold
  fs.writeFileSync(path.join(outputDir, 'package.json'), T_PACKAGE_JSON(appConfig.appName));
  fs.writeFileSync(path.join(outputDir, 'svelte.config.js'), T_SVELTE_CONFIG);
  fs.writeFileSync(path.join(outputDir, 'vite.config.ts'), T_VITE_CONFIG);
  fs.writeFileSync(path.join(outputDir, 'postcss.config.js'), T_POSTCSS_CONFIG);
  fs.writeFileSync(path.join(outputDir, 'tsconfig.json'), T_TSCONFIG);
  fs.writeFileSync(path.join(outputDir, 'src/app.html'), T_APP_HTML);

  const appCss = T_APP_CSS
    .replace('{{primaryColor}}', appConfig.theme?.primaryColor || '#6366f1')
    .replace('{{fontFamily}}', appConfig.theme?.fontFamily || 'system-ui, sans-serif');
  fs.writeFileSync(path.join(outputDir, 'src/app.css'), appCss);

  // Styles
  fs.writeFileSync(path.join(outputDir, 'src/styles/variables.scss'), T_STYLE_VARIABLES(appConfig.theme));
  fs.writeFileSync(path.join(outputDir, 'src/styles/global.scss'), T_STYLE_GLOBAL);

  // Shared components
  for (const comp of components) {
    for (const [filename, content] of comp.files) {
      fs.writeFileSync(path.join(outputDir, 'src/lib/components', filename), content);
    }
  }

  // API client + models
  fs.writeFileSync(path.join(outputDir, 'src/lib/api/models.ts'), api.types);
  fs.writeFileSync(path.join(outputDir, 'src/lib/api/client.ts'), api.clientCode);

  // .env file for SvelteKit env vars
  fs.writeFileSync(path.join(outputDir, '.env'), `PUBLIC_API_BASE_URL=${api.serverUrl}\n`);

  // Root layout (imports app.css + global styles)
  const layoutDir = path.join(outputDir, 'src/routes');
  fs.writeFileSync(path.join(layoutDir, '+layout.svelte'), T_LAYOUT_SVELTE);

  // Generate pages
  for (const page of appConfig.pages) {
    const routeDir = convertRoutePath(page.path);
    const pageDir = routeDir ? path.join(outputDir, 'src/routes', routeDir) : path.join(outputDir, 'src/routes');
    fs.mkdirpSync(pageDir);

    fs.writeFileSync(path.join(pageDir, '+page.ts'), generatePageLoad(page, api));
    fs.writeFileSync(path.join(pageDir, '+page.svelte'), generatePageSvelte(page, appConfig, api));
    fs.writeFileSync(path.join(pageDir, '+page.scss'), generatePageScss(page));
  }

  console.log(`\n✅ App generated at ${outputDir}`);
  console.log(`   cd ${outputDir}`);
  console.log(`   npm install`);
  console.log(`   npm run dev`);
}
