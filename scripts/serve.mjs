// Local preview server: `npm run serve`, then open http://localhost:3000.
// Serves public/ as-is. /api/products comes from the database through the same code as the
// live site (api/products.js) when DATABASE_URL is set in .env.local; it only reads, never writes.
// Without it, the sample products in db/products.json are served instead, so the page still
// works on a computer with no database access.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const pub = join(root, 'public');
const products = join(root, 'db', 'products.json');
const port = Number(process.env.PORT) || 3000;
// Loaded only when there is a database to read: api/products.js connects as soon as it loads.
const api = process.env.DATABASE_URL ? await import('../api/products.js') : null;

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

createServer(async (req, res) => {
  // No caching, so a refresh always shows the latest edits.
  const send = (status, body, type) => {
    res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
    res.end(body);
  };
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (path === '/api/products') {
      if (!api) return send(200, await readFile(products), types['.json']);
      const r = await api.GET();
      return send(r.status, await r.text(), types['.json']);
    }
    let file = normalize(join(pub, path.endsWith('/') ? path + 'index.html' : path));
    // Never serve anything outside public/.
    if (file !== pub && !file.startsWith(pub + sep)) return send(403, 'Forbidden', types['.txt']);
    send(200, await readFile(file), types[extname(file).toLowerCase()] || 'application/octet-stream');
  } catch (e) {
    send(e.code === 'ENOENT' || e.code === 'EISDIR' ? 404 : 500, e.code === 'ENOENT' ? 'Not found' : String(e), types['.txt']);
  }
}).listen(port, () => console.log(`Serving at http://localhost:${port} (${api ? 'products from the database' : 'sample products from db/products.json'})`));
