import { readdir, readFile, mkdir, writeFile, rename } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import './build-phrasebook.mjs';

const project = fileURLToPath(new URL('../', import.meta.url));
const dist = join(project, 'dist');
const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.ogg': 'audio/ogg',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

async function gatherAssets(directory, prefix = '') {
  const result = {};
  const entries = await readdir(directory, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name, 'en'));
  for (const entry of entries) {
    if (entry.name.startsWith('.') || (!prefix && entry.name === 'server')) continue;
    // Keep the original illustrations in the editable archive, but omit unused images from the runtime bundle.
    if (prefix === '/assets' && ['hero.webp','scallion.webp','dumplings.webp','tomato.webp','wonton.webp','rice.webp'].includes(entry.name)) continue;
    // The editable WAV recordings have smaller AAC counterparts for playback.
    if (prefix === '/assets/audio' && entry.name.endsWith('.wav')) continue;
    const path = join(directory, entry.name);
    const route = prefix + '/' + entry.name;
    if (entry.isDirectory()) {
      Object.assign(result, await gatherAssets(path, route));
      continue;
    }
    if (!entry.isFile()) continue;
    const bytes = await readFile(path);
    const type = mimeTypes[extname(entry.name).toLowerCase()] || 'application/octet-stream';
    const binary = !(type.startsWith('text/') || type.startsWith('application/json') || type === 'image/svg+xml');
    result[route] = {
      type, binary, size: bytes.length,
      etag: '"' + createHash('sha256').update(bytes).digest('hex').slice(0, 24) + '"',
      data: bytes.toString(binary ? 'base64' : 'utf8'),
    };
  }
  return result;
}

// These functions run in both the deployed Worker and the local preview.
function parseByteRange(value, size) {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(value.trim());
  if (!match || (!match[1] && !match[2]) || !size) return null;
  if (!match[1]) {
    const suffix = Number(match[2]);
    if (!(suffix > 0)) return null;
    return [Math.max(0, size - suffix), size - 1];
  }
  const start = Number(match[1]);
  const end = match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  if (start >= size || start > end) return null;
  return [start, end];
}

function assetBytes(asset, start, end) {
  if (!asset.binary) {
    if (start === 0 && end === asset.size - 1) return asset.data;
    return new TextEncoder().encode(asset.data).subarray(start, end + 1);
  }
  // Decode only the groups that contain the requested bytes.
  const offset = Math.floor(start / 3) * 3;
  const firstGroup = offset / 3;
  const pastLastGroup = Math.ceil((end + 1) / 3);
  const decoded = atob(asset.data.slice(firstGroup * 4, pastLastGroup * 4));
  const bytes = new Uint8Array(end - start + 1);
  for (let i = 0; i < bytes.length; i++) bytes[i] = decoded.charCodeAt(start - offset + i);
  return bytes;
}

async function serveWorker(request, env, assets, community) {
  let path;
  try {
    path = decodeURIComponent(new URL(request.url).pathname);
  } catch {
    return new Response('Invalid URL', { status: 400 });
  }
  if (path === '/api/community') return community(request, env);
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
  }
  const assetPath = path === '/' ? '/index.html' : path;
  if (!Object.hasOwn(assets, assetPath)) return new Response('Page not found', { status: 404 });
  const asset = assets[assetPath];
  const headers = new Headers({
    'Content-Type': asset.type,
    'Cache-Control': 'public, max-age=0, must-revalidate',
    'X-Content-Type-Options': 'nosniff',
    'Accept-Ranges': 'bytes',
    'ETag': asset.etag,
  });
  const matches = (request.headers.get('If-None-Match') || '').split(',').map(s => s.trim().replace(/^W\//, ''));
  if (matches.includes(asset.etag) || matches.includes('*')) return new Response(null, { status: 304, headers });
  let [start, end] = [0, asset.size - 1];
  let status = 200;
  const range = request.headers.get('Range');
  const ifRange = request.headers.get('If-Range');
  if (range && (!ifRange || ifRange === asset.etag)) {
    const bounds = parseByteRange(range, asset.size);
    if (!bounds) {
      headers.set('Content-Range', 'bytes */' + asset.size);
      return new Response(null, { status: 416, headers });
    }
    [start, end] = bounds;
    status = 206;
    headers.set('Content-Range', 'bytes ' + start + '-' + end + '/' + asset.size);
  }
  headers.set('Content-Length', String(end - start + 1));
  const body = request.method === 'HEAD' ? null : assetBytes(asset, start, end);
  return new Response(body, { status, headers });
}

const assets = await gatherAssets(dist);
if (!assets['/index.html']) throw new Error('dist/index.html is missing.');
// Validate every file loaded by the entry page before replacing the last good Worker.
const html = assets['/index.html'].data;
for (const tag of html.match(/<(?:script|link|img)\b[^>]*>/gi) || []) {
  const reference = /\b(?:src|href)=["']([^"']+)["']/i.exec(tag)?.[1];
  if (!reference || /^(?:[a-z]+:|\/\/|#)/i.test(reference)) continue;
  const pathname = new URL(reference, 'https://preview.invalid/').pathname;
  if (!Object.hasOwn(assets, pathname)) throw new Error('Missing homepage asset: ' + reference);
}
const community = await readFile(join(project, 'worker/community.mjs'), 'utf8');
const source = [
  '// Generated by scripts/build.mjs. Edit dist/ assets or worker/community.mjs, then rebuild.',
  community,
  'const staticAssets = ' + JSON.stringify(assets) + ';',
  parseByteRange.toString(),
  assetBytes.toString(),
  serveWorker.toString(),
  'export default { fetch(request, env) { return serveWorker(request, env, staticAssets, handleCommunity); } };',
  '',
].join('\n');
const server = join(dist, 'server');
await mkdir(server, { recursive: true });
const target = join(server, 'index.js');
const temporary = target + '.' + process.pid + '.tmp';
await writeFile(temporary, source);
await rename(temporary, target);
const compressed = gzipSync(source, { level: 9 }).length;
console.log('Built ' + Object.keys(assets).length + ' assets. Worker gzip size ' + (compressed / 1024 / 1024).toFixed(2) + ' MiB.');
if (compressed >= 3 * 1024 * 1024) throw new Error('Worker exceeds the 3 MiB compressed target. Optimize the largest media assets and rebuild.');

