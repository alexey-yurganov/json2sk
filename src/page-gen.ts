import type { OpenApiParseResult } from './openapi.js';
import type {
  AppConfig, PageConfig, ComponentConfig,
} from './types.js';

function routeParamName(path: string): string | null {
  const m = path.match(/:(\w+)/);
  return m ? m[1] : null;
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function operationIdToDataName(opId: string): string {
  let name = opId.replace(/^(get|list|fetch|find|search|create|update|delete|remove)/i, '');
  if (!name) name = opId;
  name = name.replace(/By[A-Z]\w+$/, '');
  return name.charAt(0).toLowerCase() + name.slice(1);
}

function convertRoutePath(route: string): string {
  if (route === '/') return '';
  const segments = route.replace(/^\//, '').split('/');
  const converted = segments.map(s => {
    if (s.startsWith(':')) return `[${s.slice(1)}]`;
    if (s.startsWith('[') && s.endsWith(']')) return s;
    return s;
  });
  return converted.join('/');
}

function endpointDataLoaders(page: PageConfig, api: OpenApiParseResult) {
  const loaders: Array<{ opId: string; dataName: string; needsParam: boolean; paramName: string }> = [];

  for (const comp of page.components) {
    if (comp.type === 'button' || comp.type === 'wizard') continue;
    if (comp.type === 'list' || comp.type === 'table') {
      loaders.push({
        opId: comp.endpointOperationId,
        dataName: operationIdToDataName(comp.endpointOperationId),
        needsParam: false,
        paramName: '',
      });
    }
    if (comp.type === 'detail') {
      const routeParam = routeParamName(page.path) || comp.paramField;
      loaders.push({
        opId: comp.endpointOperationId,
        dataName: operationIdToDataName(comp.endpointOperationId),
        needsParam: true,
        paramName: routeParam,
      });
    }
  }

  return loaders;
}

function getComponentProps(comp: ComponentConfig, page: PageConfig, appName: string): string {
  switch (comp.type) {
    case 'form': {
      const fields = JSON.stringify(comp.fields);
      return `fields={${fields}} onSubmit={handle${capitalize(operationIdToDataName(comp.endpointOperationId))}}`;
    }
    case 'list': {
      const dataName = operationIdToDataName(comp.endpointOperationId);
      let props = `items={${dataName}}`;
      if (comp.searchField) props += ` searchField="${comp.searchField}"`;
      if (comp.itemClickPage) props += ` itemClickPage="${comp.itemClickPage}"`;
      return props;
    }
    case 'table': {
      const dataName = operationIdToDataName(comp.endpointOperationId);
      const columns = JSON.stringify(comp.columns);
      let props = `columns={${columns}} items={${dataName}}`;
      if (comp.searchField) props += ` searchField="${comp.searchField}"`;
      return props;
    }
    case 'detail': {
      const dataName = operationIdToDataName(comp.endpointOperationId);
      const fields = JSON.stringify(comp.fields);
      return `item={${dataName}} fields={${fields}}`;
    }
    case 'button': {
      const dataName = operationIdToDataName(comp.endpointOperationId);
      return `label="${comp.label}" onclick={handle${capitalize(dataName)}}`;
    }
    case 'wizard': {
      const steps = JSON.stringify(comp.steps);
      let props = `steps={${steps}} onSubmit={handle${capitalize(operationIdToDataName(comp.endpointOperationId))}}`;

      return props;
    }
  }
}

function generatePageLoad(page: PageConfig, api: OpenApiParseResult): string {
  const loaders = endpointDataLoaders(page, api);

  if (loaders.length === 0) {
    return `import type { PageLoad } from './$types';

export const load: PageLoad = async () => {
  return {};
};`;
  }

  const imports = new Set<string>();
  const calls: string[] = [];
  const keys: string[] = [];

  for (const loader of loaders) {
    imports.add(loader.opId);
    const ep = api.endpoints.find(e => e.operationId === loader.opId);
    if (loader.needsParam) {
      const { paramName } = loader;
      const paramEp = ep?.parameters.find(p => p.name === paramName);
      const cast = paramEp?.type === 'integer' ? `Number(params.${paramName})` : `params.${paramName}`;
      calls.push(`  const ${loader.dataName} = await ${loader.opId}({ ${paramName}: ${cast} });`);
    } else {
      calls.push(`  const ${loader.dataName} = await ${loader.opId}();`);
    }
    keys.push(loader.dataName);
  }

  const importLine = `import { ${[...imports].join(', ')} } from '$lib/api/client';`;
  const returnLine = keys.length === 1
    ? `  return { ${keys[0]} };`
    : `  return {\n${keys.map(k => `    ${k}`).join(',\n')}\n  };`;

  return `${importLine}
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params }) => {
${calls.join('\n')}
${returnLine}
};`;
}

function generatePageSvelte(page: PageConfig, appConfig: AppConfig, api: OpenApiParseResult): string {
  const scriptLines: string[] = [];
  const templateLines: string[] = [];

  const componentImports = new Map<string, boolean>();
  const apiImports = new Set<string>();
  const handlers: string[] = [];
  const stateVars: string[] = [];
  const loaders = endpointDataLoaders(page, api);

  for (const comp of page.components) {
    const compName = capitalize(comp.type);
    componentImports.set(compName, true);
    apiImports.add(comp.endpointOperationId);

    if (comp.type === 'form') {
      const dataName = operationIdToDataName(comp.endpointOperationId);

      const ep = api.endpoints.find(e => e.operationId === comp.endpointOperationId);
      const bodyProps = ep?.requestBody?.schema?.properties
        ? Object.keys(ep.requestBody.schema.properties)
        : null;

      const listLoaders = loaders.filter(l => l.opId !== comp.endpointOperationId);
      const refreshBlock = listLoaders.length > 0
        ? `    ${listLoaders.map(l => `${l.dataName} = await ${l.opId}();`).join('\n    ')}`
        : '';

      if (bodyProps && bodyProps.length > 0) {
        const bodyFields = bodyProps.map(p => `    ${p}: formData["${p}"] as any`).join(',\n');
        handlers.push(`  async function handle${capitalize(dataName)}(formData: Record<string, unknown>) {
    await ${comp.endpointOperationId}({
${bodyFields},
    });
${refreshBlock}
  }`);
      } else {
        handlers.push(`  async function handle${capitalize(dataName)}(formData: Record<string, unknown>) {
    await ${comp.endpointOperationId}(formData as any);
${refreshBlock}
  }`);
      }
    }

    if (comp.type === 'button') {
      const dataName = operationIdToDataName(comp.endpointOperationId);
      const listLoaders = loaders.filter(l => l.opId !== comp.endpointOperationId);
      const refreshBlock = listLoaders.length > 0
        ? `    ${listLoaders.map(l => `${l.dataName} = await ${l.opId}();`).join('\n    ')}`
        : '';
      handlers.push(`  async function handle${capitalize(dataName)}() {
    await ${comp.endpointOperationId}();
${refreshBlock}
  }`);
    }

    if (comp.type === 'wizard') {
      const dataName = operationIdToDataName(comp.endpointOperationId);
      handlers.push(`  async function handle${capitalize(dataName)}(formData: Record<string, unknown>) {
    const res = await ${comp.endpointOperationId}(formData as any);
    return res;
  }`);
    }
  }

  for (const loader of loaders) {
    apiImports.add(loader.opId);
  }

  const apiImportLine = apiImports.size > 0
    ? `  import { ${[...apiImports].join(', ')} } from '$lib/api/client';`
    : '';

  const compImportLines = [...componentImports.keys()]
    .map(name => `  import ${name} from '$lib/components/${name}.svelte';`)
    .join('\n');

  for (const loader of loaders) {
    stateVars.push(`  let ${loader.dataName} = $state(data.${loader.dataName});`);
  }

  if (apiImports.size > 0 || componentImports.size > 0) {
    scriptLines.push('<script lang="ts">');
    if (compImportLines) scriptLines.push(compImportLines);
    if (apiImportLine) scriptLines.push(apiImportLine);
    scriptLines.push("  import './+page.scss';");
    scriptLines.push('');
    scriptLines.push('  let { data } = $props();');
    scriptLines.push('');
    for (const sv of stateVars) scriptLines.push(sv);
    if (stateVars.length > 0) scriptLines.push('');
    for (const h of handlers) scriptLines.push(h);
    scriptLines.push('</script>');
    scriptLines.push('');
  }

  templateLines.push('<div class="page">');
  for (const comp of page.components) {
    const compName = capitalize(comp.type);
    const props = getComponentProps(comp, page, appConfig.appName);
    templateLines.push(`  <${compName} ${props} />`);
  }
  templateLines.push('</div>');

  return [...scriptLines, ...templateLines].join('\n');
}

function generatePageScss(page: PageConfig): string {
  return `@use '../styles/variables' as *;

// Page: ${page.path} — ${page.title}
`;
}

export {
  convertRoutePath,
  operationIdToDataName,
  capitalize,
  routeParamName,
  endpointDataLoaders,
  getComponentProps,
  generatePageLoad,
  generatePageSvelte,
  generatePageScss,
};
