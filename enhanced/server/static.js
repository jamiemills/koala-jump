'use strict';

const fs = require('node:fs');
const path = require('node:path');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.ico': 'image/x-icon'
};

const DEFAULT_DENY = new Set(['server', 'test', 'data', 'node_modules', '.agents', 'package.json', 'package-lock.json']);

function resolvePath(root, urlPath, deny) {
  let decoded;
  try {
    decoded = decodeURIComponent(urlPath);
  } catch (error) {
    return null;
  }
  if (decoded.includes('\u0000')) {
    return null;
  }
  const cleaned = decoded.replace(/^\/+/, '');
  const normalized = path.normalize(cleaned);
  if (normalized.startsWith('..') || path.isAbsolute(normalized)) {
    return null;
  }
  const segments = normalized.split(path.sep);
  for (const segment of segments) {
    if (segment.startsWith('.') || deny.has(segment)) {
      return null;
    }
  }
  const full = path.join(root, normalized);
  const rootResolved = path.resolve(root);
  const fullResolved = path.resolve(full);
  if (fullResolved !== rootResolved && !fullResolved.startsWith(rootResolved + path.sep)) {
    return null;
  }
  return fullResolved;
}

function serveStatic(req, res, options) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD', 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('method not allowed');
    return true;
  }
  const deny = options.deny || DEFAULT_DENY;
  let urlPath = options.urlPath || '/';
  if (urlPath.endsWith('/')) {
    urlPath += 'index.html';
  }
  const filePath = resolvePath(options.root, urlPath, deny);
  if (!filePath) {
    return false;
  }
  let stat;
  try {
    stat = fs.statSync(filePath);
  } catch (error) {
    return false;
  }
  if (stat.isDirectory()) {
    return serveStatic(req, res, Object.assign({}, options, { urlPath: urlPath + '/index.html' }));
  }
  const type = MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
  const headers = {
    'Content-Type': type,
    'Content-Length': stat.size,
    'Cache-Control': 'no-cache',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer'
  };
  res.writeHead(200, headers);
  if (req.method === 'HEAD') {
    res.end();
    return true;
  }
  const stream = fs.createReadStream(filePath);
  stream.on('error', function () {
    res.destroy();
  });
  stream.pipe(res);
  return true;
}

module.exports = {
  serveStatic,
  resolvePath
};
