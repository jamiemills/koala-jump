'use strict';

const { test, before, after } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createGameServer } = require('../server/server');
const { createStore } = require('../server/leaderboard');

let app;
let server;
let base;
let tempDir;
let dbPath;

before(async function () {
  tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'koala-test-'));
  dbPath = path.join(tempDir, 'leaderboard.db');
  app = createGameServer({
    mode: 'beta',
    dbPath: dbPath,
    root: path.resolve(__dirname, '..'),
    classicRoot: path.resolve(__dirname, '..', '..', 'classic'),
    rateLimit: { perWindow: 100, perHour: 1000 }
  });
  server = app.server;
  await new Promise(function (resolve) {
    server.listen(0, '127.0.0.1', resolve);
  });
  base = 'http://127.0.0.1:' + server.address().port;
});

after(async function () {
  await new Promise(function (resolve) {
    server.close(resolve);
  });
  fs.rmSync(tempDir, { recursive: true, force: true });
});

async function post(payload) {
  return fetch(base + '/api/leaderboard', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
}

test('health responds', async function () {
  const response = await fetch(base + '/api/health');
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.ok, true);
});

test('valid score posts and ranks by score', async function () {
  const first = await post({ name: 'Kobi', animal: 'koala', score: 5000, levels: 5, durationMs: 60000 });
  assert.equal(first.status, 201);
  const firstBody = await first.json();
  assert.equal(firstBody.rank, 1);

  const second = await post({ name: 'Nell', animal: 'platypus', score: 9000, levels: 9, durationMs: 120000 });
  assert.equal(second.status, 201);
  const secondBody = await second.json();
  assert.equal(secondBody.rank, 1);

  const board = await fetch(base + '/api/leaderboard?limit=50');
  assert.equal(board.status, 200);
  const body = await board.json();
  assert.equal(body.entries[0].name, 'Nell');
  assert.equal(body.entries[0].levels, 9);
  assert.equal(body.entries[1].name, 'Kobi');
});

test('levels never affect ranking', async function () {
  const lowScoreManyLevels = await post({ name: 'Many', animal: 'wombat', score: 5500, levels: 30, durationMs: 900000 });
  assert.equal(lowScoreManyLevels.status, 201);
  const highScoreFewLevels = await post({ name: 'Few', animal: 'emu', score: 5600, levels: 2, durationMs: 60000 });
  assert.equal(highScoreFewLevels.status, 201);
  const board = await fetch(base + '/api/leaderboard?limit=50');
  const body = await board.json();
  const high = body.entries.find(entry => entry.name === 'Few');
  const low = body.entries.find(entry => entry.name === 'Many');
  assert.ok(high.rank < low.rank);
  assert.equal(high.levels, 2);
  assert.equal(low.levels, 30);
});

test('long friendly names and the dolphin are accepted', async function () {
  const response = await post({ name: 'Dolly the Dolphin', animal: 'dolphin', score: 2500, levels: 4, durationMs: 90000 });
  assert.equal(response.status, 201);
  const body = await response.json();
  assert.equal(body.entry.name, 'Dolly the Dolphin');
});

test('weekly board returns recent scores', async function () {
  const response = await fetch(base + '/api/leaderboard?period=weekly&limit=50');
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.period, 'weekly');
  assert.ok(Array.isArray(body.entries));
});

test('hashtags are allowed in names', async function () {
  const response = await post({ name: '#1 Koala', animal: 'koala', score: 1500, levels: 3, durationMs: 70000 });
  assert.equal(response.status, 201);
  const body = await response.json();
  assert.equal(body.entry.name, '#1 Koala');
});

test('invalid payloads are rejected', async function () {
  const cases = [
    { name: 'A', animal: 'koala', score: 100, levels: 1, durationMs: 20000 },
    { name: 'Kobi', animal: 'dragon', score: 100, levels: 1, durationMs: 20000 },
    { name: '<script>alert(1)</script>', animal: 'koala', score: 100, levels: 1, durationMs: 20000 },
    { name: 'Kobi', animal: 'koala', score: -1, levels: 1, durationMs: 20000 },
    { name: 'Kobi', animal: 'koala', score: 100, levels: 20, durationMs: 5000 },
    { name: 'Kobi', animal: 'koala', score: 9000000, levels: 1, durationMs: 20000 }
  ];
  for (const payload of cases) {
    const response = await post(payload);
    assert.equal(response.status, 400);
  }
});

test('duplicate score is deduplicated', async function () {
  const payload = { name: 'Mia', animal: 'quokka', score: 4200, levels: 4, durationMs: 50000 };
  const first = await post(payload);
  assert.equal(first.status, 201);
  const firstBody = await first.json();
  const second = await post(payload);
  assert.equal(second.status, 200);
  const secondBody = await second.json();
  assert.equal(secondBody.entry.id, firstBody.entry.id);
});

test('static game is served and internals are not', async function () {
  const index = await fetch(base + '/');
  assert.equal(index.status, 200);
  assert.match(await index.text(), /<!doctype html>/i);

  const classic = await fetch(base + '/classic/');
  assert.equal(classic.status, 200);

  const secret = await fetch(base + '/server/server.js');
  assert.equal(secret.status, 404);

  const data = await fetch(base + '/data/leaderboard.db');
  assert.equal(data.status, 404);
});

test('store persists scores across reopen', function () {
  const persistPath = path.join(tempDir, 'persist.db');
  const first = createStore(persistPath);
  first.insert({ name: 'Persist', animal: 'bilby', score: 777, levels: 2, durationMs: 30000 }, 'hash');
  first.close();

  const second = createStore(persistPath);
  const rows = second.top(10);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].name, 'Persist');
  second.close();
});
