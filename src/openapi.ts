import fs from 'fs';
import yaml from 'js-yaml';
import type { ParsedEndpoint, ParsedParameter, ParsedRequestBody } from './types.js';

export interface OpenApiParseResult {
  endpoints: ParsedEndpoint[];
  types: string;
  clientCode: string;
  serverUrl: string;
}

export function parseOpenApiSpec(filePath: string): OpenApiParseResult {
  const raw = fs.readFileSync(filePath, 'utf-8');
  const doc: any = filePath.endsWith('.yaml') || filePath.endsWith('.yml')
    ? yaml.load(raw)
    : JSON.parse(raw);

  const schemas = doc.components?.schemas || {};
  const serverUrl = doc.servers?.[0]?.url || 'http://localhost:3000';
  const endpoints: ParsedEndpoint[] = [];
  const resolvedTypes = new Map<string, string>();

  const resolveRef = (ref: string): any => {
    const parts = ref.replace('#/', '').split('/');
    let current = doc;
    for (const part of parts) {
      current = current?.[part];
    }
    return current;
  };

  function resolveSchema(schema: any): any {
    if (!schema) return schema;
    if (schema.$ref) return resolveSchema(resolveRef(schema.$ref));
    if (schema.allOf) {
      const merged: any = { type: 'object', properties: {}, required: [] };
      for (const s of schema.allOf) {
        const resolved = resolveSchema(s);
        if (resolved?.properties) Object.assign(merged.properties, resolved.properties);
        if (resolved?.required) merged.required.push(...resolved.required);
      }
      return merged;
    }
    return schema;
  }

  function makeTsType(schema: any, depth = 0): string {
    if (!schema) return 'unknown';
    if (schema.$ref) {
      const name = schema.$ref.split('/').pop()!;
      return name;
    }
    if (schema.allOf) {
      return schema.allOf.map((s: any) => makeTsType(s, depth)).join(' & ');
    }
    if (schema.oneOf || schema.anyOf) {
      const items = (schema.oneOf || schema.anyOf).map((s: any) => makeTsType(s, depth));
      return items.join(' | ');
    }
    if (schema.type === 'string') {
      if (schema.enum) return schema.enum.map((v: string) => `'${v}'`).join(' | ');
      return 'string';
    }
    if (schema.type === 'integer' || schema.type === 'number') return 'number';
    if (schema.type === 'boolean') return 'boolean';
    if (schema.type === 'array' && schema.items) {
      return `${makeTsType(schema.items, depth)}[]`;
    }
    if (schema.type === 'object' || schema.properties) {
      if (depth === 0) return '{ [key: string]: unknown }';
      const required = new Set<string>(schema.required || []);
      const props = Object.entries(schema.properties || {}).map(([name, ps]: [string, any]) => {
        const t = makeTsType(ps, depth - 1);
        return `  ${name}${required.has(name) ? '' : '?'}: ${t};`;
      });
      return `{\n${props.join('\n')}\n${'  '.repeat(Math.max(0, depth - 1))}}`;
    }
    if (schema.nullable) return 'null';
    return 'unknown';
  }

  function generateInterface(name: string, schema: any): string {
    const required = new Set<string>(schema.required || []);
    if (schema.type === 'object' && schema.properties) {
      const props = Object.entries(schema.properties).map(([pn, ps]: [string, any]) => {
        const t = makeTsType(ps, 1);
        return `  ${pn}${required.has(pn) ? '' : '?'}: ${t};`;
      });
      return `export interface ${name} {\n${props.join('\n')}\n}`;
    }
    if (schema.type === 'string' && schema.enum) {
      return `export type ${name} = ${schema.enum.map((v: string) => `'${v}'`).join(' | ')};`;
    }
    if (schema.type === 'array') {
      return `export type ${name} = ${makeTsType(schema.items)}[];`;
    }
    if (schema.type === 'object' && schema.additionalProperties) {
      return `export type ${name} = Record<string, ${makeTsType(schema.additionalProperties)}>;`;
    }
    return `export type ${name} = ${makeTsType(schema)};`;
  }

  for (const [name, schema] of Object.entries(schemas)) {
    resolvedTypes.set(name, generateInterface(name, schema as any));
  }

  const tsImports: string[] = [];
  const modelLines: string[] = [];
  for (const [name, code] of resolvedTypes) {
    modelLines.push(code);
    modelLines.push('');
  }

  for (const [path, pathItem] of Object.entries(doc.paths || {})) {
    const methods = ['get', 'post', 'put', 'patch', 'delete'] as const;
    for (const method of methods) {
      const op = (pathItem as any)?.[method];
      if (!op) continue;
      const operationId = op.operationId;
      if (!operationId) continue;

      const parameters: ParsedParameter[] = (op.parameters || []).map((p: any) => ({
        name: p.name,
        in: p.in as 'path' | 'query',
        type: p.schema?.type || 'string',
        required: p.required || false,
      }));

      let requestBody: ParsedRequestBody | undefined;
      if (op.requestBody) {
        const rb = op.requestBody;
        const content = rb.content;
        const contentType = content?.['application/json'] ? 'application/json'
          : content?.['multipart/form-data'] ? 'multipart/form-data'
          : Object.keys(content || {})[0] || 'application/json';
        requestBody = {
          schema: resolveSchema(content?.[contentType]?.schema),
          required: rb.required || false,
          contentType,
        };
      }

      let successResponseSchema: any;
      for (const code of ['200', '201', '202', '203', '204']) {
        const resp = op.responses?.[code];
        if (resp?.content?.['application/json']?.schema) {
          successResponseSchema = resp.content['application/json'].schema;
          break;
        }
        if (resp?.content) {
          const firstContentType = Object.keys(resp.content)[0];
          if (firstContentType && resp.content[firstContentType]?.schema) {
            successResponseSchema = resp.content[firstContentType].schema;
            break;
          }
        }
        if (code === '204' && resp) {
          successResponseSchema = { type: 'null' };
          break;
        }
      }

      endpoints.push({
        operationId,
        method,
        path,
        parameters,
        requestBody,
        successResponseSchema,
        description: op.description || op.summary,
      });
    }
  }

  const clientLines: string[] = [];

  for (const ep of endpoints) {
    const queryParams = ep.parameters.filter(p => p.in === 'query');
    const pathParams = ep.parameters.filter(p => p.in === 'path');
    const hasBody = !!ep.requestBody && ep.method !== 'get' && ep.method !== 'delete';
    const hasQuery = queryParams.length > 0;
    const hasPath = pathParams.length > 0;
    const indent = '  ';

    let urlTemplate = ep.path.replace(/\{(\w+)\}/g, '${params.$1}');

    // Build params type
    const paramFields: string[] = [];
    for (const p of pathParams) {
      paramFields.push(`  ${p.name}${p.required ? '' : '?'}: ${mapParamType(p.type)};`);
    }
    for (const p of queryParams) {
      paramFields.push(`  ${p.name}${p.required ? '' : '?'}: ${mapParamType(p.type)};`);
    }
    // Add body as a field if present AND there are other params
    if (hasBody && (hasPath || hasQuery)) {
      const bodyType = ep.requestBody?.schema ? makeTsType(ep.requestBody.schema) : 'unknown';
      paramFields.push(`  body: ${bodyType};`);
    }

    const hasSomeParams = hasPath || hasQuery || hasBody;
    const allOptional = [...pathParams, ...queryParams].every(p => !p.required);
    const responseType = ep.successResponseSchema
      ? makeTsType(ep.successResponseSchema)
      : 'void';
    const jsdoc = ep.description ? `/** ${ep.description} */\n` : '';

    if (!hasSomeParams) {
      // No params at all
      clientLines.push(`${jsdoc}export async function ${ep.operationId}(): Promise<${responseType}> {`);
    } else if (hasBody && !hasPath && !hasQuery) {
      // Only body param (no path/query)
      const bodyType = ep.requestBody?.schema ? makeTsType(ep.requestBody.schema) : 'unknown';
      const opt = ep.requestBody?.required ? '' : '?';
      clientLines.push(`${jsdoc}export async function ${ep.operationId}(body${opt}: ${bodyType}): Promise<${responseType}> {`);
    } else {
      // Mix of params
      const opt = allOptional ? '?' : '';
      const typeStr = `{\n${paramFields.join('\n')}\n}`;
      clientLines.push(`${jsdoc}export async function ${ep.operationId}(params${opt}: ${typeStr}): Promise<${responseType}> {`);
    }

    // Build URL + options
    if (hasQuery) {
      clientLines.push(`${indent}const _searchParams = new URLSearchParams();`);
      for (const qp of queryParams) {
        if (hasPath || hasBody) {
          clientLines.push(`${indent}if (params.${qp.name} !== undefined) _searchParams.set('${qp.name}', String(params.${qp.name}));`);
        } else {
          clientLines.push(`${indent}if (params?.${qp.name} !== undefined) _searchParams.set('${qp.name}', String(params.${qp.name}));`);
        }
      }
    }

    const qsSuffix = hasQuery
      ? " + (_searchParams.toString() ? '?' + _searchParams.toString() : '')"
      : '';

    // Build options object parts
    const opts: string[] = [];
    if (ep.method.toUpperCase() !== 'GET') {
      opts.push(`    method: '${ep.method.toUpperCase()}'`);
    }
    if (hasBody) {
      const bodyRef = (hasPath || hasQuery) ? 'params.body' : 'body';
      opts.push(`    body: JSON.stringify(${bodyRef})`);
      opts.push(`    headers: { 'Content-Type': '${ep.requestBody!.contentType}' }`);
    }

    const apiCall = responseType === 'void' ? 'apiFetch' : `apiFetch<${responseType}>`;

    if (opts.length === 0) {
      clientLines.push(`${indent}return ${apiCall}(\`${urlTemplate}\`${qsSuffix});`);
    } else {
      clientLines.push(`${indent}return ${apiCall}(\`${urlTemplate}\`${qsSuffix}, {
${opts.join(',\n')}
${indent}});`);
    }

    clientLines.push('}');
    clientLines.push('');
  }

  const typesCode = modelLines.join('\n');

  const clientCode = `import { PUBLIC_API_BASE_URL } from '$env/static/public';\n\n`
    + `export class ApiError extends Error {\n`
    + `  constructor(public status: number, message: string) {\n`
    + `    super(message);\n`
    + `    this.name = 'ApiError';\n`
    + `  }\n`
    + `}\n\n`
    + `async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {\n`
    + `  const url = \`\${PUBLIC_API_BASE_URL}\${path}\`;\n`
    + `  const res = await fetch(url, {\n`
    + `    headers: { 'Content-Type': 'application/json' },\n`
    + `    ...options,\n`
    + `  });\n`
    + `  if (!res.ok) {\n`
    + `    const text = await res.text().catch(() => '');\n`
    + `    throw new ApiError(res.status, text || res.statusText);\n`
    + `  }\n`
    + `  if (res.status === 204) return undefined as T;\n`
    + `  return res.json();\n`
    + `}\n\n`
    + clientLines.join('\n');

  return { endpoints, types: typesCode, clientCode, serverUrl };
}

function mapParamType(type: string): string {
  switch (type) {
    case 'integer': return 'number';
    case 'number': return 'number';
    case 'boolean': return 'boolean';
    default: return 'string';
  }
}
