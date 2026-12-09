import { createServer } from 'node:http';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { mkdir, readdir, readFile } from 'node:fs/promises';
import { handleCommunity } from '../worker/community.mjs';

const project = fileURLToPath(new URL('../', import.meta.url));
const dist = join(project, 'dist');
const types = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.json':'application/json', '.svg':'image/svg+xml', '.webp':'image/webp', '.png':'image/png', '.jpg':'image/jpeg', '.wav':'audio/wav', '.mp3':'audio/mpeg', '.m4a':'audio/mp4', '.woff2':'font/woff2' };

// Read editable files on each request: save in VS Code, then refresh the preview.
async function fetchLocal(request, env) {
  const url = new URL(request.url);
  if (url.pathname === '/api/community') return handleCommunity(request, env);
  if (!['GET','HEAD'].includes(request.method)) return new Response(null, { status:405 });
  let path;
  try { path = decodeURIComponent(url.pathname); } catch { return new Response('Invalid path', {status:400}); }
  const file = resolve(dist, '.' + (path === '/' ? '/index.html' : path));
  if (!file.startsWith(dist + sep) || file.startsWith(join(dist,'server') + sep)) return new Response('Not found', {status:404});
  let bytes;
  try { bytes = await readFile(file); } catch { return new Response('Not found', {status:404}); }
  const headers = { 'Content-Type':types[extname(file)] || 'application/octet-stream', 'Cache-Control':'no-store', 'Accept-Ranges':'bytes', 'X-Content-Type-Options':'nosniff' };
  const range = request.headers.get('range');
  let status = 200;
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    const start = match?.[1] ? Number(match[1]) : Math.max(0,bytes.length-Number(match?.[2]));
    const end = match?.[1] && match[2] ? Math.min(Number(match[2]),bytes.length-1) : bytes.length-1;
    if (!match || (!match[1]&&!match[2]) || start > end || start >= bytes.length || (match[1]===''&&Number(match[2])===0)) return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+bytes.length}});
    headers['Content-Range'] = `bytes ${start}-${end}/${bytes.length}`;
    bytes = bytes.subarray(start,end+1);status=206;
  }
  headers['Content-Length'] = String(bytes.length);
  return new Response(request.method === 'HEAD' ? null : bytes, {status,headers});
}

async function openDatabase() {
  let DatabaseSync;
  try {
    ({ DatabaseSync } = await import('node:sqlite'));
  } catch {
    console.warn('node:sqlite is unavailable. Browsing will work; the submission form can keep a local draft.');
    return undefined;
  }
  const filename = process.env.LUNCH_PREVIEW_DB || join(project, '.local', 'preview.sqlite');
  if (filename !== ':memory:') await mkdir(dirname(resolve(filename)), { recursive: true });
  const sqlite = new DatabaseSync(filename);
  sqlite.exec('PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS local_migrations (name TEXT PRIMARY KEY)');
  const migrationDir = join(project, 'drizzle');
  const files = (await readdir(migrationDir)).filter(file => file.endsWith('.sql')).sort();
  for (const file of files) {
    if (sqlite.prepare('SELECT 1 FROM local_migrations WHERE name = ?').get(file)) continue;
    const sql = await readFile(join(migrationDir, file), 'utf8');
    sqlite.exec('BEGIN');
    try {
      sqlite.exec(sql);
      sqlite.prepare('INSERT INTO local_migrations VALUES (?)').run(file);
      sqlite.exec('COMMIT');
    } catch (error) {
      sqlite.exec('ROLLBACK');
      throw error;
    }
  }
  function statement(query, values = []) {
    return {
      bind: (...parameters) => statement(query, parameters),
      first: async () => query.get(...values) ?? null,
      all: async () => ({results: query.all(...values)}),
      run: async () => ({ success: true, meta: { changes: Number(query.run(...values).changes) } }),
    };
  }
  return { prepare: sql => statement(sqlite.prepare(sql)) };
}

const env = { DB: await openDatabase() };
const server = createServer(async (req, res) => {
  try {
    const host = req.headers.host || 'localhost';
    const init = { method: req.method, headers: req.headers };
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      init.body = Readable.toWeb(req);
      init.duplex = 'half';
    }
    const response = await fetchLocal(new Request(new URL(req.url, 'http://' + host), init), env);
    res.writeHead(response.status, Object.fromEntries(response.headers));
    if (response.body) await pipeline(Readable.fromWeb(response.body), res);
    else res.end();
  } catch (error) {
    if (error.code === 'ERR_STREAM_PREMATURE_CLOSE' || req.destroyed || res.destroyed) return;
    console.error(error.message);
    if (!res.headersSent) res.writeHead(500);
    res.end();
  }
});

const port = Number(process.env.PORT || process.argv[2] || 4173);
const host = process.env.HOST || '127.0.0.1';
server.listen(port, host, () => console.log('Lunch by Ear preview: http://' + host + ':' + server.address().port));

