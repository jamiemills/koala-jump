(function () {
  'use strict';

  const STORAGE_KEY = 'koala-jump-muted';

  const SONGS = [
    {
      tempo: 94,
      base: 62,
      scale: [0, 2, 4, 7, 9, 12, 14, 16],
      melody: [0, null, 2, 4, null, 5, null, 4, 7, null, 5, 4, null, 2, null, null]
    },
    {
      tempo: 104,
      base: 65,
      scale: [0, 2, 4, 7, 9, 12, 14, 16],
      melody: [4, null, 2, 0, null, 2, 4, null, 5, null, 7, 5, 4, null, 2, null]
    },
    {
      tempo: 112,
      base: 67,
      scale: [0, 2, 4, 7, 9, 12, 14, 16],
      melody: [0, 2, null, 4, null, 5, 4, 2, 7, null, 5, null, 4, 2, null, null]
    }
  ];

  let audioContext = null;
  let master = null;
  let sfxBus = null;
  let musicBus = null;
  let noiseBuffer = null;
  let muted = false;

  try {
    muted = window.localStorage.getItem(STORAGE_KEY) === '1';
  } catch (error) {
    muted = false;
  }

  let musicTimer = null;
  let musicPlaying = false;
  let nextStepTime = 0;
  let stepIndex = 0;
  let currentSong = 0;
  let bossMode = false;

  function midiToFrequency(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function ensureContext() {
    if (!audioContext) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) {
        return null;
      }

      audioContext = new AudioCtor();
      master = audioContext.createGain();
      master.gain.value = muted ? 0 : 0.9;
      master.connect(audioContext.destination);

      sfxBus = audioContext.createGain();
      sfxBus.gain.value = 0.62;
      sfxBus.connect(master);

      musicBus = audioContext.createGain();
      musicBus.gain.value = 0.56;
      musicBus.connect(master);

      const sampleCount = Math.floor(audioContext.sampleRate * 0.9);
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
    envelope.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), when + 0.007);
    envelope.gain.exponentialRampToValueAtTime(0.0001, when + duration);

    oscillator.connect(envelope);
    envelope.connect(bus);
    oscillator.start(when);
    oscillator.stop(when + duration + 0.06);
  }

  function scheduleNoise(bus, when, duration, volume, filterType, frequency, q) {
    if (!audioContext || !musicBus || !noiseBuffer) {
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
    envelope.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), when + 0.006);
    envelope.gain.exponentialRampToValueAtTime(0.0001, when + duration);

    source.connect(filter);
    filter.connect(envelope);
    envelope.connect(bus || sfxBus);
    source.start(when);
    source.stop(when + duration + 0.03);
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
    sfxTone(330, 790, 0.16, 'triangle', 0.085);
    sfxTone(660, 1120, 0.11, 'sine', 0.032, 0.015);
  }

  function land() {
    sfxTone(150, 62, 0.13, 'sine', 0.09);
    sfxNoise(0.08, 0.032, 'lowpass', 520, 0.7);
  }

  function point() {
    sfxTone(1046, 1046, 0.08, 'triangle', 0.032);
    sfxTone(1568, 1568, 0.11, 'sine', 0.026, 0.055);
  }

  function hit() {
    sfxTone(210, 65, 0.3, 'sawtooth', 0.075);
    sfxNoise(0.24, 0.105, 'bandpass', 680, 0.9);
  }

  function roar() {
    const context = ensureContext();
    if (!context) {
      return;
    }

    const now = context.currentTime;
    scheduleTone(sfxBus, 72, now, 0.85, 'sawtooth', 0.115, 40);
    scheduleTone(sfxBus, 112, now + 0.04, 0.7, 'square', 0.038, 58);
    scheduleNoise(sfxBus, now, 0.7, 0.068, 'lowpass', 360, 0.8);
  }

  function click() {
    sfxTone(720, 920, 0.06, 'sine', 0.03);
  }

  function fanfare() {
    const context = ensureContext();
    if (!context) {
      return;
    }

    const now = context.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach(function (frequency, index) {
      scheduleTone(sfxBus, frequency, now + index * 0.13, 0.32, 'triangle', 0.06);
    });
    scheduleTone(sfxBus, 261.63, now, 0.5, 'sine', 0.04);
    scheduleTone(sfxBus, 392, now + 0.26, 0.4, 'sine', 0.035);
  }

  function victory() {
    const context = ensureContext();
    if (!context) {
      return;
    }

    const now = context.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568, 2093];
    notes.forEach(function (frequency, index) {
      scheduleTone(sfxBus, frequency, now + index * 0.14, 0.42, 'triangle', 0.055);
    });
    scheduleTone(sfxBus, 261.63, now, 0.8, 'sine', 0.045);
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
      scheduleTone(sfxBus, frequency, now + index * 0.18, 0.3, 'triangle', 0.05);
    });
  }

  function playMusicStep(step, when, stepDuration, song) {
    const degree = song.melody[step];
    if (degree !== null && degree !== undefined) {
      const midi = song.base + song.scale[degree % song.scale.length];
      scheduleTone(musicBus, midiToFrequency(midi), when, stepDuration * 1.55, 'triangle', 0.05);
      if (step % 8 === 0) {
        scheduleTone(musicBus, midiToFrequency(midi + 12), when + 0.02, stepDuration * 1.3, 'sine', 0.022);
      }
    }

    if (step === 0 || step === 4 || step === 8 || step === 12) {
      const bassMidi = song.base - 12;
      scheduleTone(musicBus, midiToFrequency(bassMidi), when, stepDuration * 3.2, 'sine', 0.055);
    }

    if (step % 2 === 1) {
      scheduleNoise(musicBus, when, 0.045, 0.012, 'highpass', 5200, 0.7);
    }

    if (bossMode && step % 2 === 0) {
      scheduleTone(musicBus, 92, when, 0.14, 'sine', 0.05, 52);
    }
  }

  function scheduleMusic() {
    if (!musicPlaying || !audioContext) {
      return;
    }

    const song = SONGS[currentSong];
    const stepDuration = 60 / (song.tempo + (bossMode ? 13 : 0)) / 2;

    while (nextStepTime < audioContext.currentTime + 0.2) {
      playMusicStep(stepIndex, nextStepTime, stepDuration, song);
      stepIndex = (stepIndex + 1) % 16;
      nextStepTime += stepDuration;
    }
  }

  function startMusic(songIndex) {
    const context = ensureContext();
    if (!context) {
      return;
    }

    stopMusic();
    currentSong = Math.max(0, Math.min(SONGS.length - 1, songIndex || 0));
    bossMode = false;
    musicPlaying = true;
    stepIndex = 0;
    nextStepTime = context.currentTime + 0.08;
    scheduleMusic();
    musicTimer = window.setInterval(scheduleMusic, 55);
  }

  function stopMusic() {
    musicPlaying = false;
    if (musicTimer !== null) {
      window.clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  function setBoss(active) {
    bossMode = Boolean(active);
  }

  function toggleMute() {
    muted = !muted;
    try {
      window.localStorage.setItem(STORAGE_KEY, muted ? '1' : '0');
    } catch (error) {}

    if (audioContext && master) {
      const now = audioContext.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setTargetAtTime(muted ? 0.0001 : 0.9, now, 0.04);
    }

    return muted;
  }

  function isMuted() {
    return muted;
  }

  window.GameAudio = {
    ensure: ensureContext,
    jump: jump,
    land: land,
    point: point,
    hit: hit,
    roar: roar,
    click: click,
    fanfare: fanfare,
    victory: victory,
    gameOver: gameOver,
    startMusic: startMusic,
    stopMusic: stopMusic,
    setBoss: setBoss,
    toggleMute: toggleMute,
    isMuted: isMuted
  };
})();
