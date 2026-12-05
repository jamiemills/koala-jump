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
  const liveRegion = document.getElementById('live-region');

  const Sound = window.GameAudio;
  const Art = window.KoalaArt;

  const DESIGN_HEIGHT = 720;
  const PORTRAIT_WIDTH = 400;
  const TAU = Math.PI * 2;
  const KOALA_WIDTH = 64;
  const KOALA_HEIGHT = 84;
  const KOALA_SCALE = 0.92;
  const JUMP_VELOCITY = 1180;
  const PORTRAIT_JUMP_VELOCITY = 1035;
  const GRAVITY_HELD = 1850;
  const GRAVITY_RELEASED = 2300;
  const FALL_GRAVITY = 1700;
  const COYOTE_TIME = 0.1;
  const JUMP_BUFFER = 0.13;
  const BEST_KEY = 'koala-jump-best';
  const TITLE_THEME_COLOR = '#1b1329';
  const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const LEVELS = [
    {
      name: 'Uluru Sunset',
      shortName: 'Uluru',
      theme: 'uluru',
      themeColor: '#241840',
      accent: '#ffb347',
      dust: '#e8a56d',
      baseSpeed: 340,
      maxSpeed: 525,
      goal: 15000,
      portraitBaseSpeed: 225,
      portraitMaxSpeed: 335,
      portraitGoal: 10200,
      bossScale: 0.92,
      group2At: 0.42,
      group3At: 0.78,
      spawnStart: [2.5, 3.4],
      spawnEnd: [1.8, 2.7],
      kangarooScale: 0.92,
      winLine: 'Bonza jump!',
      clearedLine: 'The little wombat is still seeing stars.'
    },
    {
      name: 'Gum Tree Gully',
      shortName: 'Gum Trees',
      theme: 'forest',
      themeColor: '#67bfe2',
      accent: '#7bcf8b',
      dust: '#c8d79d',
      baseSpeed: 385,
      maxSpeed: 585,
      goal: 19000,
      portraitBaseSpeed: 255,
      portraitMaxSpeed: 370,
      portraitGoal: 12800,
      bossScale: 1.18,
      group2At: 0.3,
      group3At: 0.64,
      spawnStart: [2.2, 3.05],
      spawnEnd: [1.65, 2.5],
      kangarooScale: 0.97,
      winLine: 'Gum-tree-riffic!',
      clearedLine: 'The big bruiser has bounced off into the bushes.'
    },
    {
      name: 'Golden Coast',
      shortName: 'The Coast',
      theme: 'coast',
      themeColor: '#36aadb',
      accent: '#55d2dd',
      dust: '#f2d59c',
      baseSpeed: 430,
      maxSpeed: 650,
      goal: 23500,
      portraitBaseSpeed: 290,
      portraitMaxSpeed: 410,
      portraitGoal: 15200,
      bossScale: 1.52,
      group2At: 0.2,
      group3At: 0.5,
      spawnStart: [2.05, 2.85],
      spawnEnd: [1.55, 2.35],
      kangarooScale: 1.03,
      winLine: 'Unstoppable, mate!',
      clearedLine: 'Even the giant wombat is clapping her paws.'
    }
  ];

  let unit = 1;
  let dpr = 1;
  let renderDprCap = Math.min(window.devicePixelRatio || 1, 2);
  const qualityMonitor = { frames: 0, slow: 0, cooldown: 0 };
  let viewWidth = 1280;
  let viewHeight = 720;
  let groundY = 565;
  let isPortrait = false;
  let lastFrame = performance.now();
  let bannerTimeout = null;
  let lastHudPercent = -1;
  let lastHudScore = -1;
  let lastHudBest = -1;
  let lastHudPhase = '';
  let lastHudTrailLabel = '';

  const state = {
    mode: 'boot',
    levelIndex: 0,
    score: 0,
    best: loadBest(),
    hearts: 3,
    levelStartScore: 0,
    levelKangaroos: 0,
    levelHits: 0,
    runKangaroos: 0,
    runHits: 0,
    distance: 0,
    speed: 0,
    scroll: 0,
    titleScroll: 0,
    titleGround: null,
    titleHeroScale: 1.34,
    titleRooScale: 0.98,
    time: 0,
    phase: 'trail',
    obstacleTimer: 0,
    warningTimer: 0,
    retryTimer: 0,
    bossRound: 1,
    obstacles: [],
    boss: null,
    particles: [],
    popups: [],
    invincible: 0,
    shake: 0,
    pendingEnd: null,
    endTimer: 0,
    confettiTimer: 0,
    gameOverReason: 'kangaroo',
    hasEverJumped: false,
    lastPointSound: 0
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

  function loadBest() {
    try {
      const stored = Number(window.localStorage.getItem(BEST_KEY));
      return Number.isFinite(stored) ? Math.max(0, stored) : 0;
    } catch (error) {
      return 0;
    }
  }

  function saveBest() {
    try {
      window.localStorage.setItem(BEST_KEY, String(state.best));
    } catch (error) {}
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
    return lerp(base, max, Math.pow(clamp(progress, 0, 1), 1.16));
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
    const cssWidth = Math.max(280, shell.clientWidth || window.innerWidth);
    const cssHeight = Math.max(360, shell.clientHeight || window.innerHeight);
    const aspect = cssWidth / cssHeight;
    dpr = Math.min(window.devicePixelRatio || 1, renderDprCap);

    isPortrait = aspect < 1;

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
    levelDotEl.textContent = String(state.levelIndex + 1);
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
    const level = LEVELS[state.levelIndex];
    const goal = levelGoal(level);
    const progress = clamp(state.distance / goal, 0, 1);
    const percent = Math.round(progress * 1000) / 10;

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

    let label = '';
    if (state.phase === 'bossWarning') {
      label = 'Killer wombat incoming!';
    } else if (state.phase === 'boss') {
      label = 'Jump the killer wombat!';
    } else if (state.phase === 'bossRetry') {
      label = 'She is coming back!';
    } else if (state.phase === 'cleared') {
      label = 'Trail cleared!';
    } else if (progress >= 1) {
      label = 'Killer wombat just ahead!';
    } else {
      const metres = Math.max(0, Math.ceil((1 - progress) * 300));
      label = 'Killer wombat in ' + metres + ' m';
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

  function beginRun() {
    state.score = 0;
    state.levelIndex = 0;
    state.runKangaroos = 0;
    state.runHits = 0;
    state.hasEverJumped = false;
    loadLevel(0);
  }

  function loadLevel(index) {
    const level = LEVELS[index];
    state.mode = 'playing';
    state.levelIndex = index;
    state.levelStartScore = state.score;
    state.levelKangaroos = 0;
    state.levelHits = 0;
    state.hearts = 3;
    state.invincible = 0;
    state.shake = 0;
    state.distance = 0;
    state.speed = levelSpeed(level, 0);
    state.scroll = 0;
    state.phase = 'trail';
    state.obstacleTimer = 1.9;
    state.warningTimer = 0;
    state.retryTimer = 0;
    state.bossRound = 1;
    state.obstacles.length = 0;
    state.boss = null;
    state.particles.length = 0;
    state.popups.length = 0;
    state.pendingEnd = null;
    state.endTimer = 0;
    state.confettiTimer = 0;
    state.gameOverReason = 'kangaroo';
    state.lastPointSound = 0;
    resetKoala();

    releaseWakeLock();
    Sound.stopMusic();
    Sound.setBoss(false);
    Sound.startMusic(index);
    requestWakeLock();

    hideOverlay();
    setHudVisible(true);
    renderHearts();
    applyLevelChrome(level);
    lastHudPercent = -1;
    lastHudScore = -1;
    lastHudBest = -1;
    lastHudPhase = '';
    lastHudTrailLabel = '';
    updateHud(true);
    canvas.classList.add('is-playable');

    const levelKicker = 'Level ' + (index + 1);
    showBanner(levelKicker, level.name.toUpperCase(), index === 1 ? 'gold' : '', 1850);
    announce('Level ' + (index + 1) + ', ' + level.name + '. Tap or press space to jump.');
  }

  function retryCurrentLevel() {
    state.score = state.levelStartScore;
    loadLevel(state.levelIndex);
  }

  function nextLevel() {
    if (state.levelIndex < LEVELS.length - 1) {
      loadLevel(state.levelIndex + 1);
    }
  }

  function layoutTitleScene() {
    if (state.mode !== 'title') {
      return;
    }

    if (!isPortrait) {
      state.titleGround = null;
      state.titleHeroScale = 1.34;
      state.titleRooScale = 0.98;
      return;
    }

    const topPanel = overlayEl.querySelector('.title-top');
    const dockPanel = overlayEl.querySelector('.title-dock');
    if (!topPanel || !dockPanel) {
      state.titleGround = viewHeight * 0.68;
      state.titleHeroScale = 1.5;
      state.titleRooScale = 0.95;
      return;
    }

    const shellRect = shell.getBoundingClientRect();
    const topRect = topPanel.getBoundingClientRect();
    const dockRect = dockPanel.getBoundingClientRect();
    const topBottom = (topRect.bottom - shellRect.top) / unit;
    const dockTop = (dockRect.top - shellRect.top) / unit;
    const gap = Math.max(0, dockTop - topBottom);
    const heroHeight = 116;
    const heroScale = clamp((gap - 32) / heroHeight, 0.82, 1.7);

    state.titleHeroScale = heroScale;
    state.titleRooScale = clamp(heroScale * 0.64, 0.7, 1.06);
    state.titleGround = clamp(dockTop - 24 / unit, topBottom + heroHeight * heroScale, viewHeight - 10);
  }

  function showTitle() {
    state.mode = 'title';
    state.levelIndex = 0;
    state.score = 0;
    state.distance = 0;
    state.speed = 0;
    state.phase = 'trail';
    state.obstacles.length = 0;
    state.boss = null;
    state.particles.length = 0;
    state.popups.length = 0;
    state.invincible = 0;
    state.shake = 0;
    state.titleScroll = 0;
    state.titleGround = null;
    state.titleHeroScale = 1.34;
    state.titleRooScale = 0.98;
    state.gameOverReason = 'kangaroo';
    resetKoala();
    koala.y = groundY;
    setThemeColor(TITLE_THEME_COLOR);
    releaseWakeLock();

    Sound.stopMusic();
    Sound.setBoss(false);
    hideBanner();
    setHudVisible(false);
    canvas.classList.remove('is-playable');
    flashEl.classList.remove('is-on');

    const best = formatScore(state.best);
    const controls = coarsePointer
      ? '<div class="controls-note"><span class="key">TAP</span><span class="dot"></span><span>anywhere to jump</span></div>'
      : '<div class="controls-note"><span class="key">SPACE</span><span class="key">UP</span><span class="dot"></span><span>or tap anywhere to jump</span></div>';
    const html = ''
      + '<div class="panel panel--title">'
      + '  <div class="title-top">'
      + '    <span class="logo-kicker">A sunny Australian runner</span>'
      + '    <div class="logo"><h1><span>KOALA</span><span class="logo-jump">JUMP</span></h1></div>'
      + '    <p class="title-lede">Help <strong>Kobi the koala</strong> race across the outback, leap over kangaroos, and out-bounce three very grumpy wombats.</p>'
      + '  </div>'
      + '  <div class="title-dock">'
      + '    <div class="best-pill">Best score<strong>' + best + '</strong></div>'
      + '    <div class="actions">'
      + '      <button class="btn btn-primary" type="button" data-action="start">Start the adventure'
      + '        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h13M12 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
      + '      </button>'
      + '    </div>'
      + '    ' + controls
      + '    <p class="tiny-print">3 levels &middot; 3 wombats &middot; 1 brave koala</p>'
      + '  </div>'
      + '</div>';

    showOverlay(html, { center: false, dim: false, title: true });
    layoutTitleScene();
    announce('Koala Jump. Help Kobi race across Australia and bounce over the killer wombats.');
  }

  function showPauseOverlay() {
    const html = ''
      + '<div class="panel pause-panel">'
      + '  <p class="panel-kicker">Paused</p>'
      + '  <h2 class="result-heading">Taking a breather</h2>'
      + '  <p class="result-sub">Kobi is grabbing a quick gum leaf. The wombats can wait.</p>'
      + '  <div class="actions">'
      + '    <button class="btn btn-primary" type="button" data-action="resume" data-autofocus>Keep hopping</button>'
      + '    <div class="actions-row">'
      + '      <button class="btn btn-secondary" type="button" data-action="restart-level">Restart level</button>'
      + '      <button class="btn btn-ghost" type="button" data-action="title">Start over</button>'
      + '    </div>'
      + '  </div>'
      + '</div>';
    showOverlay(html, { center: true, dim: true });
    announce('Game paused.');
  }

  function showLevelComplete() {
    if (state.levelIndex >= LEVELS.length - 1) {
      showVictory();
      return;
    }
    state.mode = 'levelComplete';
    finalizeBest();
    releaseWakeLock();
    Sound.stopMusic();
    Sound.setBoss(false);
    hideBanner();
    trailEl.classList.remove('is-boss');
    const level = LEVELS[state.levelIndex];
    const next = LEVELS[state.levelIndex + 1];

    const html = ''
      + '<div class="panel">'
      + '  <p class="panel-kicker">Level ' + (state.levelIndex + 1) + ' cleared</p>'
      + '  <div class="ribbon">Trail cleared</div>'
      + '  <h2 class="result-heading">' + level.winLine + '</h2>'
      + '  <p class="result-sub">' + level.clearedLine + ' Next stop: <strong>' + next.name + '</strong>.</p>'
      + '  <div class="stats-grid">'
      + '    <div class="stat"><span class="stat-label">Score</span><span class="stat-value is-accent">' + formatScore(state.score) + '</span></div>'
      + '    <div class="stat"><span class="stat-label">Hearts</span><span class="stat-value">' + state.hearts + '/3</span></div>'
      + '    <div class="stat"><span class="stat-label">Kangaroos</span><span class="stat-value">' + state.levelKangaroos + '</span></div>'
      + '  </div>'
      + '  <div class="actions">'
      + '    <button class="btn btn-primary" type="button" data-action="next" data-autofocus>Next: ' + next.name + '</button>'
      + '    <button class="btn btn-ghost" type="button" data-action="title">Back to the start</button>'
      + '  </div>'
      + '</div>';

    showOverlay(html, { center: true, dim: true });
    announce('Level ' + (state.levelIndex + 1) + ' cleared. ' + level.winLine);
  }

  function showVictory() {
    state.mode = 'victory';
    finalizeBest();
    releaseWakeLock();
    Sound.stopMusic();
    Sound.setBoss(false);
    hideBanner();
    trailEl.classList.remove('is-boss');
    Sound.victory();
    state.confettiTimer = 0;
    spawnConfetti(70);

    const html = ''
      + '<div class="panel panel--victory panel--wide">'
      + '  <p class="panel-kicker">Outback hero</p>'
      + '  <div class="ribbon">You did it, mate!</div>'
      + '  <h2 class="result-heading">You saved the outback!</h2>'
      + '  <p class="result-sub">Three trails. Three wombats. One extremely brave koala. Kobi is officially a legend from Uluru all the way to the sea.</p>'
      + '  <div class="stats-grid">'
      + '    <div class="stat"><span class="stat-label">Final score</span><span class="stat-value is-accent">' + formatScore(state.score) + '</span></div>'
      + '    <div class="stat"><span class="stat-label">Best score</span><span class="stat-value">' + formatScore(Math.max(state.best, state.score)) + '</span></div>'
      + '    <div class="stat"><span class="stat-label">Kangaroos</span><span class="stat-value">' + state.runKangaroos + '</span></div>'
      + '  </div>'
      + '  <div class="actions">'
      + '    <button class="btn btn-primary" type="button" data-action="play-again" data-autofocus>Play again</button>'
      + '    <button class="btn btn-ghost" type="button" data-action="title">Back to the start</button>'
      + '  </div>'
      + '</div>';

    showOverlay(html, { center: true, dim: true });
    announce('You saved the outback! Final score ' + state.score + '.');
  }

  function showGameOver() {
    state.mode = 'gameOver';
    finalizeBest();
    releaseWakeLock();
    Sound.stopMusic();
    Sound.setBoss(false);
    Sound.gameOver();
    hideBanner();
    trailEl.classList.remove('is-boss');
    const level = LEVELS[state.levelIndex];
    const reason = state.gameOverReason === 'boss'
      ? 'The killer wombat won that round.'
      : 'A kangaroo caught you napping.';

    const html = ''
      + '<div class="panel">'
      + '  <p class="panel-kicker">Level ' + (state.levelIndex + 1) + ' &middot; ' + level.shortName + '</p>'
      + '  <div class="ribbon">Ouch!</div>'
      + '  <h2 class="result-heading">Crikey!</h2>'
      + '  <p class="result-sub">' + reason + ' Take a breath, have a sip of water, then give this trail another go.</p>'
      + '  <div class="stats-grid">'
      + '    <div class="stat"><span class="stat-label">Score</span><span class="stat-value is-accent">' + formatScore(state.score) + '</span></div>'
      + '    <div class="stat"><span class="stat-label">Best</span><span class="stat-value">' + formatScore(Math.max(state.best, state.score)) + '</span></div>'
      + '    <div class="stat"><span class="stat-label">Kangaroos</span><span class="stat-value">' + state.levelKangaroos + '</span></div>'
      + '  </div>'
      + '  <div class="actions">'
      + '    <button class="btn btn-primary" type="button" data-action="retry-level" data-autofocus>Try level ' + (state.levelIndex + 1) + ' again</button>'
      + '    <button class="btn btn-ghost" type="button" data-action="title">Back to the start</button>'
      + '  </div>'
      + '</div>';

    showOverlay(html, { center: true, dim: true });
    announce('Crikey! ' + reason + ' Try the level again.');
  }

  function finalizeBest() {
    if (state.score > state.best) {
      state.best = state.score;
      saveBest();
    }
  }

  function handleAction(action) {
    if (action === 'start' || action === 'play-again') {
      beginRun();
    } else if (action === 'next') {
      nextLevel();
    } else if (action === 'retry-level' || action === 'restart-level') {
      retryCurrentLevel();
    } else if (action === 'resume') {
      resumeGame();
    } else if (action === 'title') {
      showTitle();
    }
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
    requestWakeLock();
    Sound.startMusic(state.levelIndex);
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
    document.body.classList.toggle('is-muted', Sound.isMuted());
    soundButton.setAttribute('aria-label', Sound.isMuted() ? 'Unmute sound' : 'Mute sound');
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

  function requestJump() {
    if (state.mode !== 'playing') {
      return;
    }
    koala.jumpBuffer = JUMP_BUFFER;
  }

  function performJump() {
    koala.vy = -(isPortrait ? PORTRAIT_JUMP_VELOCITY : JUMP_VELOCITY);
    koala.onGround = false;
    koala.coyote = 0;
    koala.jumpBuffer = 0;
    koala.squash = 0.88;
    state.hasEverJumped = true;
    Sound.jump();
    spawnDust(koala.x - 14, groundY - 1, 4, LEVELS[state.levelIndex].dust, 0.65);
  }

  function landKoala() {
    koala.y = groundY;
    koala.vy = 0;
    koala.onGround = true;
    koala.coyote = COYOTE_TIME;
    koala.squash = 0.82;
    Sound.land();
    spawnDust(koala.x - 10, groundY, 5, LEVELS[state.levelIndex].dust, 0.9);
    spawnDust(koala.x + 14, groundY, 3, LEVELS[state.levelIndex].dust, 0.7);
  }

  function updateKoala(dt) {
    const level = LEVELS[state.levelIndex];

    if (koala.jumpBuffer > 0) {
      koala.jumpBuffer -= dt;
      if (koala.onGround || koala.coyote > 0) {
        performJump();
      }
    }

    if (koala.onGround) {
      koala.coyote = COYOTE_TIME;
    } else {
      koala.coyote = Math.max(0, koala.coyote - dt);
      const gravity = koala.vy < 0
        ? (koala.jumpHeld ? GRAVITY_HELD : GRAVITY_RELEASED)
        : FALL_GRAVITY;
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

  function spawnKangaroos() {
    const level = LEVELS[state.levelIndex];
    const progress = clamp(state.distance / levelGoal(level), 0, 1);
    let maxGroup = 1;
    if (progress >= level.group3At) {
      maxGroup = 3;
    } else if (progress >= level.group2At) {
      maxGroup = 2;
    }

    const roll = Math.random();
    let count = 1;
    if (maxGroup === 3) {
      count = roll < 0.34 ? 3 : roll < 0.72 ? 2 : 1;
    } else if (maxGroup === 2) {
      count = roll < 0.44 ? 2 : 1;
    }

    const firstScale = level.kangarooScale * randomRange(0.93, 1.08);
    const spacing = randomRange(60, 72);
    const firstX = viewWidth + 110 + (48 * firstScale) / 2;

    for (let i = 0; i < count; i += 1) {
      const scale = level.kangarooScale * randomRange(0.93, 1.08);
      state.obstacles.push({
        type: 'kangaroo',
        x: firstX + i * spacing,
        y: groundY,
        w: 48 * scale,
        h: 68 * scale,
        scale: scale,
        phase: Math.random() * TAU,
        variant: Math.floor(Math.random() * 3),
        scored: false
      });
    }

    const intervalStart = lerp(level.spawnStart[0], level.spawnEnd[0], progress);
    const intervalEnd = lerp(level.spawnStart[1], level.spawnEnd[1], progress);
    state.obstacleTimer = randomRange(intervalStart, intervalEnd);
  }

  function updateObstacles(dt) {
    const speed = state.speed;
    for (let i = state.obstacles.length - 1; i >= 0; i -= 1) {
      const obstacle = state.obstacles[i];
      obstacle.x -= speed * dt;
      obstacle.phase += dt * (5.2 + speed * 0.011);

      if (!obstacle.scored && obstacle.x + obstacle.w / 2 < koala.x - 34) {
        obstacle.scored = true;
        awardKangaroo(obstacle);
      }

      if (obstacle.x + obstacle.w / 2 < -90) {
        state.obstacles.splice(i, 1);
      }
    }
  }

  function awardKangaroo(obstacle) {
    const points = 10 * (state.levelIndex + 1);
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

    state.hearts -= 1;
    state.levelHits += 1;
    state.runHits += 1;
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
    const level = LEVELS[state.levelIndex];
    state.phase = 'bossWarning';
    state.warningTimer = 1.7;
    state.distance = levelGoal(level);
    state.boss = null;
    state.obstacles.length = 0;
    state.obstacleTimer = Infinity;
    state.bossRound = 1;
    trailEl.classList.add('is-boss');
    Sound.setBoss(true);
    showBanner('Final challenge', 'KILLER WOMBAT', 'danger', 1900);
    flashScreen();
    announce('Final challenge. Killer wombat. Get ready to jump.');
  }

  function spawnBoss() {
    const level = LEVELS[state.levelIndex];
    const scale = level.bossScale;
    const width = 132 * scale;
    const height = 100 * scale;
    state.phase = 'boss';
    state.boss = {
      x: viewWidth + width / 2 + 40,
      y: groundY,
      w: width,
      h: height,
      scale: scale,
      targetX: koala.x + (isPortrait ? viewWidth * 0.48 : Math.min(viewWidth * 0.4, 540)),
      mode: 'enter',
      timer: 0,
      hit: false,
      checked: false,
      stepPhase: 0
    };
    state.warningTimer = 0;
    state.shake = reduceMotion ? 0 : 11;
    Sound.roar();
    flashScreen();
    announce('Killer wombat incoming. Jump over her!');
  }

  function spawnBossRetry() {
    const level = LEVELS[state.levelIndex];
    const scale = level.bossScale;
    const width = 132 * scale;
    const height = 100 * scale;
    state.phase = 'boss';
    state.boss = {
      x: viewWidth + width / 2 + 40,
      y: groundY,
      w: width,
      h: height,
      scale: scale,
      targetX: koala.x + (isPortrait ? viewWidth * 0.48 : Math.min(viewWidth * 0.4, 540)),
      mode: 'enter',
      timer: 0,
      hit: false,
      checked: false,
      stepPhase: 0
    };
    state.retryTimer = 0;
    Sound.setBoss(true);
    Sound.roar();
    flashScreen();
  }

  function bossPassed() {
    const level = LEVELS[state.levelIndex];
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
        showBanner('She is back!', 'ROUND ' + state.bossRound, 'danger', 1650);
        announce('The wombat is coming back for round ' + state.bossRound + '.');
      }
      return;
    }

    state.phase = 'cleared';
    state.distance = levelGoal(level);
    const bossBonus = 300 + state.levelIndex * 175;
    const heartBonus = state.hearts * 40;
    state.score += bossBonus + heartBonus;
    startCelebration();
  }

  function updateBoss(dt) {
    const boss = state.boss;
    if (!boss) {
      return;
    }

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
        boss.timer = 0.3;
        flashScreen();
        if (state.bossRound === 1) {
          showBanner('Here she comes!', 'JUMP!', '', 900);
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
      boss.x -= (state.speed + 112) * dt;
      boss.stepPhase += dt * 13;
      if (Math.random() < dt * 18) {
        spawnDust(boss.x - boss.w * 0.45, groundY - 2, 1, LEVELS[state.levelIndex].dust, 1.1);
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
    const level = LEVELS[state.levelIndex];
    state.mode = 'celebrating';
    state.pendingEnd = state.levelIndex === LEVELS.length - 1 ? 'victory' : 'level';
    state.endTimer = state.pendingEnd === 'victory' ? 2.35 : 2.0;
    state.confettiTimer = 0;
    state.shake = 0;
    state.boss = null;
    state.obstacles.length = 0;
    koala.y = groundY;
    koala.vy = 0;
    koala.onGround = true;
    koala.hurt = 0;
    releaseWakeLock();
    Sound.setBoss(false);
    Sound.stopMusic();
    Sound.fanfare();
    spawnConfetti(56);
    showBanner('Trail cleared', level.winLine.toUpperCase(), 'gold', 1650);
    updateHud(true);
    announce('Trail cleared. ' + level.winLine);
  }

  function updateGame(dt) {
    const level = LEVELS[state.levelIndex];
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
          spawnKangaroos();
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
      loseHeart('kangaroo');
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
      if (state.pendingEnd === 'victory') {
        showVictory();
      } else {
        showLevelComplete();
      }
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
    if (state.mode === 'victory') {
      state.confettiTimer -= dt;
      if (state.confettiTimer <= 0) {
        state.confettiTimer = 0.6;
        spawnConfetti(12);
      }
    }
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
    Art.drawKoala(ctx, {
      x: koala.x,
      y: koala.y,
      scale: koala.scale,
      pose: pose,
      run: koala.run,
      time: state.time,
      vy: koala.vy,
      blink: koala.blink > 0
    });
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function drawWorld(ground) {
    const level = LEVELS[state.levelIndex];
    for (let i = 0; i < state.obstacles.length; i += 1) {
      const obstacle = state.obstacles[i];
      drawShadowFor(obstacle.x, ground, obstacle.w, 18, 0);
      Art.drawKangaroo(ctx, {
        x: obstacle.x,
        y: ground,
        scale: obstacle.scale,
        phase: obstacle.phase,
        variant: obstacle.variant,
        level: state.levelIndex
      });
    }

    if (state.boss) {
      const boss = state.boss;
      drawShadowFor(boss.x, ground, boss.w * 1.05, 25, 0);
      Art.drawWombat(ctx, {
        x: boss.x,
        y: ground,
        scale: boss.scale,
        level: state.levelIndex,
        time: boss.stepPhase
      });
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
    if (state.mode !== 'playing' || state.hasEverJumped || state.levelIndex !== 0 || state.phase !== 'trail' || state.distance > 2600) {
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
    const heroX = w * (isPortrait ? 0.68 : 0.75);
    const heroScale = isPortrait ? state.titleHeroScale : 1.34;
    const kangarooX = w * (isPortrait ? 0.16 : 0.92);
    const kangarooScale = isPortrait ? state.titleRooScale : 0.98;
    const blink = state.time % 4.6 < 0.11;

    drawShadowFor(heroX, ground, 80 * heroScale, 24, 0);
    Art.drawKoala(ctx, {
      x: heroX,
      y: ground,
      scale: heroScale,
      pose: 'title',
      run: 0,
      time: state.time,
      blink: blink
    });

    drawShadowFor(kangarooX, ground, 64 * kangarooScale, 18, 0);
    Art.drawKangaroo(ctx, {
      x: kangarooX,
      y: ground,
      scale: kangarooScale,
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
    const level = LEVELS[state.levelIndex];
    const shake = state.shake > 0.2 && !reduceMotion ? state.shake : 0;

    Art.drawBackground(ctx, level.theme, viewWidth, viewHeight, ground, state.time, scroll);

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
    handleAction(target.dataset.action);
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

  window.addEventListener('keydown', function (event) {
    const code = event.code;
    const targetIsButton = event.target && event.target.tagName === 'BUTTON';
    const jumpKey = code === 'Space' || code === 'ArrowUp' || code === 'KeyW';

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
      levels: LEVELS,
      loadLevel: loadLevel,
      beginRun: beginRun,
      showTitle: showTitle,
      showVictory: showVictory,
      showLevelComplete: showLevelComplete,
      showGameOver: showGameOver,
      beginBossWarning: beginBossWarning,
      spawnBoss: spawnBoss,
      requestJump: requestJump,
      toBoss: function () {
        const level = LEVELS[state.levelIndex];
        state.obstacles.length = 0;
        state.distance = levelGoal(level);
        state.phase = 'trail';
        beginBossWarning();
      },
      setScore: function (value) {
        state.score = Math.max(0, Math.floor(value || 0));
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

  applyViewport();
  updateSoundUi();
  showTitle();
  lastFrame = performance.now();
  window.requestAnimationFrame(loop);
})();
