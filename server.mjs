import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createGzip, constants as zlibConstants } from 'node:zlib';

const root = resolve(fileURLToPath(new URL('./dist/', import.meta.url)));
const mimeTypes = {
  '.avif': 'image/avif',
  '.css': 'text/css; charset=utf-8',
  '.gif': 'image/gif',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.wasm': 'application/wasm',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

function acceptsGzip(header = '') {
  return header.split(',').some((encoding) => {
    const [name, ...parameters] = encoding.trim().split(';');
    if (name.toLowerCase() !== 'gzip') return false;
    const quality = parameters.find((parameter) => parameter.trim().startsWith('q='));
    return !quality || Number(quality.trim().slice(2)) > 0;
  });
}

const server = createServer(async (request, response) => {
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('X-Frame-Options', 'DENY');
  response.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  if (request.url === '/health' || request.url === '/health/') {
    response.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
    response.end(request.method === 'HEAD' ? undefined : 'ok');
    return;
  }

  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    let filePath = resolve(root, `.${pathname}`);
    if (filePath !== root && !filePath.startsWith(`${root}${sep}`)) {
      response.writeHead(400).end('Bad request');
      return;
    }

    let fileInfo;
    try {
      fileInfo = await stat(filePath);
      if (fileInfo.isDirectory()) {
        filePath = resolve(filePath, 'index.html');
        fileInfo = await stat(filePath);
      }
    } catch {
      // Expo Router uses client-side routes. Missing asset paths should stay 404s.
      if (extname(pathname)) {
        response.writeHead(404).end('Not found');
        return;
      }
      filePath = resolve(root, 'index.html');
      fileInfo = await stat(filePath);
    }

    const contentType = mimeTypes[extname(filePath).toLowerCase()] ?? 'application/octet-stream';
    const canCompress = /^(text\/|application\/(?:javascript|json))/.test(contentType);
    const compress = canCompress && fileInfo.size >= 1024 && acceptsGzip(request.headers['accept-encoding']);
    const headers = {
      'Content-Type': contentType,
      'Cache-Control': extname(filePath) === '.html'
        ? 'no-cache'
        : filePath.includes(`${sep}_expo${sep}static${sep}`)
          ? 'public, max-age=31536000, immutable'
          : 'public, max-age=3600',
    };
    if (compress) {
      headers['Content-Encoding'] = 'gzip';
      headers.Vary = 'Accept-Encoding';
    } else {
      headers['Content-Length'] = fileInfo.size;
    }

    response.writeHead(200, headers);
    if (request.method === 'HEAD') {
      response.end();
      return;
    }

    const file = createReadStream(filePath);
    file.on('error', () => response.destroy());
    if (compress) {
      const gzip = createGzip({ level: zlibConstants.Z_BEST_SPEED });
      gzip.on('error', () => response.destroy());
      file.pipe(gzip).pipe(response);
    } else {
      file.pipe(response);
    }
  } catch {
    response.writeHead(400).end('Bad request');
  }
});

const port = Number(process.env.PORT) || 8080;
server.listen(port, '0.0.0.0', () => {
  console.log(`Bruno Motor web app listening on port ${port}`);
});
