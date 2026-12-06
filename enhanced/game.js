(function () {
  'use strict';

  const canvas = document.getElementById('scene');
  const ctx = canvas.getContext('2d');
  const shell = document.getElementById('shell');
  const overlayEl = document.getElementById('overlay');
  const hudEl = document.getElementById('hud');
  const levelDotEl = document.getElementById('hud-level-dot');
  const levelNameEl = document.getElementById('hud-level-name');
  const heartsEl = document.getElementById('hearts');
  const scoreEl = document.getElementById('hud-score');
  const bestEl = document.getElementById('hud-best');
  const hudLeavesEl = document.getElementById('hud-leaves');
  const hudStreakEl = document.getElementById('hud-streak');
  const trailEl = document.querySelector('.trail');
  const trailLabelEl = document.getElementById('trail-label');
  const trailPercentEl = document.getElementById('trail-percent');
  const trailFillEl = document.getElementById('trail-fill');
  const trailKoalaEl = document.getElementById('trail-koala');
  const bannerEl = document.getElementById('banner');
  const bannerKickerEl = document.getElementById('banner-kicker');
  const bannerTitleEl = document.getElementById('banner-title');
  const flashEl = document.getElementById('flash');
  const metaThemeEl = document.getElementById('meta-theme');
  const soundButton = document.getElementById('btn-sound');
  const pauseButton = document.getElementById('btn-pause');
  const attackButton = document.getElementById('btn-attack');
  const liveRegion = document.getElementById('live-region');

  const Sound = window.GameAudio;
  const Art = window.KoalaArt;
  const Data = window.KoalaData;
  const Facts = window.KoalaFacts || { animals: {}, scenes: {}, bosses: {} };
  const ANIMALS = Data.ANIMALS;
  const SCENES = Data.SCENES;
  const BOSSES = Data.BOSSES;
  const ANIMAL_BY_ID = {};
  ANIMALS.forEach(function (animal) {
    ANIMAL_BY_ID[animal.id] = animal;
  });

  const DESIGN_HEIGHT = 720;
  const PORTRAIT_WIDTH = 400;
  const TAU = Math.PI * 2;
  const KOALA_WIDTH = 64;
  const KOALA_HEIGHT = 84;
  const KOALA_SCALE = 0.92;
  const JUMP_VELOCITY = 1040;
  const PORTRAIT_JUMP_VELOCITY = 900;
  const GRAVITY_HELD = 1850;
  const GRAVITY_RELEASED = 2300;
  const FALL_GRAVITY = 1700;
  const COYOTE_TIME = 0.1;
  const JUMP_BUFFER = 0.13;
  const BEST_PREFIX = 'koala-jump-v2-best-';
  const NAME_KEY = 'koala-jump-v2-name';
  const PENDING_KEY = 'koala-jump-v2-pending';
  const ANIMAL_KEY = 'koala-jump-v2-animal';
  const TITLE_THEME_COLOR = '#1b1329';
  const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LAYOUT_KEY = 'koala-jump-v2-layout';
  const SETTINGS_KEY = 'koala-jump-v2-settings';
  const WALLET_KEY = 'koala-jump-v2-wallet';
  const OWNED_KEY = 'koala-jump-v2-owned';
  const EQUIPPED_KEY = 'koala-jump-v2-equipped';
  const STARS_KEY = 'koala-jump-v2-stars';
  const FACTBOOK_KEY = 'koala-jump-v2-factbook';
  const TUTORIAL_KEY = 'koala-jump-v2-tutorial';
  const DAILY_PREFIX = 'koala-jump-v2-daily-';
  const DEFAULT_SETTINGS = { volume: 85, quality: 'auto', attack: false };
  const DEVICE_CLASS = detectDeviceClass();
  let layoutPreference = readStorage(LAYOUT_KEY, 'auto');
  if (layoutPreference !== 'auto' && layoutPreference !== 'portrait' && layoutPreference !== 'landscape') {
    layoutPreference = 'auto';
  }
  const RUN_SPEED_SCALE = 0.8;

  const HAZARD_SIZE = {
    kangaroo: { w: 48, h: 68 },
    emu: { w: 38, h: 60 },
    snake: { w: 54, h: 30 },
    goanna: { w: 58, h: 34 },
    magpie: { w: 44, h: 56 },
    crab: { w: 46, h: 32 },
    puffer: { w: 42, h: 42 },
    jelly: { w: 38, h: 46 },
    stingray: { w: 60, h: 26 }
  };

  const COSMETICS = [
    { id: 'cork-hat', name: 'Cork Hat', cost: 40, description: 'A true-blue outback classic.' },
    { id: 'flower-crown', name: 'Flower Crown', cost: 80, description: 'Wildflowers from the trail.' },
    { id: 'golden-crown', name: 'Golden Crown', cost: 150, description: 'For endless trail legends.' },
    { id: 'party-hat', name: 'Party Hat', cost: 60, description: 'Every run deserves a party.' }
  ];

  const COSMETIC_ANCHOR = {
    koala: { x: 20, y: -104 },
    kangaroo: { x: -24, y: -86 },
    platypus: { x: 20, y: -96 },
    echidna: { x: 20, y: -96 },
    'tasmanian-devil': { x: -42, y: -84 },
    wombat: { x: -43, y: -84 },
    kookaburra: { x: 9, y: -86 },
    emu: { x: 11, y: -124 },
    quokka: { x: 20, y: -96 },
    bilby: { x: 20, y: -100 },
    dolphin: { x: 28, y: -74 }
  };

  function loadJSON(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function loadSettings() {
    const stored = loadJSON(SETTINGS_KEY, {});
    const volume = Number(stored.volume);
    return {
      volume: Number.isFinite(volume) ? Math.max(0, Math.min(100, volume)) : DEFAULT_SETTINGS.volume,
      quality: stored.quality === 'low' || stored.quality === 'medium' || stored.quality === 'high' ? stored.quality : 'auto',
      attack: stored.attack === true
    };
  }

  function qualityCap(value) {
    const device = Math.min(window.devicePixelRatio || 1, 2);
    if (value === 'low') {
      return 1;
    }
    if (value === 'medium') {
      return Math.min(device, 1.5);
    }
    return device;
  }

  const initialSettings = loadSettings();
  const initialWallet = Math.max(0, Number(loadJSON(WALLET_KEY, 0)) || 0);
  const initialOwned = loadJSON(OWNED_KEY, []);
  const initialEquipped = readStorage(EQUIPPED_KEY, '');
  const initialStars = loadJSON(STARS_KEY, {});
  const initialFactbook = loadJSON(FACTBOOK_KEY, []);
  const tutorialSeen = readStorage(TUTORIAL_KEY, '') === '1';

  let unit = 1;
  let dpr = 1;
  let renderDprCap = qualityCap(initialSettings.quality);
  const qualityMonitor = { frames: 0, slow: 0, cooldown: 0 };
  let viewWidth = 1280;
  let viewHeight = 720;
  let groundY = 565;
  let isPortrait = false;
  let shellIsPortrait = false;
  let randomSource = Math.random;
  let lastFrame = performance.now();
  let bannerTimeout = null;
  let lastHudPercent = -1;
  let lastHudScore = -1;
  let lastHudBest = -1;
  let lastHudPhase = '';
  let lastHudTrailLabel = '';

  const storedAnimal = readStorage(ANIMAL_KEY, 'koala');
  const initialAnimal = ANIMAL_BY_ID[storedAnimal] ? storedAnimal : 'koala';
  const initialBest = loadBest(initialAnimal);

  const state = {
    mode: 'boot',
    animal: initialAnimal,
    level: 1,
    levelIndex: 0,
    levelCache: levelFor(initialAnimal, 1),
    levelsCompleted: 0,
    cycle: 0,
    score: 0,
    best: initialBest.score,
    bestLevels: initialBest.levels,
    legacyBest: Boolean(initialBest.legacy),
    hearts: 3,
    levelStartScore: 0,
    levelKangaroos: 0,
    levelHits: 0,
    runKangaroos: 0,
    runHits: 0,
    leaves: 0,
    runLeaves: 0,
    levelLeaves: 0,
    levelLeafTotal: 0,
    leafStreak: 0,
    leafPeak: 0,
    leafTimer: 0,
    leafItems: [],
    leafSpawned: 0,
    goldenCounter: 0,
    shieldUsed: false,
    hoverTime: 0,
    hoverCooldown: 0,
    distance: 0,
    speed: 0,
    scroll: 0,
    titleScroll: 0,
    titleGround: null,
    titleHeroScale: 1.34,
    titleHazardScale: 0.98,
    titleScene: sceneForLevel(initialAnimal, 1),
    time: 0,
    phase: 'trail',
    obstacleTimer: 0,
    warningTimer: 0,
    retryTimer: 0,
    bossRound: 1,
    bossFought: null,
    bossMet: [],
    obstacles: [],
    boss: null,
    projectiles: [],
    fireballs: [],
    bombs: [],
    explosions: [],
    attackCooldown: 0,
    particles: [],
    popups: [],
    invincible: 0,
    shake: 0,
    pendingEnd: null,
    endTimer: 0,
    confettiTimer: 0,
    gameOverReason: 'hazard',
    hasEverJumped: false,
    lastPointSound: 0,
    shownFacts: [],
    runStartTime: 0,
    submitted: false,
    savedRank: null,
    playerName: '',
    startBest: 0,
    startBestLevels: 0,
    settings: initialSettings,
    wallet: initialWallet,
    owned: Array.isArray(initialOwned) ? initialOwned.slice() : [],
    equipped: initialEquipped || '',
    stars: initialStars && typeof initialStars === 'object' ? initialStars : {},
    factbook: Array.isArray(initialFactbook) ? initialFactbook.slice() : [],
    lastStars: 0,
    dailyRun: false,
    dailyDate: null,
    tutorialSeen: tutorialSeen,
    bossPhasesRemaining: 1,
    shareCardUrl: ''
  };

  const koala = {
    x: 180,
    y: groundY,
    vy: 0,
    w: KOALA_WIDTH,
    h: KOALA_HEIGHT,
    scale: KOALA_SCALE,
    onGround: true,
    coyote: 0,
    jumpBuffer: 0,
    jumpHeld: false,
    run: 0,
    blink: 0,
    blinkTimer: 2.5,
    squash: 1,
    hurt: 0,
    dustTimer: 0
  };

  function detectDeviceClass() {
    const ua = navigator.userAgent || '';
    const touchPoints = navigator.maxTouchPoints || 0;
    if (/iPad/i.test(ua)) {
      return 'ipad';
    }
    if (/iPhone|iPod/i.test(ua)) {
      return 'iphone';
    }
    if (/Android/i.test(ua)) {
      return /Mobile/i.test(ua) ? 'iphone' : 'ipad';
    }
    if (/Macintosh/i.test(ua) && touchPoints > 1) {
      return 'ipad';
    }
    if (/Windows|Macintosh|Linux|CrOS/i.test(ua)) {
      return 'desktop';
    }
    if (touchPoints > 0) {
      return Math.min(window.screen.width, window.screen.height) >= 700 ? 'ipad' : 'iphone';
    }
    return 'desktop';
  }

  function viewportOrientation() {
    return window.matchMedia('(orientation: portrait)').matches ? 'portrait' : 'landscape';
  }

  function resolvedLayout() {
    if (layoutPreference === 'portrait' || layoutPreference === 'landscape') {
      return layoutPreference;
    }
    if (DEVICE_CLASS === 'desktop') {
      return 'landscape';
    }
    return viewportOrientation();
  }

  function deviceDisplayName() {
    if (DEVICE_CLASS === 'ipad') {
      return 'iPad';
    }
    if (DEVICE_CLASS === 'iphone') {
      return 'iPhone';
    }
    return 'Computer';
  }

  function layoutSummary() {
    const resolved = resolvedLayout();
    const actual = viewportOrientation();
    if (layoutPreference === 'auto') {
      return deviceDisplayName() + ' · auto · ' + resolved;
    }
    if (DEVICE_CLASS === 'iphone' && resolved !== actual) {
      return deviceDisplayName() + ' · ' + resolved + ' · rotate';
    }
    return deviceDisplayName() + ' · ' + resolved;
  }

  function applyDeviceClasses() {
    const layout = resolvedLayout();
    document.body.classList.toggle('device-iphone', DEVICE_CLASS === 'iphone');
    document.body.classList.toggle('device-ipad', DEVICE_CLASS === 'ipad');
    document.body.classList.toggle('device-desktop', DEVICE_CLASS === 'desktop');
    document.body.classList.toggle('layout-portrait', layout === 'portrait');
    document.body.classList.toggle('layout-landscape', layout === 'landscape');
    const options = document.querySelectorAll('.layout-option');
    for (let i = 0; i < options.length; i += 1) {
      const active = options[i].dataset.layout === layoutPreference;
      options[i].classList.toggle('is-selected', active);
      options[i].setAttribute('aria-pressed', String(active));
    }
    const note = document.querySelector('.layout-summary');
    if (note) {
      note.textContent = layoutSummary();
    }
  }

  function setLayoutPreference(value) {
    if (value !== 'auto' && value !== 'portrait' && value !== 'landscape') {
      return;
    }
    layoutPreference = value;
    writeStorage(LAYOUT_KEY, value);
    resizeCanvas();
    applyDeviceClasses();
    if (state.mode === 'title') {
      layoutTitleScene();
    }
    announce('Screen layout: ' + (value === 'auto' ? 'automatic' : value) + '.');
  }

  function layoutSwitchHtml() {
    return [['auto', 'Auto'], ['portrait', 'Portrait'], ['landscape', 'Landscape']].map(function (option) {
      const selected = layoutPreference === option[0];
      return '<button class="layout-option' + (selected ? ' is-selected' : '') + '" type="button" data-action="layout" data-layout="' + option[0] + '" aria-pressed="' + selected + '">' + option[1] + '</button>';
    }).join('');
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function mod(value, span) {
    return ((value % span) + span) % span;
  }

  function randomRange(min, max) {
    return min + Math.random() * (max - min);
  }

  function runRange(min, max) {
    return min + randomSource() * (max - min);
  }

  function readStorage(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw === null ? fallback : raw;
    } catch (error) {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (error) {}
  }

  function animalById(id) {
    return ANIMAL_BY_ID[id] || ANIMALS[0];
  }

  function currentAnimal() {
    return animalById(state.animal);
  }

  function collectibleType() {
    const animal = state.animal ? ANIMAL_BY_ID[state.animal] : null;
    return (animal && animal.collectible) || (state.levelCache && state.levelCache.collectible) || 'leaf';
  }

  function collectibleName(type, count) {
    const kind = type || collectibleType();
    const names = {
      bubble: ['bubble', 'bubbles'],
      shell: ['shell', 'shells'],
      grass: ['grass tuft', 'grass tufts'],
      ant: ['ant', 'ants'],
      berry: ['berry', 'berries'],
      feather: ['feather', 'feathers'],
      seed: ['seed', 'seeds'],
      flower: ['flower', 'flowers'],
      leaf: ['leaf', 'leaves']
    };
    const pair = names[kind] || names.leaf;
    return count === 1 ? pair[0] : pair[1];
  }

  function collectibleTitle() {
    const kind = collectibleType();
    const titles = {
      bubble: 'Bubbles',
      shell: 'Shells',
      grass: 'Grass Tufts',
      ant: 'Ants',
      berry: 'Berries',
      feather: 'Feathers',
      seed: 'Seeds',
      flower: 'Flowers',
      leaf: 'Leaves'
    };
    return titles[kind] || 'Leaves';
  }

  function hazardName(type) {
    const names = {
      kangaroo: 'kangaroo',
      emu: 'emu',
      snake: 'snake',
      goanna: 'goanna',
      magpie: 'magpie',
      crab: 'crab',
      puffer: 'pufferfish',
      jelly: 'jellyfish',
      stingray: 'stingray'
    };
    return names[type] || 'trail hazard';
  }

  function sceneForLevel(animalId, levelNumber) {
    const animal = animalById(animalId);
    const index = (Math.max(1, levelNumber) - 1) % animal.sceneIds.length;
    return SCENES[animal.sceneIds[index]];
  }

  function hashText(value) {
    let hash = 0;
    const text = String(value || '');
    for (let i = 0; i < text.length; i += 1) {
      hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
    }
    return hash;
  }

  function hazardPoolFor(scene, animalId) {
    const set = {};
    function add(list) {
      list.forEach(function (hazard) {
        set[hazard] = true;
      });
    }
    const habitats = scene.habitats || [];
    if (habitats.indexOf('reef') !== -1) {
      add(['puffer', 'jelly', 'stingray', 'crab']);
    } else if (habitats.indexOf('ocean') !== -1) {
      add(['puffer', 'jelly', 'stingray']);
    }
    if (habitats.indexOf('billabong') !== -1 || habitats.indexOf('river') !== -1 || habitats.indexOf('wetland') !== -1) {
      add(['snake', 'goanna', 'crab', 'magpie']);
    }
    if (habitats.indexOf('coast') !== -1 || habitats.indexOf('beach') !== -1) {
      add(['crab', 'magpie', 'snake']);
    }
    if (habitats.indexOf('desert') !== -1) {
      add(['kangaroo', 'emu', 'snake', 'goanna', 'magpie']);
    }
    if (habitats.indexOf('scrub') !== -1) {
      add(['emu', 'kangaroo', 'snake', 'goanna']);
    }
    if (habitats.indexOf('grassland') !== -1) {
      add(['kangaroo', 'emu', 'snake', 'magpie']);
    }
    if (habitats.indexOf('bush') !== -1 || habitats.indexOf('forest') !== -1) {
      add(['kangaroo', 'snake', 'magpie', 'goanna', 'emu']);
    }
    if (habitats.indexOf('rainforest') !== -1) {
      add(['snake', 'goanna', 'magpie']);
    }
    if (habitats.indexOf('alpine') !== -1) {
      add(['snake', 'magpie', 'goanna']);
    }
    if (habitats.indexOf('rock') !== -1) {
      add(['goanna', 'snake', 'magpie']);
    }
    set[scene.hazard] = true;
    let pool = Object.keys(set);
    if (scene.underwater) {
      pool = pool.filter(function (hazard) {
        return hazard === 'puffer' || hazard === 'jelly' || hazard === 'stingray' || hazard === 'crab';
      });
    }
    if (animalId === 'kangaroo') {
      pool = pool.filter(function (hazard) {
        return hazard !== 'kangaroo';
      });
    }
    if (animalId === 'emu') {
      pool = pool.filter(function (hazard) {
        return hazard !== 'emu';
      });
    }
    if (!pool.length) {
      pool = [scene.hazard];
    }
    return pool;
  }

  function hazardForLevel(scene, levelNumber, animalId) {
    if (scene.theme && levelNumber <= 3) {
      return scene.hazard;
    }
    const pool = hazardPoolFor(scene, animalId);
    return pool[(levelNumber + hashText(scene.id)) % pool.length];
  }

  function levelFor(animalId, levelNumber) {
    const scene = sceneForLevel(animalId, levelNumber);
    const cycle = Math.floor((Math.max(1, levelNumber) - 1) / 5);
    const tuning = scene.tuning;
    const speedScale = Math.min(1.6, 1 + cycle * 0.04);
    const goalScale = 1 + Math.min(4, cycle) * 0.05;
    return Object.assign({}, scene, {
      levelNumber: levelNumber,
      cycle: cycle,
      shortName: scene.name,
      theme: scene.theme || null,
      themeColor: scene.themeColor || scene.palette.skyTop,
      accent: scene.accent || scene.palette.detail,
      dust: scene.dust || scene.palette.detail,
      baseSpeed: tuning.baseSpeed * speedScale,
      maxSpeed: tuning.maxSpeed * speedScale,
      goal: tuning.goal * goalScale,
      portraitBaseSpeed: tuning.portraitBaseSpeed * speedScale,
      portraitMaxSpeed: tuning.portraitMaxSpeed * speedScale,
      portraitGoal: tuning.portraitGoal * goalScale,
      bossScale: tuning.bossScale * (1 + cycle * 0.06),
      hazard: hazardForLevel(scene, levelNumber, animalId),
      group2At: tuning.group2At,
      group3At: tuning.group3At,
      spawnStart: tuning.spawnStart,
      spawnEnd: tuning.spawnEnd,
      kangarooScale: tuning.hazardScale,
      hazardScale: tuning.hazardScale,
      winLine: 'Level cleared!',
      clearedLine: 'The next trail is calling.'
    });
  }

  function bossForLevel(level) {
    if (level.boss) {
      return BOSSES[level.boss];
    }
    const compatible = Object.keys(BOSSES).map(function (id) {
      return BOSSES[id];
    }).filter(function (boss) {
      return boss.habitats.some(function (habitat) {
        return level.habitats.indexOf(habitat) !== -1;
      });
    });
    let filtered = compatible;
    if (level.underwater) {
      filtered = filtered.filter(function (boss) {
        return boss.aquatic;
      });
    }
    filtered = filtered.filter(function (boss) {
      const species = boss.id === 'bottlenose-dolphin' ? 'dolphin' : boss.id;
      return species !== level.animal;
    });
    if (!filtered.length) {
      filtered = compatible;
    }
    if (!filtered.length) {
      return BOSSES.wombat;
    }
    let animalIndex = ANIMALS.findIndex(function (animal) {
      return animal.id === level.animal;
    });
    if (animalIndex < 0) {
      animalIndex = 0;
    }
    return filtered[(level.levelNumber + animalIndex) % filtered.length];
  }

  function bestKey(animalId) {
    return BEST_PREFIX + animalId;
  }

  function loadBest(animalId) {
    try {
      const raw = readStorage(bestKey(animalId), '');
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          score: Math.max(0, Number(parsed.score) || 0),
          levels: Math.max(0, Number(parsed.levels) || 0)
        };
      }
      const legacy = Number(window.localStorage.getItem('koala-jump-best'));
      if (Number.isFinite(legacy) && legacy > 0 && animalId === 'koala') {
        return { score: Math.max(0, legacy), levels: 0, legacy: true };
      }
    } catch (error) {}
    return { score: 0, levels: 0 };
  }

  function saveBest() {
    writeStorage(bestKey(state.animal), JSON.stringify({
      score: state.best,
      levels: state.bestLevels
    }));
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character];
    });
  }

  function factFor(kind, id) {
    const buckets = {
      animal: Facts.animals,
      animals: Facts.animals,
      scene: Facts.scenes,
      scenes: Facts.scenes,
      boss: Facts.bosses,
      bosses: Facts.bosses
    };
    const bucket = buckets[kind] || {};
    return bucket[id] || null;
  }

  function takeFact(kind, id) {
    const data = factFor(kind, id);
    if (!data || !data.facts || !data.facts.length) {
      return null;
    }
    for (let i = 0; i < data.facts.length; i += 1) {
      const key = kind + ':' + id + ':' + i;
      if (state.shownFacts.indexOf(key) === -1) {
        state.shownFacts.push(key);
        addFactbookKey(key);
        return { kind: kind, id: id, name: data.name, fact: data.facts[i] };
      }
    }
    return { kind: kind, id: id, name: data.name, fact: data.facts[0] };
  }

  function factCardHtml(fact) {
    if (!fact) {
      return '';
    }
    return ''
      + '<div class="fact-card">'
      + '  <span class="fact-kicker">Field note</span>'
      + '  <strong>' + escapeHtml(fact.name) + '</strong>'
      + '  <p>' + escapeHtml(fact.fact) + '</p>'
      + '</div>';
  }

  function saveWallet() {
    writeStorage(WALLET_KEY, String(state.wallet));
  }

  function addWallet(amount) {
    if (amount <= 0) {
      return;
    }
    state.wallet += amount;
    saveWallet();
  }

  function saveStars() {
    writeStorage(STARS_KEY, JSON.stringify(state.stars));
  }

  function saveFactbook() {
    writeStorage(FACTBOOK_KEY, JSON.stringify(state.factbook));
  }

  function addFactbookKey(key) {
    if (state.factbook.indexOf(key) === -1) {
      state.factbook.push(key);
      saveFactbook();
    }
  }

  function starSvg(filled) {
    return '<svg class="star' + (filled ? ' is-filled' : '') + '" viewBox="0 0 24 24" aria-hidden="true">'
      + '<path d="M12 2.7l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.5 6.2 20.6l1.1-6.5-4.7-4.6 6.5-.9L12 2.7z" fill="' + (filled ? '#ffc94a' : 'rgba(44,37,64,0.16)') + '" stroke="#2c2540" stroke-width="1.2"/></svg>';
  }

  function starRowHtml(stars, total) {
    let html = '';
    for (let i = 0; i < (total || 3); i += 1) {
      html += starSvg(i < stars);
    }
    return '<div class="star-row">' + html + '</div>';
  }

  function sceneStarsFor(animalId, sceneId) {
    const animalStars = state.stars[animalId];
    return animalStars && animalStars[sceneId] ? animalStars[sceneId] : null;
  }

  function recordSceneStars(scene, hearts, hits, leaves, leafTotal) {
    const stars = hearts === 3 && leafTotal > 0 && leaves >= leafTotal ? 3 : hits === 0 ? 2 : 1;
    if (!state.stars[state.animal]) {
      state.stars[state.animal] = {};
    }
    const current = state.stars[state.animal][scene.id];
    if (!current || stars > current.stars) {
      state.stars[state.animal][scene.id] = {
        stars: stars,
        level: state.level,
        cycle: state.levelCache.cycle
      };
      saveStars();
    }
    state.lastStars = stars;
    return stars;
  }

  function cosmeticOwned(id) {
    return state.owned.indexOf(id) !== -1;
  }

  function cosmeticDefinition(id) {
    for (let i = 0; i < COSMETICS.length; i += 1) {
      if (COSMETICS[i].id === id) {
        return COSMETICS[i];
      }
    }
    return null;
  }

  function saveSettings() {
    writeStorage(SETTINGS_KEY, JSON.stringify(state.settings));
  }

  function applyVolumeSetting() {
    if (Sound.setVolume) {
      Sound.setVolume(state.settings.volume);
    }
  }

  function applyQualitySetting() {
    renderDprCap = qualityCap(state.settings.quality);
    resizeCanvas();
  }

  function drawCosmetic(ctx, x, y, scale) {
    if (!state.equipped) {
      return;
    }
    const anchor = COSMETIC_ANCHOR[state.animal];
    if (!anchor) {
      return;
    }
    ctx.save();
    ctx.translate(x + anchor.x * scale, y + anchor.y * scale);
    ctx.scale(scale, scale);
    if (state.equipped === 'cork-hat') {
      ctx.fillStyle = '#c99a5b';
      ctx.strokeStyle = '#59422a';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, 17, 4.2, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, -3, 10, 5.6, 0, Math.PI, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#7a5a35';
      ctx.fillRect(-9, -2, 18, 2);
    } else if (state.equipped === 'flower-crown') {
      const colors = ['#ff7d6e', '#ffd166', '#f6a6c1', '#9fd8a5', '#f2a65a'];
      for (let i = 0; i < 5; i += 1) {
        const angle = -1.7 + i * 0.85;
        const px = Math.cos(angle) * 12;
        const py = Math.sin(angle) * 4 - 3;
        ctx.fillStyle = colors[i % colors.length];
        ctx.strokeStyle = '#4d3b2c';
        ctx.lineWidth = 0.9;
        for (let petal = 0; petal < 5; petal += 1) {
          const a = petal * (TAU / 5);
          ctx.beginPath();
          ctx.arc(px + Math.cos(a) * 2.4, py + Math.sin(a) * 2.4, 2.2, 0, TAU);
          ctx.fill();
          ctx.stroke();
        }
        ctx.fillStyle = '#ffe28a';
        ctx.beginPath();
        ctx.arc(px, py, 1.6, 0, TAU);
        ctx.fill();
      }
    } else if (state.equipped === 'golden-crown') {
      ctx.fillStyle = '#ffd352';
      ctx.strokeStyle = '#7f5d15';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-13, 1);
      ctx.lineTo(-13, -8);
      ctx.lineTo(-7, -3);
      ctx.lineTo(0, -11);
      ctx.lineTo(7, -3);
      ctx.lineTo(13, -8);
      ctx.lineTo(13, 1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ff7d6e';
      ctx.beginPath();
      ctx.arc(0, -4, 2, 0, TAU);
      ctx.fill();
    } else if (state.equipped === 'party-hat') {
      ctx.fillStyle = '#5ab7d8';
      ctx.strokeStyle = '#2d4f63';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, -22);
      ctx.lineTo(12, 1);
      ctx.lineTo(-12, 1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#ffe28a';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-8, -4);
      ctx.lineTo(8, -4);
      ctx.moveTo(-4, -12);
      ctx.lineTo(4, -12);
      ctx.stroke();
      ctx.fillStyle = '#ffd352';
      ctx.beginPath();
      ctx.arc(0, -23, 2.2, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  function todayKey() {
    const date = new Date();
    const year = date.getUTCFullYear();
    const month = String(date.getUTCMonth() + 1).padStart(2, '0');
    const day = String(date.getUTCDate()).padStart(2, '0');
    return year + '-' + month + '-' + day;
  }

  function dailyAnimalFor(dateKey) {
    const index = hashText('daily:' + dateKey) % ANIMALS.length;
    return ANIMALS[index];
  }

  function makeSeededRandom(seed) {
    let value = seed >>> 0;
    return function () {
      value = (value + 0x6D2B79F5) >>> 0;
      let t = value;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function animalStripHtml() {
    return ANIMALS.map(function (animal) {
      const selected = animal.id === state.animal ? ' is-selected' : '';
      return '<button class="animal-chip' + selected + '" type="button" data-action="select-animal" data-animal="' + animal.id + '" aria-pressed="' + (animal.id === state.animal) + '">'
        + '<span class="animal-chip-name">' + escapeHtml(animal.name) + '</span>'
        + '<span class="animal-chip-perk">' + escapeHtml(animal.perkLabel) + '</span>'
        + '</button>';
    }).join('');
  }

  function normalizePlayerName(value) {
    return String(value || '').normalize('NFKC').replace(/\s+/g, ' ').trim();
  }

  function validPlayerName(name) {
    const count = Array.from(name).length;
    return count >= 2 && count <= 24 && /^[\p{L}\p{N}\p{M} '#_-]+$/u.test(name);
  }

  function commitPlayerName() {
    const input = document.getElementById('player-name');
    let name = input ? normalizePlayerName(input.value) : normalizePlayerName(readStorage(NAME_KEY, ''));
    const typedName = name;
    if (!name) {
      name = normalizePlayerName(readStorage(NAME_KEY, '')) || currentAnimal().name;
    }
    if (!validPlayerName(name)) {
      if (input) {
        input.classList.add('is-invalid');
        try {
          input.focus({ preventScroll: true });
        } catch (error) {}
      }
      announce('Please enter a name between 2 and 24 characters.');
      return false;
    }
    if (input) {
      input.value = name;
      input.classList.remove('is-invalid');
    }
    if (typedName) {
      writeStorage(NAME_KEY, name);
    }
    state.playerName = name;
    return true;
  }

  function formatScore(value) {
    return String(Math.max(0, Math.floor(value))).padStart(6, '0');
  }

  function levelGoal(level) {
    return isPortrait ? level.portraitGoal : level.goal;
  }

  function levelSpeed(level, progress) {
    const base = isPortrait ? level.portraitBaseSpeed : level.baseSpeed;
    const max = isPortrait ? level.portraitMaxSpeed : level.maxSpeed;
    return lerp(base, max, Math.pow(clamp(progress, 0, 1), 1.16)) * RUN_SPEED_SCALE;
  }

  function koalaHomeX() {
    if (isPortrait) {
      return viewWidth * 0.21;
    }
    return clamp(viewWidth * 0.17, 130, 275);
  }

  function announce(message) {
    liveRegion.textContent = '';
    window.setTimeout(function () {
      liveRegion.textContent = message;
    }, 40);
  }

  let resizeQueued = false;

  function applyViewport() {
    const vv = window.visualViewport;
    const height = Math.round((vv && vv.height ? vv.height : window.innerHeight) || 0);
    if (height > 0) {
      document.documentElement.style.setProperty('--app-height', height + 'px');
    }
    if (document.body.classList.contains('is-name-editing') || document.body.classList.contains('is-input-editing')) {
      window.scrollTo(0, 0);
      window.requestAnimationFrame(ensureInputVisible);
    }
    resizeCanvas();
    if (state.mode === 'title') {
      layoutTitleScene();
    }
  }

  function scheduleResize() {
    if (resizeQueued) {
      return;
    }
    resizeQueued = true;
    window.requestAnimationFrame(function () {
      resizeQueued = false;
      applyViewport();
    });
  }

  function resizeCanvas() {
    applyDeviceClasses();
    const cssWidth = Math.max(280, shell.clientWidth || window.innerWidth);
    const cssHeight = Math.max(360, shell.clientHeight || window.innerHeight);
    const aspect = cssWidth / cssHeight;
    dpr = Math.min(window.devicePixelRatio || 1, renderDprCap);

    document.documentElement.style.setProperty('--shell-height', cssHeight + 'px');
    document.body.classList.toggle('shell-narrow', cssWidth < 700);
    document.body.classList.toggle('shell-short', cssHeight < 540);
    shellIsPortrait = cssWidth < cssHeight;
    isPortrait = resolvedLayout() === 'portrait';

    if (isPortrait) {
      unit = Math.min(cssWidth / PORTRAIT_WIDTH, cssHeight / DESIGN_HEIGHT);
      viewWidth = cssWidth / unit;
      viewHeight = cssHeight / unit;
    } else {
      unit = cssHeight / DESIGN_HEIGHT;
      viewWidth = cssWidth / unit;
      viewHeight = DESIGN_HEIGHT;
    }

    groundY = viewHeight * (isPortrait ? 0.74 : 0.785);

    canvas.width = Math.round(cssWidth * dpr);
    canvas.height = Math.round(cssHeight * dpr);
    canvas.style.width = '100%';
    canvas.style.height = '100%';

    koala.x = koalaHomeX();
    if (state.mode === 'title' || koala.onGround || koala.y > groundY) {
      koala.y = groundY;
      koala.vy = 0;
    }
    if (state.boss) {
      state.boss.targetX = koala.x + (isPortrait ? viewWidth * 0.48 : Math.min(viewWidth * 0.4, 540));
      state.boss.y = groundY;
    }

    if (state.mode === 'title') {
      koala.y = groundY;
    }
  }

  function heartMarkup() {
    return '<span class="heart"><svg viewBox="0 0 24 22" aria-hidden="true">'
      + '<path d="M12 20.6S3.1 15.4 1.2 9.9C-.2 6 2.4 2.7 6 3.3c2 .3 3.7 1.7 4.7 3.4.9-1.7 2.6-3.1 4.6-3.4 3.6-.6 6.2 2.7 4.8 6.6-1.9 5.5-10.8 10.7-10.8 10.7Z" fill="#ff6b62" stroke="#2c2540" stroke-width="1.7" stroke-linejoin="round"/>'
      + '<path d="M5.6 6.6c.9-.7 2.2-.7 3.1.1" fill="none" stroke="#ffd8cf" stroke-width="1.5" stroke-linecap="round"/>'
      + '</svg></span>';
  }

  function renderHearts() {
    let markup = '';
    for (let i = 0; i < 3; i += 1) {
      let heart = heartMarkup();
      if (i >= state.hearts) {
        heart = heart.replace('class="heart"', 'class="heart is-lost"');
      }
      markup += heart;
    }
    heartsEl.innerHTML = markup;
    heartsEl.setAttribute('aria-label', state.hearts + ' of 3 lives remaining');
  }

  function showBanner(kicker, title, tone, duration) {
    window.clearTimeout(bannerTimeout);
    bannerKickerEl.textContent = kicker;
    bannerTitleEl.textContent = title;
    bannerEl.className = 'banner is-visible' + (tone ? ' is-' + tone : '');
    announce(kicker + '. ' + title + '.');
    bannerTimeout = window.setTimeout(function () {
      bannerEl.className = 'banner';
    }, duration || 1900);
  }

  function hideBanner() {
    window.clearTimeout(bannerTimeout);
    bannerEl.className = 'banner';
  }

  function flashScreen() {
    flashEl.classList.add('is-on');
    window.setTimeout(function () {
      flashEl.classList.remove('is-on');
    }, 170);
  }

  function showOverlay(html, options) {
    const settings = options || {};
    document.body.classList.remove('is-name-editing');
    document.body.classList.remove('is-input-editing');
    overlayEl.innerHTML = html;
    overlayEl.className = 'overlay';
    if (settings.center !== false) {
      overlayEl.classList.add('overlay--center');
    }
    if (settings.dim !== false) {
      overlayEl.classList.add('overlay--dim');
    }
    if (settings.title) {
      overlayEl.classList.add('overlay--title');
    }
    overlayEl.setAttribute('aria-hidden', 'false');
    overlayEl.classList.remove('is-hidden');
    hudEl.inert = true;
    focusPrimary();
  }

  function hideOverlay() {
    overlayEl.classList.add('is-hidden');
    overlayEl.setAttribute('aria-hidden', 'true');
    hudEl.inert = false;
  }

  function ensureInputVisible() {
    const active = document.activeElement;
    if (!active || (active.id !== 'player-name' && active.id !== 'score-name')) {
      return;
    }
    try {
      active.scrollIntoView({ block: 'center', inline: 'nearest' });
    } catch (error) {}
    try {
      window.scrollTo(0, 0);
    } catch (error) {}
  }

  function focusPrimary() {
    if (coarsePointer) {
      return;
    }
    const primary = overlayEl.querySelector('[data-autofocus]');
    if (!primary) {
      return;
    }
    window.setTimeout(function () {
      try {
        primary.focus({ preventScroll: true });
      } catch (error) {}
    }, 70);
  }

  function setHudVisible(visible) {
    hudEl.classList.toggle('is-hidden', !visible);
    hudEl.setAttribute('aria-hidden', visible ? 'false' : 'true');
    hudEl.inert = !visible;
  }

  function applyLevelChrome(level) {
    document.documentElement.style.setProperty('--level-accent', level.accent);
    levelDotEl.textContent = state.level > 99 ? '99+' : String(state.level);
    levelNameEl.textContent = level.name;
    setThemeColor(level.themeColor);
    trailEl.classList.toggle('is-boss', state.phase === 'bossWarning' || state.phase === 'boss' || state.phase === 'bossRetry');
  }

  function setThemeColor(color) {
    if (metaThemeEl && color) {
      metaThemeEl.setAttribute('content', color);
    }
  }

  function updateHud(force) {
    const level = state.levelCache || levelFor(state.animal, state.level);
    const goal = levelGoal(level);
    const progress = clamp(state.distance / goal, 0, 1);
    const percent = Math.round(progress * 1000) / 10;
    const boss = bossForLevel(level);

    if (force || percent !== lastHudPercent) {
      lastHudPercent = percent;
      trailFillEl.style.width = percent + '%';
      trailKoalaEl.style.left = percent + '%';
      trailPercentEl.textContent = Math.floor(percent) + '%';
    }

    if (force || state.score !== lastHudScore) {
      lastHudScore = state.score;
      scoreEl.textContent = formatScore(state.score);
    }

    const best = Math.max(state.best, state.score);
    if (force || best !== lastHudBest) {
      lastHudBest = best;
      bestEl.textContent = 'Best ' + formatScore(best);
    }

    if (hudLeavesEl) {
      hudLeavesEl.textContent = state.leaves + ' ' + collectibleName(collectibleType(), state.leaves);
    }
    if (hudStreakEl) {
      const multiplier = state.leafMultiplier || 1;
      hudStreakEl.textContent = multiplier > 1 ? 'x' + multiplier.toFixed(1).replace('.0', '') : '';
      hudStreakEl.classList.toggle('is-on', multiplier > 1);
    }

    let label = '';
    if (state.phase === 'bossWarning') {
      label = boss.name + ' incoming!';
    } else if (state.phase === 'boss') {
      label = 'Jump the ' + boss.name.toLowerCase() + '!';
    } else if (state.phase === 'bossRetry') {
      label = 'Round ' + state.bossRound + '!';
    } else if (state.phase === 'cleared') {
      label = 'Level cleared!';
    } else if (progress >= 1) {
      label = boss.name + ' just ahead!';
    } else {
      const metres = Math.max(0, Math.ceil((1 - progress) * 300));
      label = boss.name + ' in ' + metres + ' m';
    }

    if (force || label !== lastHudTrailLabel) {
      lastHudTrailLabel = label;
      trailLabelEl.textContent = label;
    }

    if (force || state.phase !== lastHudPhase) {
      lastHudPhase = state.phase;
      trailEl.classList.toggle('is-boss', state.phase === 'bossWarning' || state.phase === 'boss' || state.phase === 'bossRetry');
    }
  }

  function resetKoala() {
    koala.x = koalaHomeX();
    koala.y = groundY;
    koala.vy = 0;
    koala.onGround = true;
    koala.coyote = 0;
    koala.jumpBuffer = 0;
    koala.jumpHeld = false;
    koala.run = Math.random() * TAU;
    koala.blink = 0;
    koala.blinkTimer = randomRange(1.5, 3.5);
    koala.squash = 1;
    koala.hurt = 0;
    koala.dustTimer = 0;
  }

  function beginRun(options) {
    const run = options || {};
    state.dailyRun = Boolean(run.daily);
    state.dailyDate = state.dailyRun ? (run.dailyDate || todayKey()) : null;
    if (run.animal && ANIMAL_BY_ID[run.animal]) {
      state.animal = run.animal;
      writeStorage(ANIMAL_KEY, run.animal);
      const dailyBest = loadBest(run.animal);
      state.best = dailyBest.score;
      state.bestLevels = dailyBest.levels;
      state.legacyBest = Boolean(dailyBest.legacy);
      state.titleScene = sceneForLevel(run.animal, 1);
    }
    randomSource = state.dailyRun ? makeSeededRandom(hashText('daily:' + state.dailyDate + ':' + state.animal)) : Math.random;
    state.score = 0;
    state.level = 1;
    state.levelIndex = 0;
    state.levelsCompleted = 0;
    state.cycle = 0;
    state.runKangaroos = 0;
    state.runHits = 0;
    state.leaves = 0;
    state.runLeaves = 0;
    state.leafStreak = 0;
    state.leafPeak = 0;
    state.leafSpawned = 0;
    state.hasEverJumped = false;
    state.shownFacts = [];
    state.bossMet = [];
    state.runStartTime = Date.now();
    state.startBest = state.best;
    state.startBestLevels = state.bestLevels;
    state.submitted = false;
    state.savedRank = null;
    state.shareCardUrl = '';
    loadLevel(1);
  }

  function loadLevel(levelNumber) {
    const level = levelFor(state.animal, levelNumber);
    state.levelCache = level;
    state.level = levelNumber;
    state.levelIndex = levelNumber - 1;
    state.cycle = level.cycle;
    state.mode = 'playing';
    state.levelStartScore = state.score;
    state.levelKangaroos = 0;
    state.levelHits = 0;
    state.levelLeaves = 0;
    state.levelLeafTotal = 0;
    state.lastStars = 0;
    state.leafItems.length = 0;
    state.hearts = 3;
    state.invincible = 0;
    state.shieldUsed = false;
    state.hoverTime = 0;
    state.hoverCooldown = 0;
    state.shake = 0;
    state.distance = 0;
    state.speed = levelSpeed(level, 0);
    state.scroll = 0;
    state.phase = 'trail';
    state.obstacleTimer = 1.9;
    state.leafTimer = 1.1;
    state.warningTimer = 0;
    state.retryTimer = 0;
    state.bossRound = 1;
    state.bossFought = null;
    state.obstacles.length = 0;
    state.boss = null;
    state.projectiles.length = 0;
    state.fireballs.length = 0;
    state.bombs.length = 0;
    state.explosions.length = 0;
    state.attackCooldown = 0;
    state.particles.length = 0;
    state.popups.length = 0;
    state.pendingEnd = null;
    state.endTimer = 0;
    state.confettiTimer = 0;
    state.gameOverReason = 'hazard';
    state.lastPointSound = 0;
    resetKoala();

    releaseWakeLock();
    Sound.stopMusic();
    Sound.setBoss(false);
    Sound.startScene(level);
    requestWakeLock();

    hideOverlay();
    setHudVisible(true);
    updateAttackUI();
    renderHearts();
    applyLevelChrome(level);
    lastHudPercent = -1;
    lastHudScore = -1;
    lastHudBest = -1;
    lastHudPhase = '';
    lastHudTrailLabel = '';
    updateHud(true);
    canvas.classList.add('is-playable');

    const levelKicker = state.dailyRun ? 'Daily challenge · Level ' + levelNumber : 'Level ' + levelNumber + (level.cycle > 0 ? ' - cycle ' + (level.cycle + 1) : '');
    showBanner(levelKicker, level.name.toUpperCase(), levelNumber === 2 || state.dailyRun ? 'gold' : '', 2000);
    announce((state.dailyRun ? 'Daily challenge. ' : '') + 'Level ' + levelNumber + ', ' + level.name + '. Tap or press space to jump.');
  }

  function retryCurrentLevel() {
    state.score = state.levelStartScore;
    loadLevel(state.level);
  }

  function nextLevel() {
    loadLevel(state.level + 1);
  }

  function layoutTitleScene() {
    if (state.mode !== 'title') {
      return;
    }

    if (!shellIsPortrait) {
      state.titleGround = null;
      state.titleHeroScale = 1.34;
      state.titleHazardScale = 0.98;
      return;
    }

    const topPanel = overlayEl.querySelector('.title-top');
    const dockPanel = overlayEl.querySelector('.title-dock');
    if (!topPanel || !dockPanel) {
      state.titleGround = viewHeight * 0.68;
      state.titleHeroScale = 1.5;
      state.titleHazardScale = 0.95;
      return;
    }

    const shellRect = shell.getBoundingClientRect();
    const topContent = topPanel.lastElementChild || topPanel;
    const dockContent = dockPanel.firstElementChild || dockPanel;
    const topRect = topContent.getBoundingClientRect();
    const dockRect = dockContent.getBoundingClientRect();
    const topBottom = (topRect.bottom - shellRect.top) / unit;
    const dockTop = (dockRect.top - shellRect.top) / unit;
    const gap = Math.max(0, dockTop - topBottom);
    const heroHeight = 116;
    const heroScale = clamp((gap - 16) / heroHeight, 0.45, 1.7);

    state.titleHeroScale = heroScale;
    state.titleHazardScale = clamp(heroScale * 0.64, 0.48, 1.06);
    state.titleGround = clamp(dockTop - 8 / unit, topBottom + 8, viewHeight - 10);
  }

  function showTitle() {
    state.mode = 'title';
    state.level = 1;
    state.levelIndex = 0;
    state.cycle = 0;
    state.levelCache = levelFor(state.animal, 1);
    state.levelsCompleted = 0;
    state.score = 0;
    state.distance = 0;
    state.speed = 0;
    state.phase = 'trail';
    state.obstacles.length = 0;
    state.leafItems.length = 0;
    state.boss = null;
    state.particles.length = 0;
    state.popups.length = 0;
    state.invincible = 0;
    state.shake = 0;
    state.titleScroll = 0;
    state.titleGround = null;
    state.titleHeroScale = 1.34;
    state.titleHazardScale = 0.98;
    state.titleScene = sceneForLevel(state.animal, 1);
    state.gameOverReason = 'hazard';
    state.leaves = 0;
    state.runLeaves = 0;
    state.leafStreak = 0;
    const bestData = loadBest(state.animal);
    state.best = bestData.score;
    state.bestLevels = bestData.levels;
    state.legacyBest = Boolean(bestData.legacy);
    resetKoala();
    koala.y = groundY;
    setThemeColor(state.titleScene.themeColor || state.titleScene.palette.skyTop || TITLE_THEME_COLOR);
    releaseWakeLock();

    if (Sound.isUnlocked()) {
      Sound.startTitle();
    } else {
      Sound.stopMusic();
    }
    Sound.setBoss(false);
    hideBanner();
    setHudVisible(false);
    updateAttackUI();
    canvas.classList.remove('is-playable');
    flashEl.classList.remove('is-on');

    const animal = currentAnimal();
    const best = formatScore(state.best);
    const savedName = readStorage(NAME_KEY, '');
    const soundLabel = Sound.isMuted() ? 'Sound off' : 'Sound on';
    const controls = coarsePointer
      ? '<div class="controls-note"><span class="key">TAP</span><span class="dot"></span><span>anywhere to jump</span></div>'
      : '<div class="controls-note"><span class="key">SPACE</span><span class="key">UP</span><span class="dot"></span><span>or tap anywhere to jump</span></div>';
    const html = ''
      + '<div class="panel panel--title">'
      + '  <div class="title-top">'
      + '    <span class="logo-kicker">An endless Australian runner</span>'
      + '    <div class="logo"><h1><span>KOALA</span><span class="logo-jump">JUMP</span></h1></div>'
      + '    <p class="title-lede"><strong>' + escapeHtml(animal.name) + '</strong>: ' + escapeHtml(animal.tagline) + '</p>'
      + '  </div>'
      + '  <div class="title-dock">'
      + '    <div class="title-toolbar">'
      + '      <label class="name-box" for="player-name"><span>Your name</span>'
      + '        <input id="player-name" class="name-input" type="text" maxlength="24" value="' + escapeHtml(savedName) + '" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" placeholder="e.g. Karen the Koala">'
      + '      </label>'
      + '      <button class="sound-chip" type="button" data-action="toggle-sound" aria-pressed="' + (!Sound.isMuted()) + '">' + soundLabel + '</button>'
      + '      <button class="name-done" type="button" data-action="name-done">Done</button>'
      + '    </div>'
      + '    <p class="name-edit-hint">Type your name, then tap Done.</p>'
      + '    <div class="layout-row">'
      + '      <div class="layout-copy"><span>Screen</span><em class="layout-summary">' + escapeHtml(layoutSummary()) + '</em></div>'
      + '      <div class="layout-switch" role="group" aria-label="Choose screen layout">' + layoutSwitchHtml() + '</div>'
      + '    </div>'
      + '    <p class="player-best">Best <strong>' + best + '</strong> &middot; Level ' + state.bestLevels + ' &middot; <strong class="wallet-value">' + state.wallet + ' tokens</strong> &middot; ' + escapeHtml(animal.perkLabel) + '</p>'
      + '    <div class="animal-strip" role="group" aria-label="Choose an Australian animal">' + animalStripHtml() + '</div>'
      + '    <div class="actions">'
      + '      <button class="btn btn-primary" type="button" data-action="start">Start as ' + escapeHtml(animal.name)
      + '        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h13M12 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
      + '      </button>'
      + '      <div class="actions-row actions-row--four">'
      + '        <button class="btn btn-secondary btn-compact" type="button" data-action="leaderboard" aria-label="Top Rangers leaderboard">Board</button>'
      + '        <button class="btn btn-secondary btn-compact" type="button" data-action="map" aria-label="Trail map and daily challenge">Trail Map</button>'
      + '        <button class="btn btn-ghost btn-compact" type="button" data-action="learn-animal" aria-label="Learn about the selected animal">Learn</button>'
      + '        <button class="btn btn-ghost btn-compact" type="button" data-action="more" aria-label="More options">More</button>'
      + '      </div>'
      + '    </div>'
      + '    ' + controls
      + '    <p class="tiny-print">5 endless trails per animal &middot; 11 animals &middot; 13 Aussie bosses</p>'
      + '  </div>'
      + '</div>';

    showOverlay(html, { center: false, dim: false, title: true });
    applyDeviceClasses();
    layoutTitleScene();
    const selectedChip = overlayEl.querySelector('.animal-chip.is-selected');
    if (selectedChip && selectedChip.scrollIntoView) {
      window.requestAnimationFrame(function () {
        try {
          selectedChip.scrollIntoView({ inline: 'center', block: 'nearest' });
        } catch (error) {}
      });
    }
    announce('Koala Jump. Choose an Australian animal and start the endless trail.');
  }

  function showPauseOverlay() {
    const animal = currentAnimal();
    const html = ''
      + '<div class="panel pause-panel">'
      + '  <p class="panel-kicker">Paused</p>'
      + '  <h2 class="result-heading">Taking a breather</h2>'
      + '  <p class="result-sub">' + escapeHtml(animal.name) + ' is having a quick rest. The trail can wait.</p>'
      + '  <div class="actions">'
      + '    <button class="btn btn-primary" type="button" data-action="resume" data-autofocus>Keep going</button>'
      + '    <div class="actions-row actions-row--three">'
      + '      <button class="btn btn-secondary btn-compact" type="button" data-action="restart-level">Restart</button>'
      + '      <button class="btn btn-secondary btn-compact" type="button" data-action="settings-pause">Settings</button>'
      + '      <button class="btn btn-ghost btn-compact" type="button" data-action="title">Title</button>'
      + '    </div>'
      + '  </div>'
      + '</div>';
    showOverlay(html, { center: true, dim: true });
    announce('Game paused.');
  }

  function showLevelComplete() {
    state.mode = 'levelComplete';
    updateAttackUI();
    finalizeBest();
    releaseWakeLock();
    Sound.stopMusic();
    Sound.setBoss(false);
    hideBanner();
    trailEl.classList.remove('is-boss');
    const level = state.levelCache;
    const next = levelFor(state.animal, state.level + 1);
    const animal = currentAnimal();
    const cycleComplete = state.levelsCompleted > 0 && state.levelsCompleted % 5 === 0;
    let fact = null;
    if (state.level % 3 === 0 && state.bossFought) {
      fact = takeFact('boss', state.bossFought);
    }
    if (!fact) {
      fact = state.level % 2 === 0 ? takeFact('scene', level.id) : takeFact('animal', state.animal);
    }
    if (!fact) {
      fact = takeFact('scene', level.id) || takeFact('animal', state.animal);
    }

    const html = ''
      + '<div class="panel">'
      + '  <p class="panel-kicker">' + (state.dailyRun ? 'Daily challenge &middot; ' : '') + 'Level ' + state.level + ' cleared &middot; ' + escapeHtml(level.name) + '</p>'
      + '  <div class="ribbon">' + (cycleComplete ? 'Cycle complete!' : 'Trail cleared') + '</div>'
      + '  <h2 class="result-heading">' + (cycleComplete ? 'A whole lap, mate!' : 'Bonza running!') + '</h2>'
      + starRowHtml(state.lastStars)
      + '  <p class="result-sub">' + escapeHtml(animal.name) + ' is still going. Next stop: <strong>' + escapeHtml(next.name) + '</strong>.</p>'
      + '  <div class="stats-grid">'
      + '    <div class="stat"><span class="stat-label">Score</span><span class="stat-value is-accent">' + formatScore(state.score) + '</span></div>'
      + '    <div class="stat"><span class="stat-label">Levels</span><span class="stat-value">' + state.levelsCompleted + '</span></div>'
      + '    <div class="stat"><span class="stat-label">' + collectibleTitle() + '</span><span class="stat-value">' + state.leaves + '</span></div>'
      + '  </div>'
      + factCardHtml(fact)
      + '  <div class="actions">'
      + '    <button class="btn btn-primary" type="button" data-action="next" data-autofocus>Next: ' + escapeHtml(next.name) + '</button>'
      + '    <button class="btn btn-ghost" type="button" data-action="title">Back to the start</button>'
      + '  </div>'
      + '</div>';

    showOverlay(html, { center: true, dim: true });
    announce('Level ' + state.level + ' cleared. ' + (cycleComplete ? 'Cycle complete. ' : '') + 'Next stop ' + next.name + '.');
  }

  function showVictory() {
    showLevelComplete();
  }

  function showGameOver() {
    state.mode = 'gameOver';
    updateAttackUI();
    finalizeBest();
    releaseWakeLock();
    Sound.stopMusic();
    Sound.setBoss(false);
    Sound.gameOver();
    hideBanner();
    trailEl.classList.remove('is-boss');
    const level = state.levelCache || levelFor(state.animal, state.level);
    const boss = bossForLevel(level);
    const animal = currentAnimal();
    const newBest = state.score > state.startBest || state.levelsCompleted > state.startBestLevels;
    const reason = state.gameOverReason === 'boss'
      ? 'The ' + boss.name.toLowerCase() + ' won that round.'
      : state.gameOverReason === 'explosion'
        ? 'An explosive caught you napping.'
        : state.gameOverReason === 'fireball'
          ? 'A fireball caught you napping.'
          : 'A ' + hazardName(level.hazard) + ' caught you napping.';

    const html = ''
      + '<div class="panel">'
      + '  <p class="panel-kicker">' + (state.dailyRun ? 'Daily challenge &middot; ' : '') + 'Level ' + state.level + ' &middot; ' + escapeHtml(level.name) + '</p>'
      + '  <div class="ribbon">' + (newBest ? 'New best!' : 'Ouch!') + '</div>'
      + '  <h2 class="result-heading">' + (newBest ? 'Personal best!' : 'Crikey!') + '</h2>'
      + '  <p class="result-sub">' + (newBest ? 'New personal best. ' : '') + escapeHtml(reason) + ' ' + escapeHtml(animal.name) + ' made it through ' + state.levelsCompleted + ' level' + (state.levelsCompleted === 1 ? '' : 's') + '.</p>'
      + '  <div class="stats-grid">'
      + '    <div class="stat"><span class="stat-label">Score</span><span class="stat-value is-accent">' + formatScore(state.score) + '</span></div>'
      + '    <div class="stat"><span class="stat-label">Levels</span><span class="stat-value">' + state.levelsCompleted + '</span></div>'
      + '    <div class="stat"><span class="stat-label">' + collectibleTitle() + '</span><span class="stat-value">' + state.leaves + '</span></div>'
      + '  </div>'
      + '  <div class="actions">'
      + '    <button class="btn btn-primary" type="button" data-action="save-score" data-autofocus>Save to Top Rangers</button>'
      + '    <div class="actions-row actions-row--three">'
      + '      <button class="btn btn-secondary btn-compact" type="button" data-action="play-again">Run again</button>'
      + '      <button class="btn btn-secondary btn-compact" type="button" data-action="share">Share</button>'
      + '      <button class="btn btn-ghost btn-compact" type="button" data-action="title">Start</button>'
      + '    </div>'
      + '  </div>'
      + '</div>';

    showOverlay(html, { center: true, dim: true });
    state.shareCardUrl = buildShareCard();
    announce((newBest ? 'New personal best! ' : 'Crikey! ') + reason + ' Final score ' + state.score + ' after ' + state.levelsCompleted + ' levels.');
  }

  function finalizeBest() {
    let changed = false;
    if (state.score > state.best) {
      state.best = state.score;
      changed = true;
    }
    if (state.levelsCompleted > state.bestLevels) {
      state.bestLevels = state.levelsCompleted;
      changed = true;
    }
    if (changed) {
      saveBest();
    }
  }

  function handleAction(action, target) {
    if (action === 'start') {
      if (!commitPlayerName()) {
        return;
      }
      if (!state.tutorialSeen) {
        showTutorial(true);
        return;
      }
      beginRun({ daily: false });
    } else if (action === 'play-again') {
      beginRun({
        daily: state.dailyRun,
        dailyDate: state.dailyDate,
        animal: state.animal
      });
    } else if (action === 'next') {
      nextLevel();
    } else if (action === 'retry-level' || action === 'restart-level') {
      retryCurrentLevel();
    } else if (action === 'resume') {
      resumeGame();
    } else if (action === 'title') {
      showTitle();
    } else if (action === 'toggle-sound') {
      toggleSound();
      updateSoundUi();
      updateSettingsUi();
    } else if (action === 'name-done') {
      const input = document.getElementById('player-name');
      if (input) {
        input.blur();
      }
      document.body.classList.remove('is-name-editing');
      window.scrollTo(0, 0);
      applyViewport();
    } else if (action === 'leaderboard') {
      showLeaderboard('all');
    } else if (action === 'learn-animal') {
      showAnimalLearn();
    } else if (action === 'save-score') {
      showScoreSubmit();
    } else if (action === 'skip-save') {
      showGameOver();
    } else if (action === 'board-back' || action === 'learn-back') {
      restoreAfterOverlay();
    } else if (action === 'board-period' && target) {
      showLeaderboard(target.dataset.period === 'weekly' ? 'weekly' : 'all');
    } else if (action === 'more') {
      showMore();
    } else if (action === 'more-back') {
      showTitle();
    } else if (action === 'map') {
      showTrailMap();
    } else if (action === 'settings') {
      showSettings('more');
    } else if (action === 'settings-pause') {
      showSettings('pause');
    } else if (action === 'settings-back') {
      if (state.settingsReturn === 'pause') {
        showPauseOverlay();
      } else {
        showMore();
      }
    } else if (action === 'factbook') {
      showFactBook(state.factGroup || 'animals');
    } else if (action === 'fact-tab' && target) {
      state.factGroup = target.dataset.group || 'animals';
      showFactBook(state.factGroup);
    } else if (action === 'factbook-back') {
      showMore();
    } else if (action === 'wardrobe') {
      showWardrobe();
    } else if (action === 'wardrobe-back') {
      showMore();
    } else if (action === 'tutorial-menu') {
      showTutorial(false);
    } else if (action === 'tutorial-start' || action === 'tutorial-skip') {
      finishTutorial(true);
    } else if (action === 'tutorial-back') {
      showMore();
    } else if (action === 'daily-start') {
      startDailyChallenge();
    } else if (action === 'quality' && target) {
      const quality = target.dataset.quality;
      if (quality === 'auto' || quality === 'low' || quality === 'medium' || quality === 'high') {
        state.settings.quality = quality;
        saveSettings();
        applyQualitySetting();
        updateSettingsUi();
      }
    } else if (action === 'sound-test') {
      Sound.ensure();
      Sound.fanfare();
    } else if (action === 'toggle-attack') {
      state.settings.attack = !state.settings.attack;
      saveSettings();
      updateSettingsUi();
      updateAttackUI();
      announce(state.settings.attack ? 'Attack button on. Spit at hazards. Bosses need three hits.' : 'Attack button off.');
    } else if (action === 'buy-cosmetic' && target) {
      const item = cosmeticDefinition(target.dataset.cosmetic);
      if (item && !cosmeticOwned(item.id) && state.wallet >= item.cost) {
        state.wallet -= item.cost;
        state.owned.push(item.id);
        state.equipped = item.id;
        saveWallet();
        writeStorage(OWNED_KEY, JSON.stringify(state.owned));
        writeStorage(EQUIPPED_KEY, state.equipped);
        showWardrobe();
      }
    } else if (action === 'equip-cosmetic' && target) {
      if (cosmeticOwned(target.dataset.cosmetic)) {
        state.equipped = target.dataset.cosmetic;
        writeStorage(EQUIPPED_KEY, state.equipped);
        showWardrobe();
      }
    } else if (action === 'unequip-cosmetic') {
      state.equipped = '';
      writeStorage(EQUIPPED_KEY, '');
      showWardrobe();
    } else if (action === 'share') {
      shareResult();
    }
  }

  function restoreAfterOverlay() {
    if (state.overlayReturn === 'gameOver') {
      showGameOver();
    } else {
      showTitle();
    }
  }

  function selectAnimal(id) {
    if (!ANIMAL_BY_ID[id] || id === state.animal) {
      if (state.mode === 'title') {
        showTitle();
      }
      return;
    }
    state.animal = id;
    writeStorage(ANIMAL_KEY, id);
    const best = loadBest(id);
    state.best = best.score;
    state.bestLevels = best.levels;
    state.legacyBest = Boolean(best.legacy);
    state.titleScene = sceneForLevel(id, 1);
    state.levelCache = levelFor(id, 1);
    state.level = 1;
    state.levelIndex = 0;
    showTitle();
  }

  function showAnimalLearn() {
    const animal = currentAnimal();
    const data = factFor('animals', animal.id) || { name: animal.name, learn: [animal.tagline], facts: [] };
    state.overlayReturn = state.mode === 'gameOver' ? 'gameOver' : 'title';
    const learn = (data.learn || []).map(function (paragraph) {
      return '<p class="learn-copy">' + escapeHtml(paragraph) + '</p>';
    }).join('');
    (data.facts || []).forEach(function (fact, index) {
      addFactbookKey('animal:' + animal.id + ':' + index);
    });
    const facts = (data.facts || []).map(function (fact) {
      return '<li>' + escapeHtml(fact) + '</li>';
    }).join('');
    const html = ''
      + '<div class="panel panel--wide learn-panel">'
      + '  <p class="panel-kicker">' + escapeHtml(animal.name) + ' &middot; ' + escapeHtml(animal.perkLabel) + '</p>'
      + '  <h2 class="result-heading">' + escapeHtml(data.name || animal.name) + '</h2>'
      + '  ' + learn
      + '  <div class="fact-card fact-card--learn">'
      + '    <span class="fact-kicker">Did you know?</span>'
      + '    <ul class="fact-list">' + facts + '</ul>'
      + '  </div>'
      + '  <div class="actions">'
      + '    <button class="btn btn-primary" type="button" data-action="start" data-autofocus>Run as ' + escapeHtml(animal.name) + '</button>'
      + '    <button class="btn btn-ghost" type="button" data-action="learn-back">Back</button>'
      + '  </div>'
      + '</div>';
    showOverlay(html, { center: true, dim: true });
    announce('About the ' + animal.name + '. ' + (data.learn && data.learn[0] ? data.learn[0] : ''));
  }

  function formatBoardDate(value) {
    const date = new Date(value);
    if (!Number.isFinite(date.getTime())) {
      return '';
    }
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const day = date.getDate();
    const month = months[date.getMonth()];
    const hour = String(date.getHours()).padStart(2, '0');
    const minute = String(date.getMinutes()).padStart(2, '0');
    return day + ' ' + month + ', ' + hour + ':' + minute;
  }

  function showLeaderboard(period) {
    const active = period === 'weekly' ? 'weekly' : 'all';
    state.overlayReturn = state.mode === 'gameOver' ? 'gameOver' : 'title';
    const html = ''
      + '<div class="panel panel--wide board-panel">'
      + '  <p class="panel-kicker">Global top 50</p>'
      + '  <h2 class="result-heading">Top Rangers</h2>'
      + '  <div class="board-tabs">'
      + '    <button class="board-tab' + (active === 'all' ? ' is-selected' : '') + '" type="button" data-action="board-period" data-period="all">All time</button>'
      + '    <button class="board-tab' + (active === 'weekly' ? ' is-selected' : '') + '" type="button" data-action="board-period" data-period="weekly">This week</button>'
      + '  </div>'
      + '  <p class="result-sub">Ranked by score. Levels completed is shown for each run.</p>'
      + '  <div class="board-list" id="board-list" aria-live="polite"><p class="board-loading">Loading scores...</p></div>'
      + '  <div class="actions">'
      + '    <button class="btn btn-primary" type="button" data-action="board-back" data-autofocus>Back</button>'
      + '  </div>'
      + '</div>';
    showOverlay(html, { center: true, dim: true });
    loadBoard(active);
  }

  function loadBoard(period) {
    const list = document.getElementById('board-list');
    if (!list) {
      return;
    }
    const weekly = period === 'weekly';
    const url = '/api/leaderboard?limit=50' + (weekly ? '&period=weekly' : '');
    fetch(url, { headers: { Accept: 'application/json' } })
      .then(function (response) {
        if (!response.ok) {
          throw new Error('board unavailable');
        }
        return response.json();
      })
      .then(function (payload) {
        const entries = payload.entries || [];
        list.innerHTML = '';
        if (!entries.length) {
          const empty = document.createElement('p');
          empty.className = 'board-loading';
          empty.textContent = 'No scores yet. Be the first ranger.';
          list.appendChild(empty);
          return;
        }
        const header = document.createElement('div');
        header.className = 'board-row board-row--head';
        ['#', 'Name', 'Animal', 'Lvls', 'Score', 'When'].forEach(function (label) {
          const cell = document.createElement('span');
          cell.textContent = label;
          header.appendChild(cell);
        });
        list.appendChild(header);
        entries.forEach(function (entry) {
          const row = document.createElement('div');
          row.className = 'board-row' + (state.submitted && state.savedRank === entry.rank ? ' is-you' : '');
          const cells = [entry.rank, entry.name, animalById(entry.animal).name, entry.levels, formatScore(entry.score), formatBoardDate(entry.createdAt)];
          cells.forEach(function (value, index) {
            const cell = document.createElement('span');
            cell.textContent = String(value);
            if (index === 1) {
              cell.className = 'board-name';
              cell.title = String(value);
            }
            row.appendChild(cell);
          });
          list.appendChild(row);
        });
      })
      .catch(function () {
        list.innerHTML = '<p class="board-loading">The leaderboard is unavailable right now. Try again soon.</p>';
      });
  }

  function showScoreSubmit() {
    state.overlayReturn = 'gameOver';
    const savedName = state.playerName || readStorage(NAME_KEY, '');
    const html = ''
      + '<div class="panel">'
      + '  <p class="panel-kicker">Top Rangers</p>'
      + '  <h2 class="result-heading">Save your run</h2>'
      + '  <p class="result-sub">Score <strong>' + formatScore(state.score) + '</strong> &middot; ' + state.levelsCompleted + ' levels &middot; ' + escapeHtml(currentAnimal().name) + '</p>'
      + '  <form class="score-form" id="score-form">'
      + '    <label class="score-label" for="score-name">Your name</label>'
      + '    <input id="score-name" class="score-input" name="name" type="text" value="' + escapeHtml(savedName) + '" maxlength="24" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" placeholder="e.g. Karen the Koala">'
      + '    <p class="score-hint">Up to 24 characters. No emails or links.</p>'
      + '    <div class="actions">'
      + '      <button class="btn btn-primary" type="submit" data-autofocus>Save score</button>'
      + '      <button class="btn btn-ghost" type="button" data-action="skip-save">Not now</button>'
      + '    </div>'
      + '  </form>'
      + '  <p class="score-status" id="score-status" aria-live="polite"></p>'
      + '</div>';
    showOverlay(html, { center: true, dim: true });
    const input = document.getElementById('score-name');
    if (input && !coarsePointer) {
      window.setTimeout(function () {
        try {
          input.focus({ preventScroll: true });
          input.select();
        } catch (error) {}
      }, 80);
    }
  }

  function runDuration() {
    if (!state.runStartTime) {
      return Math.max(5000, state.levelsCompleted * 25000);
    }
    return Math.max(5000, Math.min(86400000, Date.now() - state.runStartTime));
  }

  function clientId() {
    let id = readStorage('koala-jump-v2-client', '');
    if (!id) {
      id = 'c' + Math.random().toString(36).slice(2) + Date.now().toString(36);
      writeStorage('koala-jump-v2-client', id);
    }
    return id;
  }

  function scorePayload(name) {
    return {
      name: name,
      animal: state.animal,
      score: Math.max(0, Math.floor(state.score)),
      levels: Math.max(0, state.levelsCompleted),
      durationMs: runDuration(),
      clientId: clientId()
    };
  }

  function queueScore(payload) {
    let queue = [];
    try {
      queue = JSON.parse(readStorage(PENDING_KEY, '[]'));
      if (!Array.isArray(queue)) {
        queue = [];
      }
    } catch (error) {
      queue = [];
    }
    queue.push(payload);
    writeStorage(PENDING_KEY, JSON.stringify(queue.slice(-5)));
  }

  function flushQueuedScores() {
    let queue = [];
    try {
      queue = JSON.parse(readStorage(PENDING_KEY, '[]'));
      if (!Array.isArray(queue) || !queue.length) {
        return;
      }
    } catch (error) {
      return;
    }
    const remaining = [];
    let index = 0;
    function next() {
      if (index >= queue.length) {
        writeStorage(PENDING_KEY, JSON.stringify(remaining));
        return;
      }
      const payload = queue[index++];
      fetch('/api/leaderboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (response) {
        if (!response.ok) {
          remaining.push(payload);
        }
        next();
      }).catch(function () {
        remaining.push(payload);
        next();
      });
    }
    next();
  }

  function submitScore(name) {
    const status = document.getElementById('score-status');
    const button = overlayEl.querySelector('#score-form button[type="submit"]');
    if (state.submitting) {
      return;
    }
    state.submitting = true;
    if (button) {
      button.disabled = true;
    }
    if (status) {
      status.textContent = 'Saving...';
    }
    const payload = scorePayload(name);
    fetch('/api/leaderboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function (response) {
      return response.json().then(function (body) {
        if (!response.ok) {
          const error = new Error(body.error || 'Could not save score');
          error.status = response.status;
          throw error;
        }
        return body;
      });
    }).then(function (body) {
      writeStorage(NAME_KEY, name);
      state.playerName = name;
      state.submitted = true;
      state.savedRank = body.rank;
      state.submitting = false;
      showScoreSaved(body.rank);
    }).catch(function (error) {
      state.submitting = false;
      if (error && error.status === 400) {
        if (status) {
          status.textContent = error.message + '. Try a different name.';
        }
        if (button) {
          button.disabled = false;
        }
        return;
      }
      queueScore(payload);
      if (status) {
        status.textContent = 'Could not save right now. Your run is queued and will retry later.';
      }
      if (button) {
        button.disabled = false;
      }
    });
  }

  function showScoreSaved(rank) {
    const html = ''
      + '<div class="panel">'
      + '  <p class="panel-kicker">Top Rangers</p>'
      + '  <div class="ribbon">Saved!</div>'
      + '  <h2 class="result-heading">' + (rank ? 'You are #' + rank : 'Run saved') + '</h2>'
      + '  <p class="result-sub">Score <strong>' + formatScore(state.score) + '</strong> &middot; ' + state.levelsCompleted + ' levels &middot; ' + escapeHtml(currentAnimal().name) + '</p>'
      + '  <div class="actions">'
      + '    <button class="btn btn-primary" type="button" data-action="play-again" data-autofocus>Run again</button>'
      + '    <div class="actions-row actions-row--three">'
      + '      <button class="btn btn-secondary btn-compact" type="button" data-action="leaderboard">Board</button>'
      + '      <button class="btn btn-secondary btn-compact" type="button" data-action="share">Share</button>'
      + '      <button class="btn btn-ghost btn-compact" type="button" data-action="title">Start</button>'
      + '    </div>'
      + '  </div>'
      + '</div>';
    showOverlay(html, { center: true, dim: true });
    state.overlayReturn = 'gameOver';
    announce('Score saved. Rank ' + rank + '.');
  }

  function showMore() {
    state.overlayReturn = 'title';
    const html = ''
      + '<div class="panel more-panel">'
      + '  <p class="panel-kicker">More</p>'
      + '  <h2 class="result-heading">Trail HQ</h2>'
      + '  <p class="result-sub">' + state.wallet + ' trail tokens collected.</p>'
      + '  <div class="menu-grid">'
      + '    <button class="menu-tile" type="button" data-action="settings"><span>Settings</span><em>Volume, quality, sound</em></button>'
      + '    <button class="menu-tile" type="button" data-action="factbook"><span>Fact Book</span><em>Collected field notes</em></button>'
      + '    <button class="menu-tile" type="button" data-action="wardrobe"><span>Wardrobe</span><em>Spend trail tokens</em></button>'
      + '    <button class="menu-tile" type="button" data-action="tutorial-menu"><span>How to play</span><em>Quick refresher</em></button>'
      + '  </div>'
      + '  <div class="actions"><button class="btn btn-ghost" type="button" data-action="more-back" data-autofocus>Back</button></div>'
      + '</div>';
    showOverlay(html, { center: true, dim: true });
  }

  function updateSettingsUi() {
    const slider = document.getElementById('volume-slider');
    const volumeValue = document.getElementById('volume-value');
    if (slider) {
      slider.value = String(state.settings.volume);
    }
    if (volumeValue) {
      volumeValue.textContent = state.settings.volume + '%';
    }
    const qualityOptions = document.querySelectorAll('[data-action="quality"]');
    for (let i = 0; i < qualityOptions.length; i += 1) {
      qualityOptions[i].classList.toggle('is-selected', qualityOptions[i].dataset.quality === state.settings.quality);
    }
    const muteLabel = document.getElementById('settings-mute-label');
    if (muteLabel) {
      muteLabel.textContent = Sound.isMuted() ? 'Sound off' : 'Sound on';
    }
    const attackToggle = document.getElementById('attack-toggle');
    if (attackToggle) {
      attackToggle.textContent = state.settings.attack ? 'On' : 'Off';
      attackToggle.setAttribute('aria-pressed', String(state.settings.attack));
      attackToggle.classList.toggle('is-on', state.settings.attack);
    }
  }

  function showSettings(returnTo) {
    state.overlayReturn = 'more';
    state.settingsReturn = returnTo === 'pause' ? 'pause' : 'more';
    const html = ''
      + '<div class="panel settings-panel">'
      + '  <p class="panel-kicker">Settings</p>'
      + '  <h2 class="result-heading">Tune the trail</h2>'
      + '  <div class="settings-row">'
      + '    <div class="settings-copy"><strong>Volume</strong><span>Make the outback roar.</span></div>'
      + '    <span class="volume-value" id="volume-value">' + state.settings.volume + '%</span>'
      + '  </div>'
      + '  <input id="volume-slider" class="volume-slider" type="range" min="0" max="100" step="5" value="' + state.settings.volume + '" aria-label="Game volume">'
      + '  <div class="settings-row">'
      + '    <div class="settings-copy"><strong>Quality</strong><span>Higher is sharper; lower is smoother.</span></div>'
      + '  </div>'
      + '  <div class="quality-switch">'
      + '    <button class="quality-option" type="button" data-action="quality" data-quality="auto">Auto</button>'
      + '    <button class="quality-option" type="button" data-action="quality" data-quality="low">Low</button>'
      + '    <button class="quality-option" type="button" data-action="quality" data-quality="medium">Medium</button>'
      + '    <button class="quality-option" type="button" data-action="quality" data-quality="high">High</button>'
      + '  </div>'
      + '  <div class="settings-row">'
      + '    <div class="settings-copy"><strong>Attack button</strong><span>One attack every 3 seconds. Bosses need three hits.</span></div>'
      + '    <button id="attack-toggle" class="attack-toggle' + (state.settings.attack ? ' is-on' : '') + '" type="button" data-action="toggle-attack" aria-pressed="' + state.settings.attack + '">' + (state.settings.attack ? 'On' : 'Off') + '</button>'
      + '  </div>'
      + '  <div class="actions">'
      + '    <div class="actions-row">'
      + '      <button class="btn btn-secondary" type="button" data-action="toggle-sound"><span id="settings-mute-label">' + (Sound.isMuted() ? 'Sound off' : 'Sound on') + '</span></button>'
      + '      <button class="btn btn-secondary" type="button" data-action="sound-test">Test sound</button>'
      + '    </div>'
      + '    <div class="actions-row">'
      + (state.settingsReturn === 'pause' ? '' : '      <button class="btn btn-secondary" type="button" data-action="tutorial-menu">How to play</button>')
      + '      <button class="btn btn-ghost" type="button" data-action="settings-back">Back</button>'
      + '    </div>'
      + '  </div>'
      + '</div>';
    showOverlay(html, { center: true, dim: true });
    updateSettingsUi();
  }

  function showTutorial(fromStart) {
    state.tutorialFromStart = Boolean(fromStart);
    const html = ''
      + '<div class="panel tutorial-panel">'
      + '  <p class="panel-kicker">How to play</p>'
      + '  <h2 class="result-heading">Three quick moves</h2>'
      + '  <div class="tutorial-steps">'
      + '    <div class="tutorial-step"><span class="tutorial-icon">1</span><div><strong>Tap to jump</strong><p>Tap anywhere on the trail to hop over kangaroos, crabs, snakes and other hazards.</p></div></div>'
      + '    <div class="tutorial-step"><span class="tutorial-icon">2</span><div><strong>Hold for a bigger jump</strong><p>Keep your finger down for extra height, and tap again as you land to chain jumps.</p></div></div>'
      + '    <div class="tutorial-step"><span class="tutorial-icon">3</span><div><strong>Collect and leap the boss</strong><p>Grab tokens for hearts and upgrades. When a boss winds up, jump over it to clear the level.</p></div></div>'
      + '  </div>'
      + '  <div class="actions">'
      + '    <button class="btn btn-primary" type="button" data-action="tutorial-start" data-autofocus>' + (fromStart ? "Let's run" : 'Start running') + '</button>'
      + '    <button class="btn btn-ghost" type="button" data-action="' + (fromStart ? 'tutorial-skip' : 'tutorial-back') + '">' + (fromStart ? 'Skip and run' : 'Back') + '</button>'
      + '  </div>'
      + '</div>';
    showOverlay(html, { center: true, dim: true });
  }

  function finishTutorial(startRun) {
    state.tutorialSeen = true;
    writeStorage(TUTORIAL_KEY, '1');
    if (startRun) {
      beginRun({ daily: false });
    } else {
      showMore();
    }
  }

  function showTrailMap() {
    state.overlayReturn = 'title';
    const animal = currentAnimal();
    const daily = dailyAnimalFor(todayKey());
    let scenes = '';
    animal.sceneIds.forEach(function (sceneId, index) {
      const scene = SCENES[sceneId];
      const record = sceneStarsFor(animal.id, sceneId);
      const stars = record ? record.stars : 0;
      scenes += '<div class="map-scene' + (record ? ' is-cleared' : '') + '">'
        + '<span class="map-number">' + (index + 1) + '</span>'
        + '<strong>' + escapeHtml(scene.name) + '</strong>'
        + starRowHtml(stars)
        + '<em>' + (record ? 'Best level ' + record.level : 'Not cleared yet') + '</em>'
        + '</div>';
    });
    let bests = '';
    ANIMALS.forEach(function (item) {
      const best = loadBest(item.id);
      bests += '<div class="bests-row' + (item.id === animal.id ? ' is-current' : '') + '">'
        + '<span>' + escapeHtml(item.name) + '</span>'
        + '<strong>' + formatScore(best.score) + '</strong>'
        + '<em>Lvl ' + best.levels + '</em>'
        + '</div>';
    });
    const html = ''
      + '<div class="panel panel--wide map-panel">'
      + '  <p class="panel-kicker">Trail Map</p>'
      + '  <h2 class="result-heading">' + escapeHtml(animal.name) + "'s trails</h2>"
      + '  <p class="result-sub">Best score <strong>' + formatScore(state.best) + '</strong> &middot; Level ' + state.bestLevels + ' &middot; ' + state.wallet + ' trail tokens</p>'
      + '  <div class="daily-card">'
      + '    <div><span class="fact-kicker">Daily challenge</span><strong>' + escapeHtml(daily.name) + '</strong><em>Same trail for everyone today</em></div>'
      + '    <button class="btn btn-primary btn-compact" type="button" data-action="daily-start">Play daily</button>'
      + '  </div>'
      + '  <div class="map-scenes">' + scenes + '</div>'
      + '  <div class="bests-table"><span class="fact-kicker">Animal bests</span>' + bests + '</div>'
      + '  <div class="actions"><button class="btn btn-ghost" type="button" data-action="board-back" data-autofocus>Back</button></div>'
      + '</div>';
    showOverlay(html, { center: true, dim: true });
  }

  function showFactBook(group) {
    const currentGroup = group || 'animals';
    state.overlayReturn = 'more';
    const singular = currentGroup === 'animals' ? 'animal' : currentGroup === 'scenes' ? 'scene' : 'boss';
    const data = Facts[currentGroup] || {};
    let collected = 0;
    let total = 0;
    let list = '';
    Object.keys(data).forEach(function (id) {
      const subject = data[id];
      const facts = subject.facts || [];
      total += facts.length;
      let found = 0;
      let items = '';
      facts.forEach(function (fact, index) {
        const key = singular + ':' + id + ':' + index;
        const has = state.factbook.indexOf(key) !== -1;
        if (has) {
          found += 1;
          collected += 1;
          items += '<li>' + escapeHtml(fact) + '</li>';
        }
      });
      list += '<div class="factbook-entry' + (found ? ' is-found' : '') + '">'
        + '<div class="factbook-head"><strong>' + escapeHtml(subject.name || id) + '</strong><span>' + found + '/' + facts.length + '</span></div>'
        + (found ? '<ul class="fact-list">' + items + '</ul>' : '<p class="factbook-locked">Not found yet.</p>')
        + '</div>';
    });
    const html = ''
      + '<div class="panel panel--wide factbook-panel">'
      + '  <p class="panel-kicker">Fact Book</p>'
      + '  <h2 class="result-heading">Field notes</h2>'
      + '  <p class="result-sub">' + collected + ' of ' + total + ' facts discovered.</p>'
      + '  <div class="factbook-tabs">'
      + '    <button class="factbook-tab' + (currentGroup === 'animals' ? ' is-selected' : '') + '" type="button" data-action="fact-tab" data-group="animals">Animals</button>'
      + '    <button class="factbook-tab' + (currentGroup === 'scenes' ? ' is-selected' : '') + '" type="button" data-action="fact-tab" data-group="scenes">Scenes</button>'
      + '    <button class="factbook-tab' + (currentGroup === 'bosses' ? ' is-selected' : '') + '" type="button" data-action="fact-tab" data-group="bosses">Bosses</button>'
      + '  </div>'
      + '  <div class="factbook-list">' + list + '</div>'
      + '  <div class="actions"><button class="btn btn-ghost" type="button" data-action="factbook-back" data-autofocus>Back</button></div>'
      + '</div>';
    showOverlay(html, { center: true, dim: true });
  }

  function showWardrobe() {
    state.overlayReturn = 'more';
    let items = '';
    COSMETICS.forEach(function (item) {
      const owned = cosmeticOwned(item.id);
      const equipped = state.equipped === item.id;
      let action = '';
      if (equipped) {
        action = '<button class="btn btn-ghost btn-compact" type="button" data-action="unequip-cosmetic">Unequip</button>';
      } else if (owned) {
        action = '<button class="btn btn-secondary btn-compact" type="button" data-action="equip-cosmetic" data-cosmetic="' + item.id + '">Equip</button>';
      } else {
        action = '<button class="btn btn-secondary btn-compact" type="button" data-action="buy-cosmetic" data-cosmetic="' + item.id + '"' + (state.wallet < item.cost ? ' disabled' : '') + '>Buy ' + item.cost + '</button>';
      }
      items += '<div class="wardrobe-item' + (equipped ? ' is-equipped' : '') + (owned ? ' is-owned' : '') + '">'
        + '<div class="wardrobe-preview wardrobe-preview--' + item.id + '"></div>'
        + '<div class="wardrobe-copy"><strong>' + escapeHtml(item.name) + '</strong><span>' + escapeHtml(item.description) + '</span><em>' + (owned ? (equipped ? 'Wearing' : 'Owned') : item.cost + ' tokens') + '</em></div>'
        + action
        + '</div>';
    });
    const html = ''
      + '<div class="panel panel--wide wardrobe-panel">'
      + '  <p class="panel-kicker">Wardrobe</p>'
      + '  <h2 class="result-heading">Dress for the trail</h2>'
      + '  <p class="result-sub">' + state.wallet + ' trail tokens. Every collectible adds one token.</p>'
      + '  <div class="wardrobe-list">' + items + '</div>'
      + '  <div class="actions"><button class="btn btn-ghost" type="button" data-action="wardrobe-back" data-autofocus>Back</button></div>'
      + '</div>';
    showOverlay(html, { center: true, dim: true });
  }

  function startDailyChallenge() {
    const date = todayKey();
    const animal = dailyAnimalFor(date);
    beginRun({ daily: true, dailyDate: date, animal: animal.id });
  }

  function roundRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + width, y, x + width, y + height, radius);
    ctx.arcTo(x + width, y + height, x, y + height, radius);
    ctx.arcTo(x, y + height, x, y, radius);
    ctx.arcTo(x, y, x + width, y, radius);
    ctx.closePath();
  }

  function buildShareCard() {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 1350;
      const g = canvas.getContext('2d');
      const scene = state.levelCache || levelFor(state.animal, state.level);
      Art.drawScene(g, scene, 1080, 1350, 1030, 1.5, 0);
      const shade = g.createLinearGradient(0, 0, 0, 1350);
      shade.addColorStop(0, 'rgba(18,12,30,0.22)');
      shade.addColorStop(0.55, 'rgba(18,12,30,0.55)');
      shade.addColorStop(1, 'rgba(18,12,30,0.82)');
      g.fillStyle = shade;
      g.fillRect(0, 0, 1080, 1350);
      Art.drawHero(g, state.animal, {
        x: 800,
        y: 1030,
        scale: 3.1,
        pose: 'celebrate',
        run: 0,
        time: 1.4,
        vy: 0,
        blink: false
      });
      drawCosmetic(g, 800, 1030, 3.1);
      g.fillStyle = 'rgba(255,250,240,0.94)';
      roundRect(g, 70, 80, 590, 1010, 40);
      g.fill();
      g.fillStyle = '#2c2540';
      g.font = '800 34px "Baloo 2", sans-serif';
      g.fillText('KOALA JUMP', 120, 170);
      g.fillStyle = '#d8454d';
      g.font = '800 64px "Baloo 2", sans-serif';
      g.fillText((state.playerName || readStorage(NAME_KEY, '') || currentAnimal().name).slice(0, 24), 120, 250);
      g.fillStyle = '#6d5c4d';
      g.font = '700 28px "Nunito", sans-serif';
      g.fillText('Playing as ' + currentAnimal().name, 120, 295);
      g.fillStyle = '#2c2540';
      g.font = '800 30px "Nunito", sans-serif';
      g.fillText('SCORE', 120, 410);
      g.font = '800 92px "Baloo 2", sans-serif';
      g.fillText(formatScore(state.score), 120, 500);
      g.font = '800 30px "Nunito", sans-serif';
      g.fillText('LEVELS', 120, 600);
      g.font = '800 70px "Baloo 2", sans-serif';
      g.fillText(String(state.levelsCompleted), 120, 675);
      g.fillStyle = '#6d5c4d';
      g.font = '700 25px "Nunito", sans-serif';
      g.fillText('Best ' + formatScore(Math.max(state.best, state.score)) + '  ·  ' + todayKey(), 120, 760);
      g.fillStyle = '#d8454d';
      g.font = '800 28px "Baloo 2", sans-serif';
      g.fillText(state.dailyRun ? 'DAILY CHALLENGE' : 'ENDLESS AUSTRALIAN RUNNER', 120, 860);
      g.fillStyle = '#2c2540';
      g.font = '700 22px "Nunito", sans-serif';
      g.fillText('koala jump · aussie animal trails', 120, 1010);
      g.fillStyle = 'rgba(255,250,240,0.95)';
      g.font = '800 24px "Baloo 2", sans-serif';
      g.fillText('Tap, collect, dodge, jump the boss.', 120, 1060);
      return canvas.toDataURL('image/png');
    } catch (error) {
      return '';
    }
  }

  function downloadShareCard(url) {
    try {
      const link = document.createElement('a');
      link.href = url;
      link.download = 'koala-jump-score.png';
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {}
  }

  function shareResult() {
    const url = state.shareCardUrl || buildShareCard();
    if (!url) {
      announce('Could not create a share card on this device.');
      return;
    }
    state.shareCardUrl = url;
    const fileName = 'koala-jump-score.png';
    let file = null;
    try {
      const base64 = url.split(',')[1];
      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) {
        bytes[i] = binary.charCodeAt(i);
      }
      file = new File([bytes], fileName, { type: 'image/png' });
    } catch (error) {}
    if (file && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({
        files: [file],
        title: 'Koala Jump score',
        text: (state.playerName || currentAnimal().name) + ' scored ' + state.score + ' in Koala Jump!'
      }).catch(function () {
        downloadShareCard(url);
      });
      return;
    }
    downloadShareCard(url);
  }

  let wakeLock = null;
  let wakeLockPending = false;
  let wakeLockToken = 0;

  function requestWakeLock() {
    if (!navigator.wakeLock || document.hidden || wakeLock || wakeLockPending) {
      return;
    }
    const token = ++wakeLockToken;
    wakeLockPending = true;
    navigator.wakeLock.request('screen').then(function (lock) {
      wakeLockPending = false;
      if (token !== wakeLockToken || state.mode !== 'playing') {
        lock.release().catch(function () {});
        return;
      }
      wakeLock = lock;
      lock.addEventListener('release', function () {
        if (wakeLock === lock) {
          wakeLock = null;
        }
      });
    }).catch(function () {
      wakeLockPending = false;
    });
  }

  function releaseWakeLock() {
    wakeLockToken += 1;
    wakeLockPending = false;
    if (!wakeLock) {
      return;
    }
    const lock = wakeLock;
    wakeLock = null;
    lock.release().catch(function () {});
  }

  function pauseGame() {
    if (state.mode !== 'playing') {
      return;
    }
    state.mode = 'paused';
    updateAttackUI();
    koala.jumpHeld = false;
    koala.jumpBuffer = 0;
    state.shake = 0;
    releaseWakeLock();
    Sound.stopMusic();
    Sound.setBoss(false);
    showPauseOverlay();
    updateSoundUi();
  }

  function resumeGame() {
    if (state.mode !== 'paused') {
      return;
    }
    state.mode = 'playing';
    hideOverlay();
    updateAttackUI();
    requestWakeLock();
    Sound.startScene(state.levelCache);
    Sound.setBoss(state.phase === 'bossWarning' || state.phase === 'boss' || state.phase === 'bossRetry');
  }

  function togglePause() {
    if (state.mode === 'playing') {
      pauseGame();
    } else if (state.mode === 'paused') {
      resumeGame();
    }
  }

  function updateSoundUi() {
    const muted = Sound.isMuted();
    document.body.classList.toggle('is-muted', muted);
    soundButton.setAttribute('aria-label', muted ? 'Unmute sound' : 'Mute sound');
    const labels = document.querySelectorAll('.sound-chip');
    for (let i = 0; i < labels.length; i += 1) {
      labels[i].textContent = muted ? 'Sound off' : 'Sound on';
      labels[i].setAttribute('aria-pressed', String(!muted));
    }
  }

  function toggleSound() {
    Sound.ensure();
    if (!Sound.isMuted()) {
      Sound.click();
    }
    Sound.toggleMute();
    updateSoundUi();
    if (!Sound.isMuted()) {
      Sound.click();
    }
  }

  function coyoteLimit() {
    return state.animal === 'emu' ? 0.16 : COYOTE_TIME;
  }

  function bufferLimit() {
    return state.animal === 'emu' ? 0.18 : JUMP_BUFFER;
  }

  function requestJump() {
    if (state.mode !== 'playing') {
      return;
    }
    koala.jumpBuffer = bufferLimit();
  }

  function performJump() {
    const waterBoost = state.levelCache.physics === 'water' ? (state.animal === 'dolphin' ? 1.02 : 0.94) : 1;
    const boost = (state.animal === 'kangaroo' ? 1.06 : 1) * waterBoost;
    koala.vy = -(isPortrait ? PORTRAIT_JUMP_VELOCITY : JUMP_VELOCITY) * boost;
    koala.onGround = false;
    koala.coyote = 0;
    koala.jumpBuffer = 0;
    koala.squash = 0.88;
    state.hoverTime = 0;
    state.hasEverJumped = true;
    Sound.jump();
    spawnDust(koala.x - 14, groundY - 1, 4, state.levelCache.dust, 0.65);
  }

  function updateAttackUI() {
    if (!attackButton) {
      return;
    }
    const visible = Boolean(state.settings.attack) && state.mode === 'playing';
    const cooling = state.attackCooldown > 0;
    attackButton.classList.toggle('is-hidden', !visible);
    attackButton.classList.toggle('is-cooling', cooling);
    attackButton.disabled = cooling;
    attackButton.setAttribute('aria-hidden', String(!visible));
    attackButton.textContent = cooling ? Math.ceil(state.attackCooldown) + 's' : 'ATTACK';
    attackButton.setAttribute('aria-label', cooling ? 'Attack cooling down' : 'Attack hazards in front of you');
  }

  function performAttack() {
    if (!state.settings.attack || state.mode !== 'playing' || state.attackCooldown > 0) {
      return;
    }
    state.attackCooldown = 3.0;
    const underwater = state.levelCache.physics === 'water';
    state.projectiles.push({
      x: koala.x + 34,
      y: koala.y - 48 * koala.scale,
      vx: 760,
      life: 1.35,
      phase: 0,
      type: underwater ? 'bubble' : 'seed'
    });
    koala.squash = 0.94;
    Sound.attack();
    updateAttackUI();
  }

  function projectileHitsObstacle(projectile, obstacle) {
    const left = obstacle.x - obstacle.w * 0.5;
    const top = groundY - obstacle.h;
    return projectile.x > left - 6 && projectile.x < left + obstacle.w + 6 &&
      projectile.y > top - 32 && projectile.y < groundY + 8;
  }

  function updateProjectiles(dt) {
    for (let i = state.projectiles.length - 1; i >= 0; i -= 1) {
      const projectile = state.projectiles[i];
      projectile.x += projectile.vx * dt;
      projectile.life -= dt;
      projectile.phase += dt * 9;
      if (projectile.life <= 0 || projectile.x > viewWidth + 80) {
        state.projectiles.splice(i, 1);
        continue;
      }
      let hit = false;
      for (let b = state.bombs.length - 1; b >= 0; b -= 1) {
        const bomb = state.bombs[b];
        if (Math.abs(projectile.x - bomb.x) < 22 && Math.abs(projectile.y - (bomb.y - 4)) < 70) {
          state.bombs.splice(b, 1);
          state.score += 5;
          state.popups.push({
            x: bomb.x,
            y: bomb.y - 18,
            text: 'Defused!',
            life: 0.9,
            maxLife: 0.9,
            size: 15,
            color: '#ffd8a0'
          });
          spawnSparkles(bomb.x, bomb.y, 7, '#ffd8a0');
          Sound.point();
          updateHud(false);
          hit = true;
          break;
        }
      }
      if (hit) {
        state.projectiles.splice(i, 1);
        continue;
      }
      for (let f = state.fireballs.length - 1; f >= 0; f -= 1) {
        const fireball = state.fireballs[f];
        if (Math.abs(projectile.x - fireball.x) < 18 && Math.abs(projectile.y - fireball.y) < 18) {
          state.fireballs.splice(f, 1);
          state.score += 5;
          state.popups.push({
            x: fireball.x,
            y: fireball.y - 10,
            text: 'Blocked!',
            life: 0.8,
            maxLife: 0.8,
            size: 15,
            color: '#ffd8a0'
          });
          spawnSparkles(fireball.x, fireball.y, 7, '#ffd8a0');
          Sound.point();
          updateHud(false);
          hit = true;
          break;
        }
      }
      if (hit) {
        state.projectiles.splice(i, 1);
        continue;
      }
      for (let j = state.obstacles.length - 1; j >= 0; j -= 1) {
        const obstacle = state.obstacles[j];
        if (projectileHitsObstacle(projectile, obstacle)) {
          state.obstacles.splice(j, 1);
          state.score += 5;
          state.levelKangaroos += 1;
          state.runKangaroos += 1;
          state.popups.push({
            x: projectile.x,
            y: projectile.y - 8,
            text: '+5',
            life: 0.75,
            maxLife: 0.75,
            size: 14,
            color: '#ffe6b0'
          });
          spawnSparkles(projectile.x, projectile.y, 5, '#ffe49a');
          Sound.point();
          updateHud(false);
          hit = true;
          break;
        }
      }
      if (!hit && state.boss) {
        const boss = state.boss;
        const left = boss.x - boss.w * 0.55;
        const top = groundY - boss.h;
        if (projectile.x > left - 8 && projectile.x < left + boss.w * 1.1 + 8 &&
            projectile.y > top - 20 && projectile.y < groundY + 8) {
          boss.attackHits = (boss.attackHits || 0) + 1;
          boss.attackFlash = 0.24;
          state.shake = reduceMotion ? 0 : 8;
          spawnSparkles(projectile.x, projectile.y, 8, '#ffb26b');
          Sound.bossHit();
          hit = true;
          if (boss.attackHits >= 3) {
            showBanner('Boss chased off!', 'THREE HITS', 'gold', 1200);
            bossPassed();
          } else {
            state.popups.push({
              x: boss.x,
              y: groundY - boss.h - 24,
              text: (3 - boss.attackHits) + ' TO GO',
              life: 0.9,
              maxLife: 0.9,
              size: 17,
              color: '#ffd8a0'
            });
          }
        }
      }
      if (hit) {
        state.projectiles.splice(i, 1);
      }
    }
  }

  function spawnFireball(x, y, vx, source) {
    state.fireballs.push({
      x: x,
      y: y,
      vx: vx,
      source: source,
      phase: 0
    });
    Sound.fire();
    spawnSparkles(x, y, 5, '#ffb26b');
  }

  function updateFireballs(dt) {
    for (let i = state.fireballs.length - 1; i >= 0; i -= 1) {
      const fireball = state.fireballs[i];
      fireball.x += fireball.vx * dt;
      fireball.phase += dt * 11;
      if (fireball.x < -50) {
        state.fireballs.splice(i, 1);
        continue;
      }
      if (state.mode === 'playing' && state.invincible <= 0) {
        const kx = koala.x - 22;
        const ky = koala.y - 70;
        const kw = 44;
        const kh = 65;
        if (fireball.x + 12 > kx && fireball.x - 12 < kx + kw && fireball.y + 12 > ky && fireball.y - 12 < ky + kh) {
          state.fireballs.splice(i, 1);
          loseHeart('fireball');
          Sound.fireHit();
          flashScreen();
          spawnSparkles(fireball.x, fireball.y, 10, '#ffb26b');
          state.shake = reduceMotion ? 0 : 12;
        }
      }
    }
  }

  function spawnBomb(x, source) {
    const targetX = koala.x + runRange(-18, 42);
    const startY = groundY - 70;
    const flight = 0.7;
    const gravity = 1200;
    const vx = (targetX - x) / flight;
    const vy = (groundY - startY - 0.5 * gravity * flight * flight) / flight;
    state.bombs.push({
      x: x,
      y: startY,
      startY: startY,
      vx: vx,
      vy: vy,
      gravity: gravity,
      time: 0,
      flight: flight,
      fuse: 1.35,
      targetX: targetX,
      source: source,
      landed: false,
      phase: 0
    });
    Sound.bombThrow();
  }

  function explodeBomb(bomb) {
    state.explosions.push({
      x: bomb.x,
      y: groundY,
      life: 0.6,
      maxLife: 0.6
    });
    Sound.explosion();
    flashScreen();
    state.shake = reduceMotion ? 0 : 18;
    if (state.mode === 'playing' && state.invincible <= 0) {
      const near = Math.abs(koala.x - bomb.x) < 95;
      const low = koala.y > groundY - 70;
      if (near && low) {
        loseHeart('explosion');
        Sound.fireHit();
      }
    }
  }

  function updateBombs(dt) {
    for (let i = state.bombs.length - 1; i >= 0; i -= 1) {
      const bomb = state.bombs[i];
      bomb.time += dt;
      bomb.phase += dt * 8;
      if (bomb.time < bomb.flight && !bomb.landed) {
        bomb.x += bomb.vx * dt;
        bomb.y += bomb.vy * dt;
        bomb.vy += bomb.gravity * dt;
      } else if (!bomb.landed) {
        bomb.x = bomb.targetX;
        bomb.y = groundY;
        bomb.landed = true;
      }
      if (bomb.time >= bomb.fuse) {
        state.bombs.splice(i, 1);
        explodeBomb(bomb);
      }
    }
  }

  function updateExplosions(dt) {
    for (let i = state.explosions.length - 1; i >= 0; i -= 1) {
      state.explosions[i].life -= dt;
      if (state.explosions[i].life <= 0) {
        state.explosions.splice(i, 1);
      }
    }
  }

  function drawBombs() {
    for (let i = 0; i < state.bombs.length; i += 1) {
      const bomb = state.bombs[i];
      const fuseAlpha = 0.5 + 0.5 * Math.sin(bomb.phase * 2);
      if (!bomb.landed) {
        ctx.save();
        ctx.globalAlpha = 0.28;
        ctx.strokeStyle = '#ffd8a0';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(bomb.targetX, groundY - 2, 26, 7, 0, 0, TAU);
        ctx.stroke();
        ctx.restore();
      }
      ctx.save();
      ctx.translate(bomb.x, bomb.y - 4);
      ctx.fillStyle = '#3a3038';
      ctx.strokeStyle = '#1e191e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ff8a3d';
      ctx.globalAlpha = 0.55 + fuseAlpha * 0.45;
      ctx.beginPath();
      ctx.arc(9, -10, 3.5 + fuseAlpha * 2, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#ffb347';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(5, -9);
      ctx.quadraticCurveTo(10, -16, 14, -17);
      ctx.stroke();
      if (bomb.landed) {
        ctx.strokeStyle = 'rgba(255,90,61,' + (0.25 + fuseAlpha * 0.5) + ')';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 20 + fuseAlpha * 8, 0, TAU);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawExplosions() {
    for (let i = 0; i < state.explosions.length; i += 1) {
      const explosion = state.explosions[i];
      const t = 1 - explosion.life / explosion.maxLife;
      const radius = 24 + t * 78;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - t) * 0.85;
      const gradient = ctx.createRadialGradient(explosion.x, explosion.y - 16, 4, explosion.x, explosion.y - 16, radius);
      gradient.addColorStop(0, '#fff5b8');
      gradient.addColorStop(0.4, '#ffb347');
      gradient.addColorStop(1, 'rgba(226,46,45,0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(explosion.x, explosion.y - 16, radius, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,180,80,0.8)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(explosion.x, explosion.y, radius * 0.8, radius * 0.24, 0, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawFireCharge(x, y, phase) {
    const pulse = 0.5 + 0.5 * Math.abs(Math.sin(phase * 8));
    ctx.save();
    ctx.globalAlpha = 0.35 + pulse * 0.45;
    const gradient = ctx.createRadialGradient(x, y, 1, x, y, 15);
    gradient.addColorStop(0, '#fff3b0');
    gradient.addColorStop(0.45, '#ffb347');
    gradient.addColorStop(1, 'rgba(226,46,45,0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, 15, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function drawFireballs() {
    for (let i = 0; i < state.fireballs.length; i += 1) {
      const fireball = state.fireballs[i];
      const flicker = Math.sin(fireball.phase * 2) * 2;
      ctx.save();
      ctx.translate(fireball.x, fireball.y);
      ctx.globalAlpha = 0.45;
      ctx.fillStyle = '#ff8a3d';
      ctx.beginPath();
      ctx.ellipse(13 + flicker, 1, 15, 6, 0, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 0.75;
      ctx.fillStyle = '#ff5a3d';
      ctx.beginPath();
      ctx.ellipse(7, 0, 10, 5, 0, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 13);
      glow.addColorStop(0, '#fff7c2');
      glow.addColorStop(0.45, '#ffc24a');
      glow.addColorStop(1, '#f04b35');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawProjectiles() {
    for (let i = 0; i < state.projectiles.length; i += 1) {
      const projectile = state.projectiles[i];
      ctx.save();
      ctx.translate(projectile.x, projectile.y);
      ctx.rotate(Math.sin(projectile.phase) * 0.35);
      if (projectile.type === 'bubble') {
        ctx.fillStyle = 'rgba(210,250,255,0.65)';
        ctx.strokeStyle = 'rgba(160,235,248,0.95)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, TAU);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#f2ffff';
        ctx.beginPath();
        ctx.arc(-2.5, -2.5, 2, 0, TAU);
        ctx.fill();
      } else {
        ctx.fillStyle = '#ffe08a';
        ctx.strokeStyle = '#7a5a2a';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 8, 4, 0.2, 0, TAU);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#7a5a2a';
        ctx.beginPath();
        ctx.moveTo(-7, 1);
        ctx.lineTo(5, -1);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawBossAttackHealth() {
    const boss = state.boss;
    if (!boss || !state.settings.attack) {
      return;
    }
    const hits = boss.attackHits || 0;
    const remaining = Math.max(0, 3 - hits);
    ctx.save();
    ctx.translate(boss.x, groundY - boss.h - 16);
    for (let i = 0; i < 3; i += 1) {
      ctx.fillStyle = i < remaining ? '#ffd352' : 'rgba(44,37,64,0.18)';
      ctx.strokeStyle = 'rgba(44,37,64,0.65)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc((i - 1) * 12, 0, 4.2, 0, TAU);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function landKoala() {
    koala.y = groundY;
    koala.vy = 0;
    koala.onGround = true;
    koala.coyote = coyoteLimit();
    koala.squash = 0.82;
    Sound.land();
    spawnDust(koala.x - 10, groundY, 5, state.levelCache.dust, 0.9);
    spawnDust(koala.x + 14, groundY, 3, state.levelCache.dust, 0.7);
  }

  function updateKoala(dt) {
    const level = state.levelCache;

    if (state.hoverCooldown > 0) {
      state.hoverCooldown = Math.max(0, state.hoverCooldown - dt);
    }

    if (koala.jumpBuffer > 0) {
      koala.jumpBuffer -= dt;
      if (koala.onGround || koala.coyote > 0) {
        performJump();
      }
    }

    if (koala.onGround) {
      koala.coyote = coyoteLimit();
      state.hoverTime = 0;
    } else {
      koala.coyote = Math.max(0, koala.coyote - dt);
      let gravity = koala.vy < 0
        ? (koala.jumpHeld ? GRAVITY_HELD : GRAVITY_RELEASED)
        : FALL_GRAVITY;
      if (level.physics === 'water') {
        gravity *= 0.85;
      }
      if (koala.vy >= 0 && state.animal === 'platypus' && koala.jumpHeld) {
        gravity *= 0.85;
      }
      if (koala.vy >= 0 && state.animal === 'kookaburra' && koala.jumpHeld && state.hoverTime <= 0 && state.hoverCooldown <= 0) {
        state.hoverTime = 0.2;
        state.hoverCooldown = 4;
      }
      if (state.hoverTime > 0) {
        state.hoverTime = Math.max(0, state.hoverTime - dt);
        gravity = 0;
      }
      koala.vy += gravity * dt;
      koala.y += koala.vy * dt;
      if (koala.y >= groundY) {
        landKoala();
      }
    }

    koala.squash += (1 - koala.squash) * Math.min(1, dt * 13);
    koala.run += dt * (4.8 + state.speed * 0.012);
    koala.blinkTimer -= dt;
    if (koala.blinkTimer <= 0) {
      koala.blink = 0.13;
      koala.blinkTimer = randomRange(2.1, 4.8);
    }
    koala.blink = Math.max(0, koala.blink - dt);
    koala.hurt = Math.max(0, koala.hurt - dt);

    if (koala.onGround && state.mode === 'playing') {
      koala.dustTimer -= dt;
      if (koala.dustTimer <= 0) {
        koala.dustTimer = randomRange(0.08, 0.13);
        spawnDust(koala.x - 20, groundY - 1, 1, level.dust, 0.5);
      }
    }
  }

  function spawnHazards() {
    const level = state.levelCache;
    const progress = clamp(state.distance / levelGoal(level), 0, 1);
    const size = HAZARD_SIZE[level.hazard] || HAZARD_SIZE.kangaroo;
    let maxGroup = 1;
    if (progress >= level.group3At) {
      maxGroup = level.hazard === 'kangaroo' ? 3 : 2;
    } else if (progress >= level.group2At) {
      maxGroup = 2;
    }

    const roll = randomSource();
    let count = 1;
    if (maxGroup === 3) {
      count = roll < 0.34 ? 3 : roll < 0.72 ? 2 : 1;
    } else if (maxGroup === 2) {
      count = roll < 0.44 ? 2 : 1;
    }

    const firstScale = level.hazardScale * runRange(0.93, 1.08);
    const spacing = runRange(60, 74);
    const firstX = viewWidth + 110 + (size.w * firstScale) / 2;

    for (let i = 0; i < count; i += 1) {
      const scale = level.hazardScale * runRange(0.93, 1.08);
      state.obstacles.push({
        type: level.hazard,
        x: firstX + i * spacing,
        y: groundY,
        w: size.w * scale,
        h: size.h * scale,
        scale: scale,
        phase: randomSource() * TAU,
        variant: Math.floor(randomSource() * 3),
        fireAtX: koala.x + runRange(150, Math.max(220, (viewWidth - koala.x) * 0.8)),
        fireDone: false,
        scored: false,
        nearMissed: false
      });
    }

    const intervalStart = lerp(level.spawnStart[0], level.spawnEnd[0], progress);
    const intervalEnd = lerp(level.spawnStart[1], level.spawnEnd[1], progress);
    const tightening = Math.max(0.6, 1 - level.cycle * 0.04);
    state.obstacleTimer = runRange(intervalStart, intervalEnd) * tightening;
  }

  function spawnLeaves() {
    const level = state.levelCache;
    const count = 5 + Math.floor(randomSource() * 3);
    const spacing = 24;
    const baseX = viewWidth + 80;
    const baseY = groundY - runRange(34, 64);
    const arc = runRange(6, 18);
    for (let i = 0; i < count; i += 1) {
      const offset = (i - (count - 1) / 2) / Math.max(1, count - 1);
      state.leafSpawned += 1;
      const golden = state.animal === 'quokka' && state.leafSpawned % 12 === 0;
      state.leafItems.push({
        x: baseX + i * spacing,
        y: baseY - Math.sin((offset + 0.5) * Math.PI) * arc,
        phase: Math.random() * TAU,
        golden: golden,
        collected: false
      });
      state.levelLeafTotal += 1;
    }
    state.leafTimer = runRange(1.5, 2.4);
  }

  function collectLeaf(leaf) {
    leaf.collected = true;
    state.leaves += 1;
    state.runLeaves += 1;
    state.levelLeaves += 1;
    addWallet(1);
    state.leafStreak += 1;
    state.leafPeak = Math.max(state.leafPeak, state.leafStreak);
    state.leafMultiplier = 1;
    const points = 1;
    const kind = collectibleType();
    state.score += points;
    state.popups.push({
      x: leaf.x,
      y: leaf.y - 10,
      text: '+' + points,
      life: 0.8,
      maxLife: 0.8,
      size: leaf.golden ? 20 : 15,
      color: leaf.golden ? '#ffe27a' : kind === 'bubble' ? '#c9f5ff' : kind === 'shell' ? '#ffe6c2' : '#c9f0a8'
    });
    spawnSparkles(leaf.x, leaf.y, leaf.golden ? 8 : 4, leaf.golden ? '#ffe27a' : kind === 'bubble' ? '#aeefff' : kind === 'shell' ? '#ffe2b8' : '#b7e59a');
    if (Sound && state.time - state.lastPointSound > 0.05) {
      if (kind === 'bubble' && Sound.bubble) {
        Sound.bubble(state.leafStreak, leaf.golden);
      } else if (kind === 'shell' && Sound.shell) {
        Sound.shell(state.leafStreak, leaf.golden);
      } else if (Sound.leaf) {
        Sound.leaf(state.leafStreak, leaf.golden);
      } else if (Sound.point) {
        Sound.point();
      }
      state.lastPointSound = state.time;
    }
    if (state.leaves % 25 === 0 && state.hearts < 3) {
      state.hearts += 1;
      renderHearts();
      if (Sound.heart) {
        Sound.heart();
      }
      showBanner(kind === 'bubble' ? 'Sea snack' : 'Trail snack', 'HEART RESTORED', 'gold', 1200);
    }
    updateHud(false);
  }

  function updateLeaves(dt) {
    const magnet = state.animal === 'koala' ? 70 : 40;
    for (let i = state.leafItems.length - 1; i >= 0; i -= 1) {
      const leaf = state.leafItems[i];
      leaf.x -= state.speed * dt * 1.02;
      leaf.phase += dt * 2;
      const dx = leaf.x - koala.x;
      const dy = leaf.y - (koala.y - 42);
      if (!leaf.collected && Math.abs(dx) < magnet && Math.abs(dy) < magnet + 18) {
        collectLeaf(leaf);
      }
      if (leaf.collected || leaf.x < -40) {
        state.leafItems.splice(i, 1);
      }
    }
  }

  function drawLeaves() {
    const kind = collectibleType();
    for (let i = 0; i < state.leafItems.length; i += 1) {
      const leaf = state.leafItems[i];
      const flutter = Math.sin(leaf.phase * 3) * 0.4;
      const gold = leaf.golden;
      ctx.save();
      ctx.translate(leaf.x, leaf.y + Math.sin(leaf.phase * 2) * 4);
      if (kind === 'bubble') {
        const radius = gold ? 11 : 8;
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = gold ? 'rgba(255,224,120,0.38)' : 'rgba(196,246,255,0.34)';
        ctx.strokeStyle = gold ? 'rgba(255,205,76,0.9)' : 'rgba(164,232,248,0.9)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, TAU);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = gold ? '#fff3bf' : '#eafdff';
        ctx.beginPath();
        ctx.arc(-radius * 0.3, -radius * 0.35, radius * 0.24, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = 1;
      } else if (kind === 'shell') {
        ctx.rotate(flutter * 0.6);
        ctx.fillStyle = gold ? '#ffd75e' : '#f6d9b8';
        ctx.strokeStyle = gold ? '#b98b2f' : '#a97c58';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, 7);
        ctx.quadraticCurveTo(-10, 0, 0, -9);
        ctx.quadraticCurveTo(10, 0, 0, 7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, 5);
        ctx.lineTo(-4, -4);
        ctx.moveTo(0, 5);
        ctx.lineTo(0, -6);
        ctx.moveTo(0, 5);
        ctx.lineTo(4, -4);
        ctx.stroke();
      } else if (kind === 'grass') {
        ctx.strokeStyle = gold ? '#b98b2f' : '#4f8d45';
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        for (let blade = 0; blade < 4; blade += 1) {
          ctx.beginPath();
          ctx.moveTo(-9 + blade * 6, 7);
          ctx.quadraticCurveTo(-6 + blade * 6, -4, -2 + blade * 6, -10);
          ctx.stroke();
        }
        ctx.fillStyle = gold ? '#ffd75e' : '#8fce7f';
        ctx.beginPath();
        ctx.ellipse(3, -1, 9, 3, 0.3, 0, TAU);
        ctx.fill();
      } else if (kind === 'ant') {
        ctx.fillStyle = gold ? '#ffd75e' : '#3d2e2a';
        ctx.strokeStyle = gold ? '#b98b2f' : '#1f1714';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(-5, 1, 3.4, 0, TAU);
        ctx.arc(0, -1, 2.7, 0, TAU);
        ctx.arc(5, -3, 2.2, 0, TAU);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = gold ? '#b98b2f' : '#1f1714';
        for (let leg = 0; leg < 3; leg += 1) {
          ctx.beginPath();
          ctx.moveTo(-1 + leg * 3, 0);
          ctx.lineTo(-5 + leg * 4, 6);
          ctx.stroke();
        }
      } else if (kind === 'berry') {
        ctx.fillStyle = gold ? '#ffd75e' : '#c94f6d';
        ctx.strokeStyle = gold ? '#b98b2f' : '#7a2d44';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(0, 1, 7.5, 0, TAU);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = gold ? '#fff3bf' : '#f5a8b8';
        ctx.beginPath();
        ctx.arc(-2, -2, 2.4, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = '#4f7c45';
        ctx.beginPath();
        ctx.moveTo(0, -6);
        ctx.quadraticCurveTo(5, -12, 9, -9);
        ctx.stroke();
      } else if (kind === 'feather') {
        ctx.rotate(flutter + 0.35);
        ctx.fillStyle = gold ? '#ffd75e' : '#e8dcc2';
        ctx.strokeStyle = gold ? '#b98b2f' : '#8f7c62';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(0, 8);
        ctx.quadraticCurveTo(-9, -2, 0, -11);
        ctx.quadraticCurveTo(9, -2, 0, 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, 7);
        ctx.lineTo(0, -10);
        ctx.stroke();
      } else if (kind === 'seed') {
        ctx.rotate(flutter * 0.5);
        ctx.fillStyle = gold ? '#ffd75e' : '#c99a5b';
        ctx.strokeStyle = gold ? '#b98b2f' : '#7a5a35';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.ellipse(0, 0, 5.5, 9, 0.25, 0, TAU);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-3, -5);
        ctx.lineTo(3, 4);
        ctx.stroke();
      } else if (kind === 'flower') {
        const petal = gold ? '#ffd75e' : '#f6a6c1';
        ctx.fillStyle = petal;
        ctx.strokeStyle = gold ? '#b98b2f' : '#a95d78';
        ctx.lineWidth = 1;
        for (let p = 0; p < 5; p += 1) {
          const a = p * (TAU / 5);
          ctx.beginPath();
          ctx.ellipse(Math.cos(a) * 5, Math.sin(a) * 5, 4, 2.6, a, 0, TAU);
          ctx.fill();
          ctx.stroke();
        }
        ctx.fillStyle = gold ? '#fff3bf' : '#ffe28a';
        ctx.beginPath();
        ctx.arc(0, 0, 3, 0, TAU);
        ctx.fill();
      } else {
        ctx.rotate(flutter);
        ctx.fillStyle = gold ? '#ffd75e' : '#8fce7f';
        ctx.strokeStyle = gold ? '#b98b2f' : '#4f7c45';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(0, 0, 9, 4.4, 0.2, 0, TAU);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-8, 1);
        ctx.lineTo(6, -1);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function updateObstacles(dt) {
    const speed = state.speed;
    for (let i = state.obstacles.length - 1; i >= 0; i -= 1) {
      const obstacle = state.obstacles[i];
      obstacle.x -= speed * dt;
      obstacle.phase += dt * (5.2 + speed * 0.011);
      if (!obstacle.fireDone && obstacle.x <= obstacle.fireAtX && obstacle.x > koala.x + 70) {
        const normalFireballs = state.fireballs.filter(function (fireball) {
          return fireball.source === 'enemy';
        }).length;
        const normalBombs = state.bombs.filter(function (bomb) {
          return bomb.source === 'enemy';
        }).length;
        const canExplode = state.level > 5;
        if (canExplode && normalBombs < 1 && randomSource() < 0.45) {
          spawnBomb(obstacle.x - obstacle.w * 0.32, 'enemy');
        } else {
          const maxFireballs = state.level > 3 ? 4 : 2;
          const volley = state.level > 3 ? 2 : 1;
          for (let shot = 0; shot < volley && normalFireballs + shot < maxFireballs; shot += 1) {
            spawnFireball(obstacle.x - obstacle.w * 0.32, groundY - 28 - shot * 18, -(360 + state.speed * 0.35), 'enemy');
          }
        }
        obstacle.fireDone = true;
      }

      if (!obstacle.nearMissed && Math.abs(obstacle.x - koala.x) < 34 && !koala.onGround) {
        const clearance = groundY - koala.y - obstacle.h;
        if (clearance >= 0 && clearance < 18) {
          obstacle.nearMissed = true;
          const bonus = 15 + 2 * Math.min(10, state.levelCache.cycle);
          state.score += bonus;
          state.popups.push({
            x: obstacle.x,
            y: groundY - obstacle.h - 42,
            text: 'Close! +' + bonus,
            life: 1.1,
            maxLife: 1.1,
            size: 16,
            color: '#ffd8a0'
          });
        }
      }

      if (!obstacle.scored && obstacle.x + obstacle.w / 2 < koala.x - 34) {
        obstacle.scored = true;
        awardHazard(obstacle);
      }

      if (obstacle.x + obstacle.w / 2 < -90) {
        state.obstacles.splice(i, 1);
      }
    }
  }

  function awardHazard(obstacle) {
    const points = 10 + 2 * Math.min(10, state.levelCache.cycle);
    state.score += points;
    state.levelKangaroos += 1;
    state.runKangaroos += 1;
    state.popups.push({
      x: obstacle.x,
      y: groundY - obstacle.h - 16,
      text: '+' + points,
      life: 0.9,
      maxLife: 0.9,
      size: 18,
      color: '#fff4cd'
    });
    spawnSparkles(obstacle.x, groundY - obstacle.h - 6, 5, '#ffe49a');
    if (state.time - state.lastPointSound > 0.08) {
      Sound.point();
      state.lastPointSound = state.time;
    }
    updateHud(false);
  }

  function obstaclesColliding() {
    const kx = koala.x - 22;
    const ky = koala.y - 75;
    const kw = 44;
    const kh = 70;
    for (let i = 0; i < state.obstacles.length; i += 1) {
      const obstacle = state.obstacles[i];
      const ox = obstacle.x - obstacle.w * 0.31;
      const oy = groundY - obstacle.h * 0.78;
      const ow = obstacle.w * 0.62;
      const oh = obstacle.h * 0.7;
      if (kx < ox + ow && kx + kw > ox && ky < oy + oh && ky + kh > oy) {
        return i;
      }
    }
    return -1;
  }

  function bossOverlappingHorizontally() {
    const boss = state.boss;
    if (!boss) {
      return false;
    }
    const kx = koala.x - 22;
    const kw = 44;
    const bx = boss.x - boss.w * 0.37;
    const bw = boss.w * 0.74;
    return kx < bx + bw && kx + kw > bx;
  }

  function bossClearedByJump() {
    const boss = state.boss;
    if (!boss) {
      return false;
    }
    const koalaBottom = koala.y - 5;
    const bossTop = groundY - boss.h * 0.86;
    return koalaBottom <= bossTop;
  }

  function loseHeart(source) {
    if (state.invincible > 0 || state.mode !== 'playing') {
      return;
    }

    if (state.animal === 'echidna' && !state.shieldUsed) {
      state.shieldUsed = true;
      state.invincible = 1.4;
      koala.hurt = 0.4;
      state.shake = reduceMotion ? 0 : 8;
      spawnSparkles(koala.x + 4, koala.y - 54, 14, '#f3d9a8');
      state.popups.push({
        x: koala.x + 15,
        y: koala.y - 100,
        text: 'Spikes!',
        life: 1.0,
        maxLife: 1.0,
        size: 20,
        color: '#ffe9c9'
      });
      Sound.point();
      announce('Spike Guard saved you once this level.');
      return;
    }

    state.hearts -= 1;
    state.levelHits += 1;
    state.runHits += 1;
    state.leafStreak = 0;
    state.leafMultiplier = 1;
    state.invincible = 1.9;
    state.shake = reduceMotion ? 0 : 15;
    state.gameOverReason = source;
    koala.hurt = 0.55;
    koala.vy = -430;
    koala.onGround = false;
    koala.squash = 0.8;
    renderHearts();
    Sound.hit();
    flashScreen();
    spawnSparkles(koala.x + 4, koala.y - 54, 14, '#ffb26b');
    spawnSparkles(koala.x + 4, koala.y - 54, 8, '#ff6b62');
    state.popups.push({
      x: koala.x + 15,
      y: koala.y - 100,
      text: 'Ouch!',
      life: 1.0,
      maxLife: 1.0,
      size: 22,
      color: '#ffe9c9'
    });

    if (state.hearts <= 0) {
      state.mode = 'dying';
      state.pendingEnd = 'gameOver';
      state.endTimer = 1.0;
      state.boss = null;
      koala.vy = -520;
      Sound.stopMusic();
      Sound.setBoss(false);
      announce('Oh no, no hearts left.');
    } else {
      announce(state.hearts + ' lives left.');
    }
  }

  function beginBossWarning() {
    if (state.phase !== 'trail') {
      return;
    }
    const level = state.levelCache;
    const boss = bossForLevel(level);
    state.bossFought = boss.id;
    if (state.bossMet.indexOf(boss.id) === -1) {
      state.bossMet.push(boss.id);
    }
    if (state.animal === 'wombat' && state.hearts < 3) {
      state.hearts += 1;
      renderHearts();
      showBanner('Boss snack', 'HEART RESTORED', 'gold', 1200);
    }
    state.phase = 'bossWarning';
    state.warningTimer = 1.7;
    state.distance = levelGoal(level);
    state.boss = null;
    state.obstacles.length = 0;
    state.fireballs.length = 0;
    state.bombs.length = 0;
    state.explosions.length = 0;
    state.obstacleTimer = Infinity;
    state.leafTimer = Infinity;
    state.bossRound = 1;
    state.bossPhasesRemaining = level.cycle >= 5 ? 3 : level.cycle >= 2 ? 2 : 1;
    trailEl.classList.add('is-boss');
    Sound.setBoss(true);
    if (Sound.bossHorn) {
      Sound.bossHorn(boss.id);
    }
    showBanner('Boss challenge', boss.name.toUpperCase(), 'danger', 1900);
    flashScreen();
    announce('Boss challenge. ' + boss.name + '. Get ready to jump.');
  }

  function createBoss() {
    const level = state.levelCache;
    const definition = bossForLevel(level);
    const width = definition.width * level.bossScale;
    const height = definition.height * level.bossScale;
    const windup = Math.max(0.16, definition.windup - level.cycle * 0.012) * (state.animal === 'tasmanian-devil' ? 1.3 : 1);
    state.phase = 'boss';
    state.boss = {
      bossId: definition.id,
      name: definition.name,
      pattern: definition.pattern,
      x: viewWidth + width / 2 + 40,
      y: groundY,
      w: width,
      h: height,
      scale: width / definition.width,
      targetX: koala.x + (isPortrait ? viewWidth * 0.48 : Math.min(viewWidth * 0.4, 540)),
      mode: 'enter',
      timer: 0,
      hit: false,
      checked: false,
      stepPhase: 0,
      windup: windup,
      charge: (definition.charge + level.cycle * 6) * 0.85,
      attackHits: 0,
      attackFlash: 0,
      fireTimer: runRange(0.8, 1.1),
      bombTimer: state.level > 5 ? runRange(2.0, 3.0) : Infinity
    };
    state.warningTimer = 0;
    state.shake = reduceMotion ? 0 : 11;
    Sound.roar();
    flashScreen();
    announce(definition.name + ' incoming. Jump over it!');
  }

  function spawnBoss() {
    createBoss();
  }

  function spawnBossRetry() {
    createBoss();
    state.retryTimer = 0;
    Sound.setBoss(true);
    Sound.roar();
    flashScreen();
  }

  function bossPassed() {
    const level = state.levelCache;
    const boss = state.boss;
    if (!boss) {
      return;
    }

    state.boss = null;
    if (boss.hit) {
      if (state.mode === 'playing' && state.hearts > 0) {
        state.phase = 'bossRetry';
        state.retryTimer = 1.75;
        state.bossRound += 1;
        trailEl.classList.add('is-boss');
        showBanner(boss.name + ' is back!', 'ROUND ' + state.bossRound, 'danger', 1650);
        announce(boss.name + ' is coming back for round ' + state.bossRound + '.');
      }
      return;
    }

    if (state.bossPhasesRemaining > 1) {
      state.bossPhasesRemaining -= 1;
      state.bossRound += 1;
      state.phase = 'bossRetry';
      state.retryTimer = 1.1;
      trailEl.classList.add('is-boss');
      showBanner('Again!', 'ROUND ' + state.bossRound, 'danger', 1200);
      announce(boss.name + ' is coming back for round ' + state.bossRound + '.');
      Sound.setBoss(true);
      return;
    }

    state.phase = 'cleared';
    recordSceneStars(level, state.hearts, state.levelHits, state.levelLeaves, state.levelLeafTotal);
    state.distance = levelGoal(level);
    state.levelsCompleted += 1;
    let bonus = 300 + 100 * level.cycle + state.hearts * 40;
    if (state.bossRound === 1) {
      bonus += 100;
    }
    if (state.levelHits === 0) {
      bonus += 200;
    }
    if (state.levelLeafTotal > 0 && state.levelLeaves >= state.levelLeafTotal) {
      bonus += 150;
    }
    if (state.levelsCompleted % 5 === 0) {
      bonus += 500;
    }
    state.score += bonus;
    startCelebration();
  }

  function updateBoss(dt) {
    const boss = state.boss;
    if (!boss) {
      return;
    }
    const level = state.levelCache;
    const patternBoost = boss.pattern === 'lunge' ? 1.15 : boss.pattern === 'feint' ? 1.06 : boss.pattern === 'hop' ? 0.96 : 1;

    if (boss.mode === 'enter') {
      boss.x -= state.speed * dt;
      if (boss.x <= boss.targetX) {
        boss.x = boss.targetX;
        boss.mode = 'roar';
        boss.timer = 0.95;
        state.shake = reduceMotion ? 0 : 7;
        Sound.roar();
      }
    } else if (boss.mode === 'roar') {
      boss.timer -= dt;
      boss.stepPhase += dt * 6;
      if (!reduceMotion) {
        state.shake = Math.max(state.shake, 2.4);
      }
      if (boss.timer <= 0) {
        boss.mode = 'windup';
        boss.timer = boss.windup;
        flashScreen();
        if (state.bossRound === 1) {
          showBanner('Here it comes!', 'JUMP!', '', 900);
        }
      }
    } else if (boss.mode === 'windup') {
      boss.timer -= dt;
      boss.stepPhase += dt * 9;
      if (!reduceMotion) {
        state.shake = Math.max(state.shake, 3.2);
      }
      if (boss.timer <= 0) {
        boss.mode = 'charge';
        flashScreen();
      }
    } else if (boss.mode === 'charge') {
      boss.x -= (state.speed + boss.charge * patternBoost) * dt;
      boss.stepPhase += dt * 13;
      if (Math.random() < dt * 18) {
        spawnDust(boss.x - boss.w * 0.45, groundY - 2, 1, level.dust, 1.1);
      }
    }

    if (boss.mode !== 'enter') {
      boss.fireTimer -= dt;
      if (boss.fireTimer <= 0 && boss.x > koala.x + 90) {
        const volley = state.level > 3 ? 2 : 1;
        for (let shot = 0; shot < volley; shot += 1) {
          spawnFireball(boss.x - boss.w * 0.42, groundY - 30 - shot * 18, -(380 + state.speed * 0.35), 'boss');
        }
        boss.fireTimer = level.cycle === 0 ? Infinity : Math.max(1.3, runRange(1.8, 2.8) - Math.min(1.0, level.cycle * 0.1));
      }
    }

    if (boss.mode !== 'enter' && state.level > 5) {
      boss.bombTimer -= dt;
      if (boss.bombTimer <= 0) {
        const bossBombs = state.bombs.filter(function (bomb) {
          return bomb.source === 'boss';
        }).length;
        if (bossBombs < 2) {
          spawnBomb(boss.x - boss.w * 0.32, 'boss');
        }
        boss.bombTimer = runRange(3.0, 4.5);
      }
    }

    if (boss.mode === 'charge' && !boss.checked && bossOverlappingHorizontally()) {
      boss.checked = true;
      if (!bossClearedByJump()) {
        boss.hit = true;
        loseHeart('boss');
        state.shake = reduceMotion ? 0 : 20;
        spawnSparkles(boss.x, groundY - boss.h * 0.55, 12, '#ffb26b');
      }
    }

    if (boss.x + boss.w / 2 < koala.x - 44) {
      bossPassed();
    }
  }

  function startCelebration() {
    const level = state.levelCache;
    state.mode = 'celebrating';
    updateAttackUI();
    state.pendingEnd = 'level';
    state.endTimer = 2.0;
    state.confettiTimer = 0;
    state.shake = 0;
    state.boss = null;
    state.obstacles.length = 0;
    state.leafItems.length = 0;
    koala.y = groundY;
    koala.vy = 0;
    koala.onGround = true;
    koala.hurt = 0;
    releaseWakeLock();
    Sound.setBoss(false);
    Sound.stopMusic();
    Sound.fanfare();
    spawnConfetti(state.levelsCompleted % 5 === 0 ? 90 : 56);
    const bannerTitle = state.levelsCompleted % 5 === 0 ? 'CYCLE COMPLETE!' : 'LEVEL CLEARED!';
    showBanner('Level ' + state.level, bannerTitle, 'gold', 1650);
    updateHud(true);
    announce('Level ' + state.level + ' cleared. ' + (state.levelsCompleted % 5 === 0 ? 'Cycle complete. ' : '') + 'Keep going.');
  }

  function updateGame(dt) {
    const level = state.levelCache;
    const goal = levelGoal(level);
    let progress = clamp(state.distance / goal, 0, 1);

    if (state.phase === 'trail') {
      state.speed = levelSpeed(level, progress);
      state.distance += state.speed * dt;
      state.scroll += state.speed * dt;

      if (state.distance >= goal) {
        state.distance = goal;
        if (state.obstacles.length === 0) {
          beginBossWarning();
        }
      } else if (progress < 0.955) {
        state.obstacleTimer -= dt;
        if (state.obstacleTimer <= 0) {
          spawnHazards();
        }
        state.leafTimer -= dt;
        if (state.leafTimer <= 0) {
          spawnLeaves();
        }
      }
    } else if (state.phase === 'bossWarning') {
      state.speed = levelSpeed(level, 1);
      state.scroll += state.speed * dt;
      state.warningTimer -= dt;
      if (state.warningTimer <= 0) {
        spawnBoss();
      }
    } else if (state.phase === 'boss') {
      state.speed = levelSpeed(level, 1);
      state.scroll += state.speed * dt;
    } else if (state.phase === 'bossRetry') {
      state.speed = levelSpeed(level, 1);
      state.scroll += state.speed * dt;
      state.retryTimer -= dt;
      if (state.retryTimer <= 0) {
        spawnBossRetry();
      }
    }

    updateKoala(dt);
    updateObstacles(dt);
    updateLeaves(dt);
    updateProjectiles(dt);
    updateFireballs(dt);
    updateBombs(dt);
    updateExplosions(dt);
    if (state.attackCooldown > 0) {
      const before = Math.ceil(state.attackCooldown);
      state.attackCooldown = Math.max(0, state.attackCooldown - dt);
      if (state.attackCooldown === 0 || Math.ceil(state.attackCooldown) !== before) {
        updateAttackUI();
      }
    }

    if (state.invincible > 0) {
      state.invincible = Math.max(0, state.invincible - dt);
    }

    if (state.phase === 'boss') {
      updateBoss(dt);
    }

    if (state.mode !== 'playing') {
      return;
    }

    const obstacleIndex = obstaclesColliding();
    if (obstacleIndex >= 0 && state.invincible <= 0) {
      const obstacle = state.obstacles[obstacleIndex];
      state.obstacles.splice(obstacleIndex, 1);
      spawnSparkles(obstacle.x, groundY - obstacle.h * 0.5, 10, '#ffb26b');
      loseHeart('hazard');
    }

    state.shake = Math.max(0, state.shake - dt * 34);
    updateParticles(dt);
    updatePopups(dt);
    updateHud(false);

    if (state.phase === 'trail' && state.distance >= goal && state.obstacles.length === 0) {
      beginBossWarning();
    }
  }

  function updateCelebrating(dt) {
    state.endTimer -= dt;
    state.confettiTimer -= dt;
    koala.y = groundY;
    koala.vy = 0;
    koala.onGround = true;
    updateParticles(dt);
    updatePopups(dt);
    state.shake = Math.max(0, state.shake - dt * 34);
    if (state.confettiTimer <= 0) {
      state.confettiTimer = 0.34;
      spawnConfetti(10);
    }
    if (state.endTimer <= 0) {
      showLevelComplete();
    }
  }

  function updateDying(dt) {
    state.endTimer -= dt;
    koala.vy += FALL_GRAVITY * 0.8 * dt;
    koala.y += koala.vy * dt;
    if (koala.y >= groundY) {
      koala.y = groundY;
      koala.vy = 0;
      koala.onGround = true;
    }
    updateParticles(dt);
    updatePopups(dt);
    state.shake = Math.max(0, state.shake - dt * 30);
    if (state.endTimer <= 0) {
      showGameOver();
    }
  }

  function updateOverlayBackground(dt) {
    updateParticles(dt);
    updatePopups(dt);
    state.shake = Math.max(0, state.shake - dt * 30);
  }

  function spawnDust(x, y, count, color, power) {
    if (reduceMotion) {
      count = Math.min(count, 2);
    }
    for (let i = 0; i < count; i += 1) {
      const life = randomRange(0.32, 0.65);
      state.particles.push({
        type: 'dust',
        x: x + randomRange(-9, 9),
        y: y + randomRange(-3, 1),
        vx: randomRange(-55, 12) - state.speed * 0.06,
        vy: randomRange(-65, -14) * (power || 1),
        gravity: -10,
        drag: 2.2,
        size: randomRange(3, 7) * (power || 1),
        grow: randomRange(12, 26),
        color: color || '#e8a56d',
        life: life,
        maxLife: life
      });
    }
    trimParticles();
  }

  function spawnSparkles(x, y, count, color) {
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * TAU;
      const speed = randomRange(35, 165);
      const life = randomRange(0.35, 0.75);
      state.particles.push({
        type: 'spark',
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 45,
        gravity: 260,
        drag: 0.8,
        rot: Math.random() * TAU,
        vr: randomRange(-6, 6),
        size: randomRange(2.5, 5.5),
        color: color || '#ffe49a',
        life: life,
        maxLife: life
      });
    }
    trimParticles();
  }

  function spawnConfetti(count) {
    const colors = ['#ff6b62', '#ffc34a', '#26b8a6', '#7bcf8b', '#f29c6b', '#fff3d6', '#6cc5e8'];
    const amount = reduceMotion ? Math.ceil(count * 0.3) : count;
    for (let i = 0; i < amount; i += 1) {
      const life = randomRange(1.8, 3.6);
      state.particles.push({
        type: 'confetti',
        x: randomRange(-20, viewWidth + 20),
        y: randomRange(-viewHeight * 0.3, groundY * 0.4),
        vx: randomRange(-80, 80),
        vy: randomRange(30, 140),
        gravity: 180,
        drag: 0.3,
        rot: Math.random() * TAU,
        vr: randomRange(-8, 8),
        w: randomRange(5, 10),
        h: randomRange(8, 16),
        color: colors[Math.floor(Math.random() * colors.length)],
        life: life,
        maxLife: life
      });
    }
    trimParticles();
  }

  function trimParticles() {
    if (state.particles.length > 420) {
      state.particles.splice(0, state.particles.length - 420);
    }
  }

  function updateParticles(dt) {
    for (let i = state.particles.length - 1; i >= 0; i -= 1) {
      const particle = state.particles[i];
      particle.life -= dt;
      if (particle.life <= 0) {
        state.particles.splice(i, 1);
        continue;
      }
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vy += (particle.gravity || 0) * dt;
      if (particle.drag) {
        const damping = Math.max(0, 1 - particle.drag * dt);
        particle.vx *= damping;
        particle.vy *= damping;
      }
      if (particle.grow) {
        particle.size += particle.grow * dt;
      }
      if (particle.rot !== undefined) {
        particle.rot += (particle.vr || 0) * dt;
      }
    }
  }

  function updatePopups(dt) {
    for (let i = state.popups.length - 1; i >= 0; i -= 1) {
      const popup = state.popups[i];
      popup.life -= dt;
      popup.y -= 42 * dt;
      if (popup.life <= 0) {
        state.popups.splice(i, 1);
      }
    }
  }

  function update(dt) {
    state.time += dt;

    if (state.mode === 'title') {
      state.titleScroll += dt * 42;
      updateParticles(dt);
      return;
    }

    if (state.mode === 'playing') {
      updateGame(dt);
    } else if (state.mode === 'paused') {
      return;
    } else if (state.mode === 'dying') {
      updateDying(dt);
    } else if (state.mode === 'celebrating') {
      updateCelebrating(dt);
    } else if (state.mode === 'levelComplete' || state.mode === 'gameOver' || state.mode === 'victory') {
      updateOverlayBackground(dt);
    }
  }

  function drawShadowFor(x, y, width, height, lift) {
    const liftRatio = clamp(lift / 160, 0, 1);
    Art.drawShadow(
      ctx,
      x,
      y + 2,
      width * (0.58 - liftRatio * 0.18),
      height * (0.2 - liftRatio * 0.05),
      0.34 - liftRatio * 0.12
    );
  }

  function drawKoalaCharacter() {
    let pose = 'run';
    if (state.mode === 'celebrating' || state.mode === 'levelComplete' || state.mode === 'victory') {
      pose = 'celebrate';
    } else if (state.mode === 'dying' || state.mode === 'gameOver') {
      pose = 'hurt';
    } else if (!koala.onGround) {
      pose = 'jump';
    } else if (koala.hurt > 0) {
      pose = 'hurt';
    }

    const lift = Math.max(0, groundY - koala.y);
    drawShadowFor(koala.x, groundY, 62 * koala.scale, 20, lift);

    if (state.invincible > 0 && Math.floor(state.invincible * 11) % 2 === 0) {
      ctx.globalAlpha = 0.42;
    }

    ctx.save();
    ctx.translate(koala.x, koala.y);
    ctx.scale(1 + (1 - koala.squash) * 0.42, koala.squash);
    ctx.translate(-koala.x, -koala.y);
    Art.drawHero(ctx, state.animal, {
      x: koala.x,
      y: koala.y,
      scale: koala.scale,
      pose: pose,
      run: koala.run,
      time: state.time,
      vy: koala.vy,
      blink: koala.blink > 0
    });
    drawCosmetic(ctx, koala.x, koala.y, koala.scale);
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function drawBilbyWarning(obstacle, ground) {
    if (state.animal !== 'bilby') {
      return;
    }
    const distance = obstacle.x - koala.x;
    if (distance < 60 || distance > 300) {
      return;
    }
    const pulse = 0.35 + Math.abs(Math.sin(state.time * 6)) * 0.45;
    ctx.save();
    ctx.globalAlpha = pulse * 0.55;
    ctx.strokeStyle = '#ffe9a8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(obstacle.x, ground - 4, obstacle.w * 0.8, 10, 0, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }

  function drawWorld(ground) {
    const level = state.levelCache;
    for (let i = 0; i < state.obstacles.length; i += 1) {
      const obstacle = state.obstacles[i];
      drawBilbyWarning(obstacle, ground);
      if (!obstacle.fireDone && obstacle.x - obstacle.fireAtX < 100 && obstacle.x > koala.x) {
        drawFireCharge(obstacle.x - obstacle.w * 0.25, ground - obstacle.h - 8 + Math.sin(state.time * 8) * 2, state.time);
      }
      drawShadowFor(obstacle.x, ground, obstacle.w, 18, 0);
      Art.drawHazard(ctx, obstacle.type, {
        x: obstacle.x,
        y: ground,
        scale: obstacle.scale,
        phase: obstacle.phase,
        variant: obstacle.variant,
        level: state.levelIndex
      });
    }

    drawLeaves();
    drawProjectiles();
    drawFireballs();
    drawBombs();
    drawExplosions();

    if (state.boss) {
      const boss = state.boss;
      const lift = boss.pattern === 'hop' ? Math.abs(Math.sin(boss.stepPhase)) * 12 : 0;
      drawShadowFor(boss.x, ground, boss.w * 1.05, 25, 0);
      Art.drawBoss(ctx, boss.bossId, {
        x: boss.x,
        y: ground - lift,
        scale: boss.scale,
        level: state.levelIndex,
        time: boss.stepPhase,
        mode: boss.mode,
        pattern: boss.pattern
      });
      drawBossAttackHealth();
      if (boss.fireTimer < 0.55 && boss.mode !== 'enter') {
        drawFireCharge(boss.x - boss.w * 0.42, ground - boss.h * 0.62 + Math.sin(state.time * 8) * 2, state.time);
      }
    }

    drawKoalaCharacter();
    drawParticles();
    drawPopups();
    drawJumpHint();
    drawBossDanger();
  }

  function drawParticles() {
    for (let i = 0; i < state.particles.length; i += 1) {
      const particle = state.particles[i];
      const alpha = clamp(particle.life / particle.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      if (particle.type === 'dust') {
        ctx.fillStyle = particle.color;
        ctx.globalAlpha = alpha * 0.38;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, TAU);
        ctx.fill();
      } else if (particle.type === 'spark') {
        ctx.translate(particle.x, particle.y);
        ctx.rotate(particle.rot);
        ctx.fillStyle = particle.color;
        ctx.beginPath();
        ctx.moveTo(0, -particle.size);
        ctx.quadraticCurveTo(particle.size * 0.25, -particle.size * 0.25, particle.size, 0);
        ctx.quadraticCurveTo(particle.size * 0.25, particle.size * 0.25, 0, particle.size);
        ctx.quadraticCurveTo(-particle.size * 0.25, particle.size * 0.25, -particle.size, 0);
        ctx.quadraticCurveTo(-particle.size * 0.25, -particle.size * 0.25, 0, -particle.size);
        ctx.fill();
      } else if (particle.type === 'confetti') {
        ctx.translate(particle.x, particle.y);
        ctx.rotate(particle.rot);
        ctx.fillStyle = particle.color;
        ctx.fillRect(-particle.w / 2, -particle.h / 2, particle.w, particle.h);
      }
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  function drawPopups() {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < state.popups.length; i += 1) {
      const popup = state.popups[i];
      const alpha = clamp(popup.life / popup.maxLife, 0, 1);
      ctx.globalAlpha = alpha;
      ctx.font = '800 ' + popup.size + 'px "Baloo 2", "Trebuchet MS", sans-serif';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(44,37,64,0.72)';
      ctx.strokeText(popup.text, popup.x, popup.y);
      ctx.fillStyle = popup.color;
      ctx.fillText(popup.text, popup.x, popup.y);
    }
    ctx.restore();
  }

  function drawJumpHint() {
    if (state.mode !== 'playing' || state.hasEverJumped || state.level !== 1 || state.phase !== 'trail' || state.distance > 2600) {
      return;
    }

    const text = coarsePointer || isPortrait ? 'TAP TO JUMP' : 'SPACE TO JUMP';
    const bubbleWidth = isPortrait ? 132 : 148;
    const bubbleX = clamp(koala.x + 18, bubbleWidth / 2 + 12, viewWidth - bubbleWidth / 2 - 12);
    const bubbleY = koala.y - 144 + Math.sin(state.time * 4.2) * 5;

    ctx.save();
    ctx.translate(bubbleX, bubbleY);
    ctx.fillStyle = 'rgba(255,247,225,0.96)';
    ctx.strokeStyle = '#3b314a';
    ctx.lineWidth = 2.4;
    const radius = 10;
    ctx.beginPath();
    ctx.moveTo(-bubbleWidth / 2 + radius, -16);
    ctx.quadraticCurveTo(-bubbleWidth / 2, -16, -bubbleWidth / 2, -16 + radius);
    ctx.lineTo(-bubbleWidth / 2, 16 - radius);
    ctx.quadraticCurveTo(-bubbleWidth / 2, 16, -bubbleWidth / 2 + radius, 16);
    ctx.lineTo(bubbleWidth / 2 - radius, 16);
    ctx.quadraticCurveTo(bubbleWidth / 2, 16, bubbleWidth / 2, 16 - radius);
    ctx.lineTo(bubbleWidth / 2, -16 + radius);
    ctx.quadraticCurveTo(bubbleWidth / 2, -16, bubbleWidth / 2 - radius, -16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-7, 16);
    ctx.lineTo(0, 25);
    ctx.lineTo(7, 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#3b314a';
    ctx.font = '800 13px "Baloo 2", "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, 1);
    ctx.restore();
  }

  function drawBossDanger() {
    if (!state.boss) {
      return;
    }
    const boss = state.boss;
    const charging = boss.mode === 'charge' || boss.mode === 'roar' || boss.mode === 'windup';
    if (!charging) {
      return;
    }
    const pulse = 0.11 + 0.05 * Math.sin(state.time * 10);
    const gradient = ctx.createRadialGradient(
      viewWidth * 0.64,
      viewHeight * 0.48,
      viewHeight * 0.22,
      viewWidth * 0.68,
      viewHeight * 0.5,
      viewWidth * 0.84
    );
    gradient.addColorStop(0, 'rgba(255,78,52,0)');
    gradient.addColorStop(1, 'rgba(226,46,45,' + pulse + ')');
    ctx.save();
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, viewWidth, viewHeight);
    ctx.restore();
  }

  function drawTitleScene(ground) {
    const w = viewWidth;
    const scene = state.titleScene || sceneForLevel(state.animal, 1);
    const heroX = w * (shellIsPortrait ? 0.68 : 0.75);
    const heroScale = shellIsPortrait ? state.titleHeroScale : 1.34;
    const hazardX = w * (shellIsPortrait ? 0.16 : 0.92);
    const hazardScale = shellIsPortrait ? state.titleHazardScale : 0.98;
    const blink = state.time % 4.6 < 0.11;

    drawShadowFor(heroX, ground, 80 * heroScale, 24, 0);
    Art.drawHero(ctx, state.animal, {
      x: heroX,
      y: ground,
      scale: heroScale,
      pose: 'title',
      run: 0,
      time: state.time,
      blink: blink
    });
    drawCosmetic(ctx, heroX, ground, heroScale);

    drawShadowFor(hazardX, ground, 64 * hazardScale, 18, 0);
    Art.drawHazard(ctx, scene.hazard, {
      x: hazardX,
      y: ground,
      scale: hazardScale,
      phase: state.time * 2.3,
      variant: 1,
      level: 0
    });

    ctx.save();
    for (let i = 0; i < 7; i += 1) {
      const life = 0.5 + 0.5 * Math.sin(state.time * 1.4 + i * 1.7);
      const x = w * (0.38 + hashNumber(i * 2.3) * 0.52) + Math.sin(state.time * 0.8 + i) * 12;
      const y = ground * (0.3 + hashNumber(i * 4.1) * 0.38) + Math.cos(state.time + i) * 9;
      ctx.globalAlpha = life * 0.55;
      ctx.fillStyle = i % 2 === 0 ? '#ffe8a0' : '#f5b27b';
      ctx.beginPath();
      ctx.arc(x, y, 2 + hashNumber(i * 5.3) * 2.4, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  function hashNumber(value) {
    const result = Math.sin(value * 127.1 + 311.7) * 43758.5453;
    return result - Math.floor(result);
  }

  function render() {
    ctx.setTransform(dpr * unit, 0, 0, dpr * unit, 0, 0);
    ctx.clearRect(0, 0, viewWidth, viewHeight);

    const titleMode = state.mode === 'title';
    const ground = titleMode
      ? (state.titleGround === null ? groundY : state.titleGround)
      : groundY;
    const scroll = titleMode ? state.titleScroll : state.scroll;
    const scene = titleMode ? (state.titleScene || sceneForLevel(state.animal, 1)) : state.levelCache;
    const shake = state.shake > 0.2 && !reduceMotion ? state.shake : 0;

    Art.drawScene(ctx, scene, viewWidth, viewHeight, ground, state.time, scroll);

    ctx.save();
    if (shake > 0) {
      ctx.translate((Math.random() * 2 - 1) * shake, (Math.random() * 2 - 1) * shake);
    }

    if (titleMode) {
      drawTitleScene(ground);
    } else {
      drawWorld(ground);
    }
    ctx.restore();

    ctx.setTransform(dpr * unit, 0, 0, dpr * unit, 0, 0);
  }

  function monitorQuality(rawDt) {
    if (state.mode !== 'playing') {
      qualityMonitor.frames = 0;
      qualityMonitor.slow = 0;
      return;
    }
    if (qualityMonitor.cooldown > 0) {
      qualityMonitor.cooldown -= rawDt;
      return;
    }
    qualityMonitor.frames += 1;
    if (rawDt > 0.024) {
      qualityMonitor.slow += 1;
    }
    if (qualityMonitor.frames >= 60) {
      if (qualityMonitor.slow >= 28 && renderDprCap > 1.3) {
        renderDprCap = Math.max(1.25, renderDprCap - 0.5);
        resizeCanvas();
        qualityMonitor.cooldown = 3;
      }
      qualityMonitor.frames = 0;
      qualityMonitor.slow = 0;
    }
  }

  function loop(now) {
    const rawDt = (now - lastFrame) / 1000;
    lastFrame = now;
    const dt = Math.min(0.033, Math.max(0, rawDt));
    monitorQuality(rawDt);
    update(dt);
    render();
    window.requestAnimationFrame(loop);
  }

  overlayEl.addEventListener('click', function (event) {
    const target = event.target.closest('[data-action]');
    if (!target) {
      return;
    }
    event.preventDefault();
    Sound.ensure();
    Sound.click();
    if (target.dataset.action === 'select-animal' && target.dataset.animal) {
      selectAnimal(target.dataset.animal);
      return;
    }
    if (target.dataset.action === 'layout' && target.dataset.layout) {
      setLayoutPreference(target.dataset.layout);
      return;
    }
    handleAction(target.dataset.action, target);
  });

  overlayEl.addEventListener('focusin', function (event) {
    if (!event.target) {
      return;
    }
    if (event.target.id === 'player-name') {
      document.body.classList.add('is-name-editing');
      document.body.classList.remove('is-input-editing');
      window.setTimeout(ensureInputVisible, 260);
      window.setTimeout(ensureInputVisible, 620);
    } else if (event.target.id === 'score-name') {
      document.body.classList.add('is-input-editing');
      document.body.classList.remove('is-name-editing');
      window.setTimeout(ensureInputVisible, 260);
      window.setTimeout(ensureInputVisible, 620);
    }
  });

  overlayEl.addEventListener('focusout', function (event) {
    if (!event.target) {
      return;
    }
    if (event.target.id === 'player-name' || event.target.id === 'score-name') {
      window.setTimeout(function () {
        const active = document.activeElement;
        if (active && (active.id === 'player-name' || active.id === 'score-name')) {
          return;
        }
        document.body.classList.remove('is-name-editing');
        document.body.classList.remove('is-input-editing');
        window.scrollTo(0, 0);
        if (state.mode === 'title') {
          applyViewport();
        }
      }, 140);
    }
  });

  overlayEl.addEventListener('keydown', function (event) {
    if (event.target && (event.target.id === 'player-name' || event.target.id === 'score-name') && event.key === 'Enter') {
      event.preventDefault();
      event.target.blur();
    }
  });

  overlayEl.addEventListener('input', function (event) {
    if (event.target && event.target.id === 'player-name') {
      const name = normalizePlayerName(event.target.value);
      event.target.classList.remove('is-invalid');
      if (validPlayerName(name)) {
        writeStorage(NAME_KEY, name);
      } else if (!name) {
        writeStorage(NAME_KEY, '');
      }
    } else if (event.target && event.target.id === 'volume-slider') {
      const value = Math.max(0, Math.min(100, Number(event.target.value) || 0));
      state.settings.volume = value;
      saveSettings();
      applyVolumeSetting();
      updateSettingsUi();
    }
  });

  function unlockAudio() {
    Sound.ensure();
    if (state.mode === 'title' && !Sound.isMusicPlaying()) {
      Sound.startTitle();
    }
  }

  document.addEventListener('pointerdown', unlockAudio, { capture: true, passive: true });
  window.addEventListener('touchend', unlockAudio, { passive: true });

  overlayEl.addEventListener('submit', function (event) {
    if (event.target && event.target.id === 'score-form') {
      event.preventDefault();
      const input = document.getElementById('score-name');
      const name = input ? normalizePlayerName(input.value) : '';
      if (!validPlayerName(name)) {
        const status = document.getElementById('score-status');
        if (status) {
          status.textContent = 'Use a name between 2 and 24 characters without symbols other than spaces.';
        }
        if (input) {
          input.focus();
        }
        return;
      }
      Sound.ensure();
      submitScore(name);
    }
  });

  soundButton.addEventListener('click', function (event) {
    event.stopPropagation();
    toggleSound();
    soundButton.blur();
  });

  pauseButton.addEventListener('click', function (event) {
    event.stopPropagation();
    if (state.mode === 'playing') {
      Sound.ensure();
      Sound.click();
    }
    togglePause();
    pauseButton.blur();
  });

  if (attackButton) {
    attackButton.addEventListener('pointerdown', function (event) {
      event.preventDefault();
      event.stopPropagation();
      Sound.ensure();
      performAttack();
    });
    attackButton.addEventListener('click', function (event) {
      event.preventDefault();
      event.stopPropagation();
      Sound.ensure();
      performAttack();
      attackButton.blur();
    });
  }

  window.addEventListener('keydown', function (event) {
    const code = event.code;
    const targetIsButton = event.target && event.target.tagName === 'BUTTON';
    const jumpKey = code === 'Space' || code === 'ArrowUp' || code === 'KeyW';
    Sound.ensure();
    if (state.mode === 'title' && !Sound.isMusicPlaying()) {
      Sound.startTitle();
    }

    if (jumpKey) {
      if (state.mode === 'playing' && !targetIsButton) {
        event.preventDefault();
        if (!event.repeat) {
          koala.jumpHeld = true;
          requestJump();
        }
      } else if (state.mode !== 'playing' && !targetIsButton) {
        const primary = overlayEl.querySelector('[data-autofocus]') || overlayEl.querySelector('[data-action]');
        if (primary && !overlayEl.classList.contains('is-hidden')) {
          event.preventDefault();
          if (!event.repeat) {
            primary.click();
          }
        }
      }
      return;
    }

    if (code === 'Enter' && state.mode !== 'playing' && !targetIsButton) {
      const primary = overlayEl.querySelector('[data-autofocus]') || overlayEl.querySelector('[data-action]');
      if (primary && !overlayEl.classList.contains('is-hidden')) {
        event.preventDefault();
        primary.click();
      }
      return;
    }

    if (code === 'KeyP' || code === 'Escape') {
      if (state.mode === 'playing' || state.mode === 'paused') {
        event.preventDefault();
        togglePause();
      }
    } else if (code === 'KeyM') {
      event.preventDefault();
      toggleSound();
    }
  });

  window.addEventListener('keyup', function (event) {
    if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') {
      koala.jumpHeld = false;
    }
  });

  window.addEventListener('pointerup', function () {
    koala.jumpHeld = false;
  });

  window.addEventListener('pointercancel', function () {
    koala.jumpHeld = false;
  });

  canvas.addEventListener('pointerdown', function (event) {
    if (state.mode !== 'playing') {
      return;
    }
    event.preventDefault();
    Sound.ensure();
    koala.jumpHeld = true;
    requestJump();
  });

  window.addEventListener('resize', scheduleResize);
  window.addEventListener('pageshow', scheduleResize);

  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', scheduleResize);
    window.visualViewport.addEventListener('scroll', scheduleResize);
  }

  window.addEventListener('orientationchange', function () {
    window.setTimeout(scheduleResize, 260);
  });

  if (window.screen && window.screen.orientation && window.screen.orientation.addEventListener) {
    window.screen.orientation.addEventListener('change', scheduleResize);
  }

  const orientationQuery = window.matchMedia('(orientation: portrait)');
  if (orientationQuery.addEventListener) {
    orientationQuery.addEventListener('change', scheduleResize);
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      releaseWakeLock();
      if (state.mode === 'playing') {
        pauseGame();
      }
    } else if (state.mode === 'playing') {
      requestWakeLock();
    }
  });

  window.addEventListener('pagehide', function () {
    releaseWakeLock();
    if (state.mode === 'playing') {
      pauseGame();
    }
  });

  document.addEventListener('touchmove', function (event) {
    if (event.target && event.target.closest && event.target.closest('.panel')) {
      return;
    }
    event.preventDefault();
  }, { passive: false });

  document.addEventListener('gesturestart', function (event) {
    event.preventDefault();
  }, { passive: false });

  shell.addEventListener('dblclick', function (event) {
    event.preventDefault();
  });

  document.addEventListener('contextmenu', function (event) {
    if (event.target === canvas) {
      event.preventDefault();
    }
  });

  if (new URLSearchParams(window.location.search).has('debug')) {
    window.__koala = {
      state: state,
      koala: koala,
      animals: ANIMALS,
      scenes: SCENES,
      bosses: BOSSES,
      facts: Facts,
      loadLevel: loadLevel,
      beginRun: beginRun,
      showTitle: showTitle,
      showVictory: showVictory,
      showLevelComplete: showLevelComplete,
      showGameOver: showGameOver,
      showLeaderboard: showLeaderboard,
      showTrailMap: showTrailMap,
      showMore: showMore,
      showSettings: showSettings,
      showTutorial: showTutorial,
      showFactBook: showFactBook,
      showWardrobe: showWardrobe,
      startDailyChallenge: startDailyChallenge,
      dailyAnimal: function () {
        return dailyAnimalFor(todayKey());
      },
      addWallet: addWallet,
      setEquipped: function (id) {
        state.equipped = id || '';
        writeStorage(EQUIPPED_KEY, state.equipped);
      },
      buildShareCard: buildShareCard,
      beginBossWarning: beginBossWarning,
      spawnBoss: spawnBoss,
      requestJump: requestJump,
      performAttack: performAttack,
      spawnBomb: spawnBomb,
      spawnFireball: spawnFireball,
      selectAnimal: selectAnimal,
      deviceClass: DEVICE_CLASS,
      shellIsPortrait: function () {
        return shellIsPortrait;
      },
      layoutPreference: function () {
        return layoutPreference;
      },
      resolvedLayout: resolvedLayout,
      setLayoutPreference: setLayoutPreference,
      bossForLevel: bossForLevel,
      levelFor: levelFor,
      clearBoss: function () {
        if (state.boss) {
          state.boss.checked = true;
          state.boss.hit = false;
          bossPassed();
        }
      },
      setHearts: function (value) {
        state.hearts = Math.max(0, Math.min(3, Math.floor(value || 0)));
        renderHearts();
      },
      loseHeart: loseHeart,
      spawnLeaves: spawnLeaves,
      toBoss: function () {
        const level = state.levelCache;
        state.obstacles.length = 0;
        state.distance = levelGoal(level);
        state.phase = 'trail';
        beginBossWarning();
      },
      setLevel: function (value) {
        loadLevel(Math.max(1, Math.floor(value || 1)));
      },
      setScore: function (value) {
        state.score = Math.max(0, Math.floor(value || 0));
        updateHud(true);
      },
      setLevels: function (value) {
        state.levelsCompleted = Math.max(0, Math.floor(value || 0));
        updateHud(true);
      }
    };
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      if (state.mode === 'title') {
        layoutTitleScene();
      }
    });
  }

  applyDeviceClasses();
  applyViewport();
  applyVolumeSetting();
  updateSoundUi();
  showTitle();
  flushQueuedScores();
  lastFrame = performance.now();
  window.requestAnimationFrame(loop);
})();
