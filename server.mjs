import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const entryFiles = new Set(['index.html', 'style.css', 'works.json', 'manifest.webmanifest', 'sw.js', 'sw-assets.js']);
const directories = new Set(['src', 'vendor', '相片', 'assets']);
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.bmp': 'image/bmp',
  '.ico': 'image/x-icon',
};

const server = createServer(async (request, response) => {
  try {
    if (!['GET', 'HEAD'].includes(request.method)) {
      response.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }
    const url = new URL(request.url, 'http://localhost');
    const path = decodeURIComponent(url.pathname);
    const file = path === '/' ? 'index.html' : path.slice(1);
    const parts = file.split('/');
    if (file === 'favicon.ico') {
      response.writeHead(204).end();
      return;
    }
    if (/[\\:\0]/.test(file) || parts.some(part => !part || part.startsWith('.')) ||
        !(entryFiles.has(file) || parts.length > 1 && directories.has(parts[0]))) {
      response.writeHead(404).end();
      return;
    }
    const filename = join(root, ...parts);
    const type = mime[extname(filename).toLowerCase()];
    if (!type || !(await stat(filename)).isFile()) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, {
      'Content-Type': type,
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    });
    if (request.method === 'HEAD') {
      response.end();
    } else {
      createReadStream(filename).on('error', () => response.destroy()).pipe(response);
    }
  } catch (error) {
    const status = error.code === 'ENOENT' || error instanceof URIError ? 404 : 500;
    response.writeHead(status).end();
  }
});

const port = Number(process.env.NEXUS_PORT || 4174);
server.listen(port, '127.0.0.1', () => console.log(`展覽館已開放 http://127.0.0.1:${server.address().port}/`));
