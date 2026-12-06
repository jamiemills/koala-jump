'use strict';

const ANIMALS = new Set([
  'koala',
  'kangaroo',
  'platypus',
  'echidna',
  'tasmanian-devil',
  'wombat',
  'kookaburra',
  'emu',
  'quokka',
  'bilby',
  'dolphin'
]);

const BLOCKED_WORDS = [
  'fuck',
  'shit',
  'bitch',
  'cunt',
  'dick',
  'piss',
  'wanker',
  'bastard'
];

function graphemes(value) {
  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    return Array.from(new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(value), function (item) {
      return item.segment;
    });
  }
  return Array.from(value);
}

function cleanName(value) {
  if (typeof value !== 'string') {
    return { ok: false, error: 'name required' };
  }
  let name = value.normalize('NFKC').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060\ufeff]/g, ' ');
  name = name.replace(/\s+/g, ' ').trim();
  const length = graphemes(name).length;
  if (length < 2 || length > 24) {
    return { ok: false, error: 'name must be 2-24 characters' };
  }
  if (!/^[\p{L}\p{N}\p{M} '#_-]+$/u.test(name)) {
    return { ok: false, error: 'name contains unsupported characters' };
  }
  if (/https?:|www\.|@|\.com|\.net|\.org/i.test(name)) {
    return { ok: false, error: 'links and emails are not allowed' };
  }
  const lowered = name.toLowerCase().replace(/[^a-z]/g, '');
  for (const word of BLOCKED_WORDS) {
    if (lowered.includes(word)) {
      return { ok: false, error: 'name is not allowed' };
    }
  }
  return { ok: true, value: name };
}

function integer(value) {
  return Number.isInteger(value) ? value : null;
}

function validateScore(payload) {
  const name = cleanName(payload.name);
  if (!name.ok) {
    return name;
  }
  if (!ANIMALS.has(payload.animal)) {
    return { ok: false, error: 'unknown animal' };
  }
  const score = integer(payload.score);
  const levels = integer(payload.levels);
  const duration = integer(payload.durationMs);
  if (score === null || score < 0 || score > 10000000) {
    return { ok: false, error: 'score out of range' };
  }
  if (levels === null || levels < 0 || levels > 10000) {
    return { ok: false, error: 'levels out of range' };
  }
  if (duration === null || duration < 5000 || duration > 86400000) {
    return { ok: false, error: 'duration out of range' };
  }
  if (levels === 0 && score > 15000) {
    return { ok: false, error: 'score is not plausible' };
  }
  if (levels > 0 && duration < levels * 7000) {
    return { ok: false, error: 'run is too fast for its levels' };
  }
  if (score > 5000 + levels * 25000) {
    return { ok: false, error: 'score is not plausible' };
  }
  let clientId = '';
  if (typeof payload.clientId === 'string' && /^[a-zA-Z0-9_-]{8,64}$/.test(payload.clientId)) {
    clientId = payload.clientId;
  }
  return {
    ok: true,
    value: {
      name: name.value,
      animal: payload.animal,
      score: score,
      levels: levels,
      durationMs: duration,
      clientId: clientId
    }
  };
}

module.exports = {
  ANIMALS,
  cleanName,
  validateScore
};
