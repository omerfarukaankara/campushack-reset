// Yalnızca public klasörünü bu bilgisayarda sunar.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';

const root = new URL('./public/', import.meta.url);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp', '.png': 'image/png',
  '.svg': 'image/svg+xml', '.ttf': 'font/ttf'
};
const port = Number(process.argv[2] || 3000);
const host = '127.0.0.1';

async function serve(req, res) {
  if (!['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  const path = req.url.split('?')[0];
  const name = path === '/' ? 'index.html' : path.slice(1);
  if (!/^(assets\/)?[a-zA-Z0-9_-]+\.[a-zA-Z0-9]+$/.test(name)) {
    res.writeHead(404).end();
    return;
  }
  try {
    const bytes = await readFile(new URL(name, root));
    res.writeHead(200, {
      'Content-Type': types[extname(name)] || 'application/octet-stream',
      'Content-Length': bytes.length, 'Cache-Control': 'no-cache'
    });
    res.end(req.method === 'HEAD' ? undefined : bytes);
  } catch {
    res.writeHead(404).end();
  }
}

const app = createServer(serve);
app.on('error', err => {
  console.error(err.code === 'EADDRINUSE' ? 'Port dolu. Örnek kullanım: npm start -- 3001' : err.message);
  process.exitCode = 1;
});
app.listen(port, host, () => console.log('Döngü  http://' + host + ':' + port + '/'));
