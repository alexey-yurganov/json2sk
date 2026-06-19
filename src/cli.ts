#!/usr/bin/env node

import { Command } from 'commander';
import fs from 'fs-extra';
import path from 'path';
import { generateApp } from './generator.js';
import type { AppConfig } from './types.js';

const program = new Command();

program
  .name('json2sk')
  .description('Generate SvelteKit 2 + Svelte 5 apps from JSON config and OpenAPI v3 specs')
  .argument('<config>', 'Path to app.json configuration file')
  .requiredOption('--api <path>', 'Path to OpenAPI v3 specification file (YAML or JSON)')
  .option('-o, --output <dir>', 'Output directory for the generated app', './generated-app')
  .option('--force', 'Overwrite output directory if it exists', false)
  .action(async (configPath: string, options: { api: string; output: string; force: boolean }) => {
    try {
      const config: AppConfig = fs.readJsonSync(path.resolve(configPath));

      const specPath = path.resolve(options.api);
      if (!fs.existsSync(specPath)) {
        console.error(`Error: OpenAPI spec not found at "${specPath}"`);
        process.exit(1);
      }

      const outputDir = path.resolve(options.output);

      await generateApp(config, specPath, outputDir, options.force);
    } catch (err) {
      console.error('Error:', err instanceof Error ? err.message : err);
      process.exit(1);
    }
  });

program.parse();
