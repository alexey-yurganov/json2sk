import http from 'node:http';

function json(res: http.ServerResponse, status: number, data: unknown) {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
  res.end(JSON.stringify(data));
}

function parseBody(req: http.IncomingMessage): Promise<unknown> {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', (chunk: Buffer) => (body += chunk.toString()));
    req.on('end', () => {
      try {
        resolve(JSON.parse(body));
      } catch {
        resolve({});
      }
    });
    req.on('error', () => resolve({}));
  });
}

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url || '/', `http://${req.headers.host}`);
  const path = url.pathname;

  // POST /wizard/submit
  if (req.method === 'POST' && path === '/api/wizard/submit') {
    const body = await parseBody(req);
    json(res, 200, { success: true, data: body });
    return;
  }

  json(res, 404, { error: 'Not found' });
});

const PORT = Number(process.env.PORT) || 8081;
server.listen(PORT, () => {
  console.log(`Wizard mock API server on http://localhost:${PORT}/api`);
  console.log('   POST /api/wizard/submit');
});
