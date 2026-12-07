// A local stand-in for Reddit, to try the client without Devvit: `npm run local` (or node dev/local.mjs [port]), then open
// http://localhost:5175/game.html (the app's post: Spider Paint) and, after /daily, the address it prints (a daily post: the
// viewer). It serves src/client as the build would (game.html, splash.html and public/ at the root) and answers /api/init and
// /api/daily from memory; which post a page is comes from its ?post= (read from the request's Referer, as the client sends
// no post id itself: on Reddit the platform knows it).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const client = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'client');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.md': 'text/markdown', '.wasm': 'application/wasm' };
const posts = new Map(); // id -> { meta, scene }
let next = 1;

const json = (res, code, body) => res.writeHead(code, { 'content-type': 'application/json' }).end(JSON.stringify(body));
const postOf = (req) => {
  try {
    return new URL(req.headers.referer ?? '').searchParams.get('post');
  } catch {
    return null;
  }
};

const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/api/init') {
    const p = posts.get(postOf(req));
    return json(res, 200, p ? { status: 'ok', mode: 'daily', scene: p.scene, ...p.meta } : { status: 'ok', mode: 'app', user: 'local' });
  }
  if (url.pathname === '/api/card') {
    const p = posts.get(postOf(req));
    return json(res, 200, p ? { status: 'ok', mode: 'daily', ...p.meta, gif: p.gif ?? null } : { status: 'ok', mode: 'app' });
  }
  if (url.pathname === '/api/daily' && req.method === 'POST') {
    let body = '';
    for await (const chunk of req) body += chunk;
    const { title, scene, objects, gif } = JSON.parse(body || '{}');
    if (typeof scene !== 'string' || !scene) return json(res, 400, { status: 'error', message: 'No scene to post' });
    const id = `t3_local${next++}`;
    const t = `${title || 'A Spider Diorama model'} · by u/local`;
    posts.set(id, { scene, gif: typeof gif === 'string' ? gif : null, meta: { title: t, author: 'local', objects } });
    console.log(`daily post ${id}: ${t} (${Math.round(scene.length / 1024)} kB packed, card GIF ${gif ? `${Math.round(gif.length / 1024)} kB` : 'none'}) -> http://localhost:${server.address().port}/game.html?post=${id}`);
    return json(res, 200, { status: 'ok', id, title: t, url: `/game.html?post=${id}` });
  }
  if (url.pathname.startsWith('/api/')) return json(res, 404, { status: 'error', message: 'no such endpoint' });
  const p = url.pathname === '/' ? '/splash.html' : url.pathname;
  const file = /^\/(game|splash)\.(html|js|css)$/.test(p) ? join(client, p) : join(client, 'public', p);
  const body = await readFile(file).catch(() => null);
  if (!body) return res.writeHead(404).end();
  res.writeHead(200, { 'content-type': types[extname(p)] ?? 'application/octet-stream' }).end(body);
}).listen(Number(process.argv[2]) || 5175, () => console.log(`spider-diorama local: http://localhost:${server.address().port}/game.html`));
export { server };
