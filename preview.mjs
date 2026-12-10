import { watch } from 'node:fs';
import { readFile, realpath } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, isAbsolute, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const host = '127.0.0.1';
const port = 4173;
const root = await realpath(fileURLToPath(new URL('.', import.meta.url)));
const siteDirectories = ['games', 'images', 'scripts', 'styles'];
const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.pdf': 'application/pdf',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.woff2': 'font/woff2',
};

const reloadPath = '/__portfolio_reload';
const reloadScript = '<script>if (window === window.top) { let updates; window.addEventListener("pageshow", () => { updates = new EventSource("' + reloadPath + '"); updates.onmessage = () => location.reload(); }); window.addEventListener("pagehide", () => updates?.close()); }</script>';
const browsers = new Set();
let pendingReload;

// Coalesce bursts of filesystem events from a single editor save.
function queueReload() {
  clearTimeout(pendingReload);
  pendingReload = setTimeout(() => {
    for (const browser of browsers) browser.write('data: reload\n\n');
  }, 120);
}

const server = createServer(async (request, response) => {
  // A numeric loopback host keeps the preview on this computer.
  if (request.headers.host !== host + ':' + port) {
    response.writeHead(403).end();
    return;
  }

  response.setHeader('Cache-Control', 'no-store');
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://' + host).pathname);
    if (pathname === reloadPath && request.method === 'GET') {
      response.writeHead(200, { 'Content-Type': 'text/event-stream' });
      response.write(': connected\n\n');
      browsers.add(response);
      response.on('close', () => browsers.delete(response));
      return;
    }

    const parts = pathname === '/' ? ['index.html'] : pathname.slice(1).split('/');
    const extension = extname(parts.at(-1)).toLowerCase();
    const isSiteFile = (parts.length === 1 && ['.html', '.ico'].includes(extension))
      || (parts.length > 1 && siteDirectories.includes(parts[0]));
    if (!isSiteFile || parts.some(part => !part || part.startsWith('.') || /[\\:\0]|[. ]$/.test(part))) {
      response.writeHead(404).end('Not found');
      return;
    }

    // Keep archived copies, Git data, and files outside this folder out of the preview.
    const file = await realpath(resolve(root, ...parts));
    if (relative(root, file).startsWith('..') || isAbsolute(relative(root, file))) {
      response.writeHead(404).end('Not found');
      return;
    }

    response.setHeader('Content-Type', contentTypes[extension] ?? 'application/octet-stream');
    if (request.method === 'HEAD') {
      response.end();
      return;
    }
    const content = await readFile(file);

    // Inject reload support into the HTTP response only. The saved HTML stays untouched.
    response.end(extension === '.html'
      ? content.toString('utf8').replace(/<\/body\s*>/i, closingTag => reloadScript + closingTag)
      : content);
  } catch (error) {
    const status = error instanceof URIError ? 400 : 404;
    response.writeHead(status).end(status === 400 ? 'Invalid URL' : 'Not found');
  }
});

server.on('error', error => {
  console.error(error.code === 'EADDRINUSE'
    ? 'Port ' + port + ' is already in use. If the preview is already running, open its URL.'
    : error.message);
  process.exitCode = 1;
});

server.listen(port, host, () => {
  watch(root, (_event, filename) => {
    if (!filename || /\.(html|ico)$/i.test(filename)) queueReload();
  });
  for (const directory of siteDirectories) {
    watch(resolve(root, directory), { recursive: true }, queueReload);
  }
  console.log('Portfolio preview: http://' + host + ':' + port + '/');
});
