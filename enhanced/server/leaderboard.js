'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

const SCHEMA_VERSION = '1';

function createStore(dbPath) {
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL');
  db.exec('PRAGMA busy_timeout = 5000');
  db.exec(`
    CREATE TABLE IF NOT EXISTS scores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      animal TEXT NOT NULL,
      score INTEGER NOT NULL,
      levels INTEGER NOT NULL DEFAULT 0,
      duration_ms INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
      ip_hash TEXT NOT NULL DEFAULT ''
    );
    CREATE INDEX IF NOT EXISTS idx_scores_top
      ON scores(score DESC, created_at ASC);
    CREATE INDEX IF NOT EXISTS idx_scores_recent
      ON scores(created_at DESC, score DESC);
    CREATE TABLE IF NOT EXISTS meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);
  const version = db.prepare('SELECT value FROM meta WHERE key = ?').get('schema');
  if (!version) {
    db.prepare('INSERT INTO meta (key, value) VALUES (?, ?)').run('schema', SCHEMA_VERSION);
  }

  const insertStatement = db.prepare(`
    INSERT INTO scores (name, animal, score, levels, duration_ms, ip_hash)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const topStatement = db.prepare(`
    SELECT id, name, animal, score, levels, created_at
    FROM scores
    ORDER BY score DESC, created_at ASC
    LIMIT ?
  `);
  const topSinceStatement = db.prepare(`
    SELECT id, name, animal, score, levels, created_at
    FROM scores
    WHERE created_at >= ?
    ORDER BY score DESC, created_at ASC
    LIMIT ?
  `);
  const rankStatement = db.prepare(`
    SELECT COUNT(*) AS rank
    FROM scores
    WHERE score > ? OR (score = ? AND created_at < ?)
  `);
  const recentStatement = db.prepare(`
    SELECT id, name, animal, score, levels, created_at
    FROM scores
    WHERE name = ? AND score = ? AND levels = ?
      AND created_at >= strftime('%Y-%m-%dT%H:%M:%fZ','now','-60 seconds')
    ORDER BY created_at DESC
    LIMIT 1
  `);
  const byIdStatement = db.prepare(`
    SELECT id, name, animal, score, levels, created_at
    FROM scores
    WHERE id = ?
  `);

  function mapRow(row) {
    return {
      id: row.id,
      name: row.name,
      animal: row.animal,
      score: row.score,
      levels: row.levels,
      createdAt: row.created_at
    };
  }

  function top(limit, since) {
    const rows = since ? topSinceStatement.all(since, limit) : topStatement.all(limit);
    return rows.map(mapRow);
  }

  function rankFor(id) {
    const row = byIdStatement.get(id);
    if (!row) {
      return null;
    }
    const result = rankStatement.get(row.score, row.score, row.created_at);
    return { rank: Number(result.rank) + 1, entry: mapRow(row) };
  }

  function insert(entry, ipHash) {
    const recent = recentStatement.get(entry.name, entry.score, entry.levels);
    if (recent) {
      return { duplicate: true, entry: mapRow(recent) };
    }
    const result = insertStatement.run(
      entry.name,
      entry.animal,
      entry.score,
      entry.levels,
      entry.durationMs,
      ipHash || ''
    );
    return { duplicate: false, entry: byIdStatement.get(result.lastInsertRowid) };
  }

  function close() {
    db.exec('PRAGMA wal_checkpoint(TRUNCATE)');
    db.close();
  }

  return {
    top: top,
    insert: insert,
    rankFor: rankFor,
    close: close,
    db: db
  };
}

function hashIp(ip) {
  return crypto.createHash('sha256').update('koala-jump:' + (ip || '')).digest('hex').slice(0, 24);
}

module.exports = {
  createStore,
  hashIp
};
