// Local preview server: `npm run serve`, then open http://localhost:3000.
// Serves public/ as-is, and the home page with products drawn in, as on the live site.
// Products come from the database through the same code as the live site (api/page.js,
// api/products.js) when DATABASE_URL is set in .env.local; it only reads, never writes.
// Without it, the sample products in db/products.json are used instead, so the page still
// works on a computer with no database access.
import { createServer } from 'node:http';
import { watch } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const pub = join(root, 'public');
const products = join(root, 'db', 'products.json');
const port = Number(process.env.PORT) || 3000;
// Loaded only when there is a database to read: lib/products.js connects as soon as it loads.
const api = process.env.DATABASE_URL
  ? { products: await import('../api/products.js'), page: await import('../api/page.js') }
  : null;
const { renderPage } = await import('../lib/page.js');

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

// Live reload, local only: each open page keeps a connection to /__reload. A change to the styles, images
// or fonts sends it a message. A change to code or the template restarts the server instead (the
// --watch-path folders in package.json), and the page reloads once it has reconnected.
const open = new Set();
let timer;
watch(pub, { recursive: true }, (_, file) => {
  if (file?.split(sep)[0] === 'js') return;
  clearTimeout(timer); // one save can fire several events
  timer = setTimeout(() => open.forEach((res) => res.write('data: reload\n\n')), 100);
});
const RELOAD = `<script>{let seen;const s=new EventSource('/__reload');s.onopen=()=>{if(seen)location.reload();seen=true};s.onmessage=()=>location.reload()}</script>`;
const withReload = (html) => html.replace('</body>', () => RELOAD + '</body>');

createServer(async (req, res) => {
  // No caching, so a refresh always shows the latest edits.
  const send = (status, body, type) => {
    res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
    res.end(body);
  };
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (path === '/__reload') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' });
      res.write('retry: 300\n\n');
      open.add(res);
      res.on('close', () => open.delete(res));
      return;
    }
    if (path === '/api/products') {
      if (!api) return send(200, await readFile(products), types['.json']);
      const r = await api.products.GET();
      return send(r.status, await r.text(), types['.json']);
    }
    if (path === '/' || path === '/index.html') {
      if (!api) return send(200, withReload(await renderPage(JSON.parse(await readFile(products, 'utf8')))), types['.html']);
      const r = await api.page.GET();
      return send(r.status, withReload(await r.text()), types['.html']);
    }
    let file = normalize(join(pub, path.endsWith('/') ? path + 'index.html' : path));
    // Never serve anything outside public/.
    if (file !== pub && !file.startsWith(pub + sep)) return send(403, 'Forbidden', types['.txt']);
    send(200, await readFile(file), types[extname(file).toLowerCase()] || 'application/octet-stream');
  } catch (e) {
    send(e.code === 'ENOENT' || e.code === 'EISDIR' ? 404 : 500, e.code === 'ENOENT' ? 'Not found' : String(e), types['.txt']);
  }
}).listen(port, () => console.log(`Serving at http://localhost:${port} (${api ? 'products from the database' : 'sample products from db/products.json'})`));
