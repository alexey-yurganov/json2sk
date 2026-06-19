import http from 'node:http';

const NOTES = [
  { id: 1, title: 'Buy groceries', body: 'Milk, eggs, bread', createdAt: '2026-06-15T10:00:00Z' },
  { id: 2, title: 'Finish report', body: 'Q3 financial summary', createdAt: '2026-06-16T14:30:00Z' },
  { id: 3, title: 'Call dentist', body: 'Schedule checkup for next week', createdAt: '2026-06-17T09:15:00Z' },
  { id: 4, title: 'Plan vacation', body: 'Research flights to Japan', createdAt: '2026-06-18T11:00:00Z' },
  { id: 5, title: 'Read Svelte 5 docs', body: 'Focus on runes and snippets', createdAt: '2026-06-19T08:00:00Z' },
];

let nextId = 6;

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
  try {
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
    const method = req.method || 'GET';

    // GET /notes
    if (method === 'GET' && path === '/api/notes') {
      const search = url.searchParams.get('search')?.toLowerCase();
      let results = NOTES;
      if (search) {
        results = NOTES.filter(
          (n) => n.title.toLowerCase().includes(search) || n.body.toLowerCase().includes(search),
        );
      }
      json(res, 200, results);
      return;
    }

    // DELETE /notes
    if (method === 'DELETE' && path === '/api/notes') {
      NOTES.length = 0;
      nextId = 1;
      res.writeHead(204, { 'Access-Control-Allow-Origin': '*' });
      res.end();
      return;
    }

    // POST /notes
    if (method === 'POST' && path === '/api/notes') {
      const body = (await parseBody(req)) as Record<string, unknown>;
      const note = {
        id: nextId++,
        title: (body.title as string) || '',
        body: (body.body as string) || '',
        createdAt: new Date().toISOString(),
      };
      NOTES.unshift(note);
      json(res, 201, note);
      return;
    }

    // GET /notes/{id}
    const matchOne = path.match(/^\/api\/notes\/(\d+)$/);
    if (method === 'GET' && matchOne) {
      const id = Number(matchOne[1]);
      const note = NOTES.find((n) => n.id === id);
      if (!note) {
        json(res, 404, { error: 'Note not found' });
        return;
      }
      json(res, 200, note);
      return;
    }

    json(res, 404, { error: 'Not found' });
  } catch (err) {
    console.error('Unhandled error:', err);
    json(res, 500, { error: 'Internal server error' });
  }
});

const PORT = Number(process.env.PORT) || 8080;
server.listen(PORT, () => {
  console.log(`🚀 Mock API server listening on http://localhost:${PORT}/api`);
  console.log('   Endpoints:');
  console.log('   GET  /api/notes');
  console.log('   GET  /api/notes/:id');
   console.log('   POST /api/notes');
   console.log('   DELETE /api/notes');
});
