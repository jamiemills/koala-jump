(function () {
  'use strict';

  const STORAGE_KEY = 'koala-jump-v2-muted';
  const AUDIO_VERSION_KEY = 'koala-jump-v2-audio-version';
  const AUDIO_VERSION = '2';

  const SONGS = [
    {
      id: 'fallback-a',
      tempo: 94,
      base: 62,
      scale: [0, 2, 4, 7, 9, 12, 14, 16],
      melody: [0, null, 2, 4, null, 5, null, 4, 7, null, 5, 4, null, 2, null, null],
      timbre: 'triangle',
      ambient: 'bush'
    },
    {
      id: 'fallback-b',
      tempo: 104,
      base: 65,
      scale: [0, 2, 4, 7, 9, 12, 14, 16],
      melody: [4, null, 2, 0, null, 2, 4, null, 5, null, 7, 5, 4, null, 2, null],
      timbre: 'sine',
      ambient: 'bush'
    },
    {
      id: 'fallback-c',
      tempo: 112,
      base: 67,
      scale: [0, 2, 4, 7, 9, 12, 14, 16],
      melody: [0, 2, null, 4, null, 5, 4, 2, 7, null, 5, null, 4, 2, null, null],
      timbre: 'triangle',
      ambient: 'coast'
    }
  ];

  let audioContext = null;
  let master = null;
  let compressor = null;
  let sfxBus = null;
  let musicBus = null;
  let noiseBuffer = null;
  let muted = false;
  let volume = 0.85;

  try {
    const storedVersion = window.localStorage.getItem(AUDIO_VERSION_KEY);
    if (storedVersion !== AUDIO_VERSION) {
      window.localStorage.setItem(AUDIO_VERSION_KEY, AUDIO_VERSION);
      window.localStorage.setItem(STORAGE_KEY, '0');
      muted = false;
    } else {
      muted = window.localStorage.getItem(STORAGE_KEY) === '1';
    }
  } catch (error) {
    muted = false;
  }

  let musicTimer = null;
  let musicPlaying = false;
  let nextStepTime = 0;
  let stepIndex = 0;
  let activeSong = SONGS[0];
  let bossMode = false;
  let ambientSource = null;
  let ambientGain = null;
  let ambientFilter = null;

  function midiToFrequency(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function hashString(value) {
    let hash = 2166136261;
    const text = String(value || '');
    for (let i = 0; i < text.length; i += 1) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  function seededRandom(seed) {
    let state = seed || 1;
    return function () {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    };
  }

  function ensureContext() {
    if (navigator.audioSession) {
      try {
        navigator.audioSession.type = 'playback';
      } catch (error) {}
    }
    if (!audioContext) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) {
        return null;
      }

      audioContext = new AudioCtor();
      compressor = audioContext.createDynamicsCompressor();
      compressor.threshold.value = -20;
      compressor.knee.value = 8;
      compressor.ratio.value = 12;
      compressor.attack.value = 0.003;
      compressor.release.value = 0.25;

      master = audioContext.createGain();
      master.gain.value = muted ? 0.0001 : volume * 4.0;
      compressor.connect(master);
      master.connect(audioContext.destination);

      sfxBus = audioContext.createGain();
      sfxBus.gain.value = 0.72;
      sfxBus.connect(compressor);

      musicBus = audioContext.createGain();
      musicBus.gain.value = 0.66;
      musicBus.connect(compressor);

      const sampleCount = Math.floor(audioContext.sampleRate * 1.2);
      noiseBuffer = audioContext.createBuffer(1, sampleCount, audioContext.sampleRate);
      const channel = noiseBuffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i += 1) {
        channel[i] = Math.random() * 2 - 1;
      }

      const unlock = audioContext.createBufferSource();
      unlock.buffer = audioContext.createBuffer(1, 1, audioContext.sampleRate);
      unlock.connect(audioContext.destination);
      unlock.start(0);
    }

    if (audioContext.state !== 'running') {
      audioContext.resume().catch(function () {});
    }

    return audioContext;
  }

  function scheduleTone(bus, frequency, when, duration, type, volume, endFrequency) {
    if (!audioContext || !bus) {
      return;
    }

    const oscillator = audioContext.createOscillator();
    const envelope = audioContext.createGain();
    oscillator.type = type || 'sine';
    oscillator.frequency.setValueAtTime(Math.max(20, frequency), when);

    if (endFrequency) {
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), when + duration);
    }

    envelope.gain.setValueAtTime(0.0001, when);
    envelope.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), when + 0.008);
    envelope.gain.exponentialRampToValueAtTime(0.0001, when + duration);

    oscillator.connect(envelope);
    envelope.connect(bus);
    oscillator.start(when);
    oscillator.stop(when + duration + 0.08);
  }

  function scheduleNoise(bus, when, duration, volume, filterType, frequency, q) {
    if (!audioContext || !bus || !noiseBuffer) {
      return;
    }

    const source = audioContext.createBufferSource();
    source.buffer = noiseBuffer;

    const filter = audioContext.createBiquadFilter();
    filter.type = filterType || 'lowpass';
    filter.frequency.setValueAtTime(frequency || 1200, when);
    filter.Q.value = q || 0.8;

    const envelope = audioContext.createGain();
    envelope.gain.setValueAtTime(0.0001, when);
    envelope.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), when + 0.007);
    envelope.gain.exponentialRampToValueAtTime(0.0001, when + duration);

    source.connect(filter);
    filter.connect(envelope);
    envelope.connect(bus);
    source.start(when);
    source.stop(when + duration + 0.04);
  }

  function sfxTone(frequency, endFrequency, duration, type, volume, delay) {
    const context = ensureContext();
    if (!context) {
      return;
    }
    scheduleTone(sfxBus, frequency, context.currentTime + (delay || 0), duration, type, volume, endFrequency);
  }

  function sfxNoise(duration, volume, filterType, frequency, q, delay) {
    const context = ensureContext();
    if (!context) {
      return;
    }
    scheduleNoise(sfxBus, context.currentTime + (delay || 0), duration, volume, filterType, frequency, q);
  }

  function jump() {
    sfxTone(300, 840, 0.17, 'triangle', 0.11);
    sfxTone(680, 1180, 0.12, 'sine', 0.045, 0.012);
    sfxNoise(0.09, 0.018, 'highpass', 1800, 0.6);
  }

  function land() {
    sfxTone(155, 58, 0.14, 'sine', 0.115);
    sfxNoise(0.09, 0.04, 'lowpass', 520, 0.7);
  }

  function point() {
    sfxTone(1046, 1046, 0.08, 'triangle', 0.04);
    sfxTone(1568, 1568, 0.11, 'sine', 0.032, 0.055);
  }

  function leaf(streak, golden) {
    const context = ensureContext();
    if (!context) {
      return;
    }
    const now = context.currentTime;
    const step = Math.min(10, Math.floor((streak || 0) / 5));
    const base = 880 * Math.pow(2, step / 12);
    scheduleTone(sfxBus, base, now, 0.09, 'triangle', 0.055);
    scheduleTone(sfxBus, base * 1.5, now + 0.025, 0.12, 'sine', 0.038);
    if (golden) {
      scheduleTone(sfxBus, base * 1.5, now + 0.08, 0.13, 'triangle', 0.045);
      scheduleTone(sfxBus, base * 2, now + 0.15, 0.18, 'sine', 0.04);
      scheduleTone(sfxBus, base * 3, now + 0.23, 0.22, 'sine', 0.03);
    }
  }

  function bubble(streak, golden) {
    const context = ensureContext();
    if (!context) {
      return;
    }
    const now = context.currentTime;
    const step = Math.min(10, Math.floor((streak || 0) / 5));
    const base = 620 * Math.pow(2, step / 14);
    scheduleTone(sfxBus, base, now, 0.07, 'sine', 0.055, base * 1.7);
    scheduleNoise(sfxBus, now, 0.05, 0.012, 'bandpass', 1400, 2);
    if (golden) {
      scheduleTone(sfxBus, base * 1.6, now + 0.07, 0.1, 'sine', 0.04);
      scheduleTone(sfxBus, base * 2.2, now + 0.14, 0.14, 'triangle', 0.035);
    }
  }

  function shell(streak, golden) {
    const context = ensureContext();
    if (!context) {
      return;
    }
    const now = context.currentTime;
    const step = Math.min(10, Math.floor((streak || 0) / 5));
    const base = 740 * Math.pow(2, step / 16);
    scheduleTone(sfxBus, base, now, 0.09, 'triangle', 0.05);
    scheduleTone(sfxBus, base * 1.26, now + 0.035, 0.12, 'sine', 0.035);
    if (golden) {
      scheduleTone(sfxBus, base * 1.5, now + 0.09, 0.13, 'triangle', 0.04);
      scheduleTone(sfxBus, base * 2, now + 0.16, 0.16, 'sine', 0.032);
    }
  }

  function heart() {
    const context = ensureContext();
    if (!context) {
      return;
    }
    const now = context.currentTime;
    [523.25, 659.25, 783.99].forEach(function (frequency, index) {
      scheduleTone(sfxBus, frequency, now + index * 0.08, 0.24, 'triangle', 0.05);
    });
  }

  function hit() {
    sfxTone(200, 58, 0.34, 'sawtooth', 0.11);
    sfxTone(92, 42, 0.28, 'square', 0.055);
    sfxNoise(0.26, 0.12, 'bandpass', 620, 0.9);
  }

  function roar() {
    const context = ensureContext();
    if (!context) {
      return;
    }

    const now = context.currentTime;
    scheduleTone(sfxBus, 72, now, 0.9, 'sawtooth', 0.13, 40);
    scheduleTone(sfxBus, 112, now + 0.04, 0.75, 'square', 0.045, 58);
    scheduleNoise(sfxBus, now, 0.75, 0.08, 'lowpass', 360, 0.8);
  }

  function bossHorn(seed) {
    const context = ensureContext();
    if (!context) {
      return;
    }

    const now = context.currentTime;
    const offset = hashString(seed || 'boss') % 18;
    const root = 46 + offset;
    scheduleTone(sfxBus, root, now, 1.5, 'sawtooth', 0.13, root * 0.76);
    scheduleTone(sfxBus, root * 1.5, now + 0.03, 1.25, 'square', 0.05, root * 1.1);
    scheduleTone(sfxBus, root * 2, now + 0.06, 1.0, 'triangle', 0.04, root * 1.4);
    scheduleNoise(sfxBus, now, 1.2, 0.09, 'lowpass', 260, 0.7);
    scheduleTone(sfxBus, root * 0.74, now + 0.48, 1.35, 'sawtooth', 0.11, root * 0.55);
    scheduleTone(sfxBus, root * 1.12, now + 0.52, 1.0, 'square', 0.04, root * 0.8);
    scheduleNoise(sfxBus, now + 0.5, 0.9, 0.07, 'lowpass', 220, 0.6);
  }

  function click() {
    sfxTone(720, 920, 0.06, 'sine', 0.035);
  }

  function attack() {
    sfxTone(280, 760, 0.11, 'sawtooth', 0.055);
    sfxTone(620, 1180, 0.08, 'triangle', 0.03, 0.01);
    sfxNoise(0.07, 0.018, 'highpass', 1600, 0.7);
  }

  function bossHit() {
    sfxTone(170, 64, 0.18, 'square', 0.075);
    sfxNoise(0.14, 0.06, 'bandpass', 520, 0.9);
  }

  function fire() {
    sfxTone(320, 92, 0.22, 'sawtooth', 0.045);
    sfxNoise(0.18, 0.028, 'bandpass', 900, 0.7);
  }

  function fireHit() {
    sfxTone(140, 52, 0.26, 'sawtooth', 0.075);
    sfxNoise(0.18, 0.06, 'lowpass', 500, 0.6);
  }

  function bombThrow() {
    sfxTone(220, 84, 0.24, 'triangle', 0.05);
    sfxNoise(0.1, 0.02, 'lowpass', 700, 0.6);
  }

  function explosion() {
    sfxTone(90, 36, 0.55, 'sawtooth', 0.11);
    sfxTone(180, 48, 0.35, 'square', 0.05);
    sfxNoise(0.5, 0.12, 'lowpass', 320, 0.5);
  }

  function fanfare() {
    const context = ensureContext();
    if (!context) {
      return;
    }

    const now = context.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach(function (frequency, index) {
      scheduleTone(sfxBus, frequency, now + index * 0.13, 0.32, 'triangle', 0.07);
    });
    scheduleTone(sfxBus, 261.63, now, 0.5, 'sine', 0.045);
    scheduleTone(sfxBus, 392, now + 0.26, 0.4, 'sine', 0.04);
  }

  function victory() {
    const context = ensureContext();
    if (!context) {
      return;
    }

    const now = context.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568, 2093];
    notes.forEach(function (frequency, index) {
      scheduleTone(sfxBus, frequency, now + index * 0.14, 0.42, 'triangle', 0.06);
    });
    scheduleTone(sfxBus, 261.63, now, 0.8, 'sine', 0.05);
    scheduleTone(sfxBus, 392, now + 0.3, 0.65, 'sine', 0.04);
    scheduleTone(sfxBus, 523.25, now + 0.62, 0.9, 'sine', 0.04);
  }

  function gameOver() {
    const context = ensureContext();
    if (!context) {
      return;
    }

    const now = context.currentTime;
    const notes = [392, 329.63, 261.63, 196];
    notes.forEach(function (frequency, index) {
      scheduleTone(sfxBus, frequency, now + index * 0.18, 0.3, 'triangle', 0.055);
    });
  }

  function makeSong(scene) {
    const id = scene && scene.id ? scene.id : 'title-theme';
    const habitats = (scene && scene.habitats) || [];
    const hasHabitat = function (names) {
      return names.some(function (name) {
        return habitats.indexOf(name) !== -1;
      });
    };
    const water = Boolean(scene && scene.underwater) || hasHabitat(['water', 'river', 'wetland', 'billabong', 'reef', 'ocean', 'coast', 'beach']);
    const night = Boolean(scene && scene.night);
    const rainforest = hasHabitat(['rainforest', 'forest']);
    const alpine = hasHabitat(['alpine']);
    const desert = hasHabitat(['desert', 'scrub']);
    const seed = hashString(id + ':' + habitats.join(',') + ':' + (night ? 'n' : 'd'));
    const random = seededRandom(seed);

    let scale;
    let timbre;
    let ambient;
    let base;
    let tempo;

    if (water && night) {
      scale = [0, 2, 3, 5, 7, 8, 10, 12];
      timbre = 'sine';
      ambient = 'deep';
      base = 50 + Math.floor(random() * 6);
      tempo = 72 + Math.floor(random() * 14);
    } else if (water) {
      scale = [0, 2, 4, 7, 9, 12, 14, 16];
      timbre = 'sine';
      ambient = 'water';
      base = 57 + Math.floor(random() * 6);
      tempo = 80 + Math.floor(random() * 15);
    } else if (night) {
      scale = [0, 2, 3, 5, 7, 8, 10, 12];
      timbre = 'triangle';
      ambient = 'night';
      base = 52 + Math.floor(random() * 6);
      tempo = 76 + Math.floor(random() * 12);
    } else if (rainforest) {
      scale = [0, 2, 4, 7, 9, 11, 12, 14];
      timbre = 'sine';
      ambient = 'forest';
      base = 59 + Math.floor(random() * 7);
      tempo = 96 + Math.floor(random() * 18);
    } else if (alpine) {
      scale = [0, 2, 3, 7, 8, 10, 12, 14];
      timbre = 'triangle';
      ambient = 'wind';
      base = 55 + Math.floor(random() * 6);
      tempo = 82 + Math.floor(random() * 14);
    } else if (desert) {
      scale = [0, 3, 5, 7, 10, 12, 15, 17];
      timbre = 'triangle';
      ambient = 'wind';
      base = 54 + Math.floor(random() * 7);
      tempo = 88 + Math.floor(random() * 16);
    } else {
      scale = [0, 2, 4, 7, 9, 12, 14, 16];
      timbre = 'triangle';
      ambient = 'bush';
      base = 60 + Math.floor(random() * 7);
      tempo = 92 + Math.floor(random() * 16);
    }

    if (id === 'title-theme') {
      tempo = 78;
      base = 57;
      timbre = 'sine';
      ambient = 'bush';
    }

    const melody = [];
    for (let i = 0; i < 32; i += 1) {
      const restChance = night ? 0.52 : water ? 0.42 : 0.36;
      melody.push(random() < restChance ? null : Math.floor(random() * scale.length));
    }
    melody[0] = 0;
    melody[8] = melody[8] === null && random() > 0.35 ? 2 : melody[8];
    melody[16] = random() > 0.3 ? 4 : 0;

    return {
      id: id,
      seed: seed,
      tempo: tempo,
      base: base,
      scale: scale,
      melody: melody,
      timbre: timbre,
      ambient: ambient
    };
  }

  function startAmbient(kind, seed) {
    stopAmbient();
    if (!audioContext || !noiseBuffer || !musicBus) {
      return;
    }
    const source = audioContext.createBufferSource();
    source.buffer = noiseBuffer;
    source.loop = true;

    const filter = audioContext.createBiquadFilter();
    const gain = audioContext.createGain();
    const drift = ((seed || 0) % 160) - 80;
    let volume = 0.012;
    if (kind === 'water') {
      filter.type = 'bandpass';
      filter.frequency.value = 520 + drift;
      filter.Q.value = 0.5;
      volume = 0.02;
    } else if (kind === 'deep') {
      filter.type = 'lowpass';
      filter.frequency.value = 210 + drift;
      filter.Q.value = 0.6;
      volume = 0.028;
    } else if (kind === 'wind') {
      filter.type = 'lowpass';
      filter.frequency.value = 280 + drift;
      filter.Q.value = 0.3;
      volume = 0.022;
    } else if (kind === 'forest') {
      filter.type = 'lowpass';
      filter.frequency.value = 900 + drift;
      filter.Q.value = 0.4;
      volume = 0.012;
    } else if (kind === 'night') {
      filter.type = 'highpass';
      filter.frequency.value = 2600 + drift;
      filter.Q.value = 0.5;
      volume = 0.008;
    } else {
      filter.type = 'lowpass';
      filter.frequency.value = 600 + drift;
      filter.Q.value = 0.4;
      volume = 0.01;
    }
    gain.gain.value = 0;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(musicBus);
    source.start();
    gain.gain.setTargetAtTime(volume, audioContext.currentTime + 0.1, 0.8);
    ambientSource = source;
    ambientFilter = filter;
    ambientGain = gain;
  }

  function stopAmbient() {
    if (ambientGain && audioContext) {
      try {
        ambientGain.gain.setTargetAtTime(0.0001, audioContext.currentTime, 0.2);
      } catch (error) {}
    }
    if (ambientSource) {
      try {
        ambientSource.stop(audioContext ? audioContext.currentTime + 0.4 : 0);
      } catch (error) {}
      ambientSource = null;
    }
    ambientGain = null;
    ambientFilter = null;
  }

  function playMusicStep(step, when, stepDuration, song) {
    const melody = song.melody || [];
    const degree = melody[step % melody.length];
    const timbre = song.timbre || 'triangle';
    if (degree !== null && degree !== undefined) {
      const midi = song.base + song.scale[degree % song.scale.length];
      scheduleTone(musicBus, midiToFrequency(midi), when, stepDuration * 1.6, timbre, 0.075);
      if (step % 8 === 0) {
        scheduleTone(musicBus, midiToFrequency(midi + 12), when + 0.02, stepDuration * 1.3, 'sine', 0.032);
      }
    }

    if (step % 8 === 0) {
      scheduleTone(musicBus, midiToFrequency(song.base - 12), when, stepDuration * 3.4, 'sine', 0.075);
    } else if (step % 8 === 4) {
      scheduleTone(musicBus, midiToFrequency(song.base - 5), when, stepDuration * 2.2, 'sine', 0.035);
    }

    if (step % 2 === 1) {
      scheduleNoise(musicBus, when, 0.04, song.tempo > 100 ? 0.012 : 0.007, 'highpass', 5200, 0.7);
    }

    if (song.ambient === 'forest' && step % 8 === 2) {
      scheduleTone(musicBus, 1760 + (song.seed % 320), when, 0.09, 'sine', 0.016, 2200);
    } else if (song.ambient === 'night' && step % 8 === 6) {
      scheduleTone(musicBus, 2600 + (song.seed % 500), when, 0.05, 'sine', 0.008, 3000);
    } else if (song.ambient === 'water' && step % 8 === 3) {
      scheduleNoise(musicBus, when, 0.28, 0.014, 'bandpass', 780, 0.6);
    } else if (song.ambient === 'deep' && step % 8 === 2) {
      scheduleTone(musicBus, 1800 + (song.seed % 500), when, 0.08, 'sine', 0.009, 2400);
    } else if (song.ambient === 'deep' && step % 8 === 6) {
      scheduleNoise(musicBus, when, 0.4, 0.012, 'lowpass', 240, 0.5);
    } else if (song.ambient === 'bush' && step % 16 === 10) {
      scheduleTone(musicBus, 1320 + (song.seed % 260), when, 0.07, 'sine', 0.012, 1800);
    }

    if (bossMode && step % 2 === 0) {
      scheduleTone(musicBus, 92, when, 0.14, 'sine', 0.06, 52);
    }
  }

  function scheduleMusic() {
    if (!musicPlaying || !audioContext) {
      return;
    }

    const song = activeSong;
    const stepDuration = 60 / (song.tempo + (bossMode ? 14 : 0)) / 2;
    while (nextStepTime < audioContext.currentTime + 0.22) {
      playMusicStep(stepIndex, nextStepTime, stepDuration, song);
      stepIndex += 1;
      nextStepTime += stepDuration;
    }
  }

  function beginMusic(song) {
    const context = ensureContext();
    if (!context) {
      return;
    }
    stopMusic();
    activeSong = song;
    bossMode = false;
    musicPlaying = true;
    stepIndex = 0;
    nextStepTime = context.currentTime + 0.08;
    startAmbient(song.ambient, song.seed);
    scheduleMusic();
    musicTimer = window.setInterval(scheduleMusic, 55);
  }

  function startMusic(songIndex) {
    beginMusic(SONGS[Math.max(0, Math.min(SONGS.length - 1, songIndex || 0))]);
  }

  function startScene(scene) {
    beginMusic(makeSong(scene));
  }

  function startTitle() {
    beginMusic(makeSong({ id: 'title-theme', habitats: ['bush'], night: false }));
  }

  function stopMusic() {
    musicPlaying = false;
    if (musicTimer !== null) {
      window.clearInterval(musicTimer);
      musicTimer = null;
    }
    stopAmbient();
  }

  function setBoss(active) {
    bossMode = Boolean(active);
  }

  function toggleMute() {
    ensureContext();
    muted = !muted;
    try {
      window.localStorage.setItem(STORAGE_KEY, muted ? '1' : '0');
    } catch (error) {}

    if (audioContext && master) {
      const now = audioContext.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setTargetAtTime(muted ? 0.0001 : volume * 4.0, now, 0.04);
    }

    return muted;
  }

  function isMuted() {
    return muted;
  }

  function setVolume(value) {
    const numeric = Number(value);
    volume = Math.max(0, Math.min(1, Number.isFinite(numeric) ? numeric / 100 : 0.85));
    if (audioContext && master) {
      const now = audioContext.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setTargetAtTime(muted ? 0.0001 : volume * 4.0, now, 0.04);
    }
  }

  function getVolume() {
    return Math.round(volume * 100);
  }

  function isUnlocked() {
    return Boolean(audioContext && audioContext.state === 'running');
  }

  function isMusicPlaying() {
    return musicPlaying;
  }

  function musicInfo() {
    return {
      id: activeSong.id,
      tempo: activeSong.tempo,
      base: activeSong.base,
      scale: activeSong.scale.slice(),
      ambient: activeSong.ambient
    };
  }

  function meter(duration) {
    const context = ensureContext();
    if (!context) {
      return Promise.resolve(0);
    }
    return new Promise(function (resolve) {
      const analyser = context.createAnalyser();
      analyser.fftSize = 256;
      const sink = context.createGain();
      sink.gain.value = 0;
      master.connect(analyser);
      analyser.connect(sink);
      sink.connect(context.destination);
      const data = new Uint8Array(analyser.fftSize);
      let peak = 0;
      const timer = window.setInterval(function () {
        analyser.getByteTimeDomainData(data);
        for (let i = 0; i < data.length; i += 1) {
          peak = Math.max(peak, Math.abs(data[i] - 128));
        }
      }, 20);
      window.setTimeout(function () {
        window.clearInterval(timer);
        try {
          master.disconnect(analyser);
          analyser.disconnect(sink);
          sink.disconnect();
        } catch (error) {}
        resolve(peak / 128);
      }, duration || 320);
    });
  }

  window.GameAudio = {
    ensure: ensureContext,
    unlock: ensureContext,
    jump: jump,
    land: land,
    point: point,
    leaf: leaf,
    bubble: bubble,
    shell: shell,
    heart: heart,
    hit: hit,
    roar: roar,
    bossHorn: bossHorn,
    click: click,
    attack: attack,
    bossHit: bossHit,
    fire: fire,
    fireHit: fireHit,
    bombThrow: bombThrow,
    explosion: explosion,
    fanfare: fanfare,
    victory: victory,
    gameOver: gameOver,
    startMusic: startMusic,
    startScene: startScene,
    startTitle: startTitle,
    stopMusic: stopMusic,
    setBoss: setBoss,
    toggleMute: toggleMute,
    isMuted: isMuted,
    setVolume: setVolume,
    getVolume: getVolume,
    isUnlocked: isUnlocked,
    isMusicPlaying: isMusicPlaying,
    musicInfo: musicInfo,
    meter: meter
  };
})();
