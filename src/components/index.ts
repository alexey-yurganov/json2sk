import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const componentNames = fs.readdirSync(__dirname)
  .filter(entry => {
    const stat = fs.statSync(path.join(__dirname, entry));
    return stat.isDirectory() && fs.existsSync(path.join(__dirname, entry, `${entry}.svelte`));
  })
  .sort();

export const components = componentNames.map(name => {
  const dir = path.join(__dirname, name);
  const files: Array<[string, string]> = [];

  const main = path.join(dir, `${name}.svelte`);
  if (fs.existsSync(main)) {
    files.push([`${name}.svelte`, fs.readFileSync(main, 'utf-8')]);
  }

  const template = path.join(dir, `${name}Template.svelte`);
  if (fs.existsSync(template)) {
    files.push([`${name}Template.svelte`, fs.readFileSync(template, 'utf-8')]);
  }

  const scss = path.join(dir, `${name}.scss`);
  if (fs.existsSync(scss)) {
    files.push([`${name}.scss`, fs.readFileSync(scss, 'utf-8')]);
  }

  return { name, files };
});
