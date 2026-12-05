'use strict';

const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { createStore, hashIp } = require('./leaderboard');
const { validateScore } = require('./validate');
const { serveStatic } = require('./static');

const DEFAULT_ROOT = path.resolve(__dirname, '..');
const DEFAULT_CLASSIC_ROOT = path.resolve(__dirname, '..', '..', 'classic');
const DEFAULT_DB = path.join(os.homedir(), '.local', 'state', 'koala-jump', 'koala.db');

function defaultDbPath() {
  return process.env.KOALA_DB || DEFAULT_DB;
}

function clampLimit(value) {
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed)) {
    return 50;
  }
  return Math.max(1, Math.min(50, parsed));
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer'
  });
  res.end(body);
}

function readJson(req, limit) {
  return new Promise(function (resolve, reject) {
    let size = 0;
    const chunks = [];
    req.on('data', function (chunk) {
      size += chunk.length;
      if (size > limit) {
        reject(Object.assign(new Error('payload too large'), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', function () {
      if (!chunks.length) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch (error) {
        reject(Object.assign(new Error('invalid json'), { statusCode: 400 }));
      }
    });
    req.on('error', reject);
  });
}

function clientIp(req) {
  const socket = req.socket && req.socket.remoteAddress ? req.socket.remoteAddress : '';
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return socket;
}

function createRateLimiter(options) {
  const settings = options || {};
  const perWindow = settings.perWindow === undefined ? 1 : settings.perWindow;
  const windowMs = settings.windowMs === undefined ? 15000 : settings.windowMs;
  const perHour = settings.perHour === undefined ? 30 : settings.perHour;
  const entries = new Map();

  function allowed(ip) {
    const now = Date.now();
    const history = (entries.get(ip) || []).filter(function (stamp) {
      return now - stamp < 3600000;
    });
    const recent = history.filter(function (stamp) {
      return now - stamp < windowMs;
    }).length;
    if (recent >= perWindow || history.length >= perHour) {
      entries.set(ip, history);
      return false;
    }
    history.push(now);
    entries.set(ip, history);
    if (entries.size > 5000) {
      entries.clear();
    }
    return true;
  }

  return { allowed: allowed };
}

function createGameServer(options) {
  const settings = options || {};
  const mode = settings.mode || 'beta';
  const root = path.resolve(settings.root || DEFAULT_ROOT);
  const classicRoot = path.resolve(settings.classicRoot || DEFAULT_CLASSIC_ROOT);
  const store = settings.store || createStore(settings.dbPath || defaultDbPath());
  const limiter = createRateLimiter(settings.rateLimit);
  const writeEnabled = settings.writeEnabled !== false;

  const server = http.createServer(function (req, res) {
    let parsed;
    try {
      parsed = new URL(req.url, 'http://localhost');
    } catch (error) {
      sendJson(res, 400, { error: 'bad request' });
      return;
    }
    const pathname = parsed.pathname;

    if (pathname === '/api/health') {
      sendJson(res, 200, { ok: true, time: new Date().toISOString() });
      return;
    }

    if (pathname === '/api/leaderboard') {
      if (req.method === 'GET') {
        const period = parsed.searchParams.get('period') === 'weekly' ? 'weekly' : 'all';
        let since = null;
        if (period === 'weekly') {
          const now = new Date();
          const day = (now.getUTCDay() + 6) % 7;
          const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - day));
          since = start.toISOString();
        }
        sendJson(res, 200, {
          period: period,
          updatedAt: new Date().toISOString(),
          entries: store.top(clampLimit(parsed.searchParams.get('limit')), since).map(function (entry, index) {
            return Object.assign({ rank: index + 1 }, entry);
          })
        });
        return;
      }
      if (req.method === 'POST') {
        if (!writeEnabled) {
          sendJson(res, 503, { error: 'leaderboard unavailable' });
          return;
        }
        const ip = clientIp(req);
        readJson(req, 8192).then(function (payload) {
          const result = validateScore(payload);
          if (!result.ok) {
            sendJson(res, 400, { error: result.error });
            return;
          }
          const limiterKey = result.value.clientId ? 'client:' + result.value.clientId : 'ip:' + ip;
          if (!limiter.allowed(limiterKey)) {
            sendJson(res, 429, { error: 'too many scores, try again shortly' });
            return;
          }
          const stored = store.insert(result.value, hashIp(ip + ':' + result.value.clientId));
          const ranked = store.rankFor(stored.entry.id);
          sendJson(res, stored.duplicate ? 200 : 201, {
            rank: ranked ? ranked.rank : null,
            entry: ranked ? ranked.entry : stored.entry
          });
        }).catch(function (error) {
          sendJson(res, error.statusCode || 400, { error: error.message });
        });
        return;
      }
      res.writeHead(405, { Allow: 'GET, POST', 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'method not allowed' }));
      return;
    }

    if (pathname === '/classic' || pathname === '/classic/') {
      if (serveStatic(req, res, { root: classicRoot, urlPath: '/index.html' })) {
        return;
      }
    } else if (pathname.startsWith('/classic/')) {
      if (serveStatic(req, res, { root: classicRoot, urlPath: pathname.slice('/classic'.length) })) {
        return;
      }
    } else if (mode === 'classic') {
      if (serveStatic(req, res, { root: classicRoot, urlPath: pathname === '/' ? '/index.html' : pathname })) {
        return;
      }
    } else if (serveStatic(req, res, { root: root, urlPath: pathname === '/' ? '/index.html' : pathname })) {
      return;
    }

    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end('not found');
  });

  server.on('close', function () {
    store.close();
  });

  return { server: server, store: store };
}

function parseArgs(argv) {
  const result = { mode: 'beta', port: 4318 };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--mode') {
      result.mode = argv[++i];
    } else if (arg === '--port') {
      result.port = Number.parseInt(argv[++i], 10);
    } else if (arg === '--db') {
      result.dbPath = argv[++i];
    } else if (arg === '--root') {
      result.root = argv[++i];
    } else if (arg === '--classic-root') {
      result.classicRoot = argv[++i];
    }
  }
  return result;
}

if (require.main === module) {
  const args = parseArgs(process.argv.slice(2));
  const app = createGameServer(args);
  app.server.listen(args.port, '0.0.0.0', function () {
    console.log('koala-jump server mode=' + args.mode + ' port=' + args.port);
  });
  function stop() {
    app.server.close(function () {
      process.exit(0);
    });
  }
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
}

module.exports = {
  createGameServer,
  createRateLimiter,
  readJson
};
