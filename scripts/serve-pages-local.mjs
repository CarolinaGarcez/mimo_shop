import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicRoot = path.resolve(process.env.PAGES_ROOT || path.join(projectRoot, 'public'));
const port = Number(process.env.PORT || 8788);
const mimeTypes = new Map([
  ['.css', 'text/css; charset=utf-8'], ['.html', 'text/html; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'], ['.json', 'application/json; charset=utf-8'],
  ['.png', 'image/png'], ['.jpg', 'image/jpeg'], ['.jpeg', 'image/jpeg'], ['.webp', 'image/webp'],
  ['.svg', 'image/svg+xml'], ['.woff2', 'font/woff2'], ['.txt', 'text/plain; charset=utf-8'],
]);

createServer(async (request, response) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  } catch {
    response.writeHead(400).end('Bad request');
    return;
  }
  const relative = pathname.replace(/^\/+/, '');
  let filePath = path.resolve(publicRoot, relative || 'index.html');
  const traversal = path.relative(publicRoot, filePath);
  if (traversal.startsWith('..') || path.isAbsolute(traversal)) {
    response.writeHead(403).end('Forbidden');
    return;
  }
  if (pathname.endsWith('/') && relative) filePath = path.join(filePath, 'index.html');
  try {
    let contents;
    try {
      contents = await readFile(filePath);
    } catch (error) {
      if (path.extname(filePath)) throw error;
      filePath = `${filePath}.html`;
      contents = await readFile(filePath);
    }
    response.writeHead(200, { 'Content-Type': mimeTypes.get(path.extname(filePath).toLowerCase()) ?? 'application/octet-stream' });
    response.end(contents);
  } catch {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Not found');
  }
}).listen(port, '127.0.0.1', () => {
  process.stdout.write(`Local build: http://127.0.0.1:${port}/mimo-astral/\n`);
});
