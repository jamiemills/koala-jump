(function () {
  'use strict';

  const ANIMALS = [
    {
      id: 'koala',
      name: 'Koala',
      perk: 'gum-magnet',
      perkLabel: 'Gum Magnet',
      perkText: 'Leaves are pulled in from further away.',
      tagline: 'Eucalyptus expert and the original trail boss.',
      collectible: 'leaf',
      accent: '#b7c0c7'
    },
    {
      id: 'kangaroo',
      name: 'Kangaroo',
      perk: 'big-hop',
      perkLabel: 'Big Hop',
      perkText: 'Jumps a little higher than everyone else.',
      tagline: 'Born to bounce across the wide brown land.',
      collectible: 'grass',
      accent: '#d08a58'
    },
    {
      id: 'platypus',
      name: 'Platypus',
      perk: 'glide',
      perkLabel: 'Bill Glide',
      perkText: 'Hold to float down gently after a jump.',
      tagline: 'A river specialist with a famous duck bill.',
      collectible: 'bubble',
      accent: '#a97c50'
    },
    {
      id: 'echidna',
      name: 'Echidna',
      perk: 'shield',
      perkLabel: 'Spike Guard',
      perkText: 'The first hit in each level is ignored.',
      tagline: 'A spiky little digger with a very long snout.',
      collectible: 'ant',
      accent: '#8c6a4a'
    },
    {
      id: 'tasmanian-devil',
      name: 'Tasmanian Devil',
      perk: 'growl',
      perkLabel: 'Fearsome Growl',
      perkText: 'Bosses wind up more slowly, giving you more time.',
      tagline: 'Small, loud, and full of island attitude.',
      collectible: 'berry',
      accent: '#5c4a4a'
    },
    {
      id: 'wombat',
      name: 'Wombat',
      perk: 'snack',
      perkLabel: 'Boss Snack',
      perkText: 'Restores one heart at the start of every boss.',
      tagline: 'A round, sturdy burrower with cube-shaped poo.',
      collectible: 'grass',
      accent: '#a67756'
    },
    {
      id: 'kookaburra',
      name: 'Kookaburra',
      perk: 'hover',
      perkLabel: 'Feather Float',
      perkText: 'Hold in the air to hover briefly, once every few seconds.',
      tagline: 'The laughing voice of the bush.',
      collectible: 'feather',
      accent: '#c8a26a'
    },
    {
      id: 'emu',
      name: 'Emu',
      perk: 'stride',
      perkLabel: 'Long Stride',
      perkText: 'More forgiving timing when jumping and landing.',
      tagline: 'A huge flightless bird built for the long run.',
      collectible: 'seed',
      accent: '#7d7568'
    },
    {
      id: 'quokka',
      name: 'Quokka',
      perk: 'golden-leaf',
      perkLabel: 'Golden Find',
      perkText: 'Every twelfth collectible is golden.',
      tagline: 'The smiling island hopper from Western Australia.',
      collectible: 'shell',
      accent: '#c99a62'
    },
    {
      id: 'bilby',
      name: 'Bilby',
      perk: 'big-ears',
      perkLabel: 'Big Ears',
      perkText: 'Hazards shimmer with an early warning.',
      tagline: 'A big-eared desert night explorer.',
      collectible: 'seed',
      accent: '#9b8b7a'
    },
    {
      id: 'dolphin',
      name: 'Dolphin',
      perk: 'wave-rider',
      perkLabel: 'Wave Rider',
      perkText: 'Jumps higher in ocean levels.',
      tagline: 'A clever ocean acrobat with a built-in sonar.',
      collectible: 'bubble',
      accent: '#7fb3cf'
    }
  ];

  const ANIMAL_INDEX = {};
  ANIMALS.forEach(function (animal, index) {
    ANIMAL_INDEX[animal.id] = index;
  });

  const BOSSES = {
    wombat: {
      id: 'wombat', name: 'Wombat', habitats: ['land', 'bush', 'desert', 'grassland', 'alpine', 'riverbank'],
      pattern: 'charge', width: 132, height: 100, windup: 0.3, charge: 112, tint: '#8a6248'
    },
    kangaroo: {
      id: 'kangaroo', name: 'Kangaroo', habitats: ['land', 'desert', 'grassland', 'bush'],
      pattern: 'hop', width: 120, height: 110, windup: 0.3, charge: 122, tint: '#b96c43'
    },
    emu: {
      id: 'emu', name: 'Emu', habitats: ['land', 'desert', 'scrub', 'grassland'],
      pattern: 'feint', width: 108, height: 124, windup: 0.34, charge: 142, tint: '#7d7568'
    },
    cassowary: {
      id: 'cassowary', name: 'Cassowary', habitats: ['rainforest', 'bush', 'wetland', 'forest'],
      pattern: 'lunge', width: 112, height: 126, windup: 0.28, charge: 152, tint: '#2f4a4a'
    },
    'saltwater-crocodile': {
      id: 'saltwater-crocodile', name: 'Saltwater Crocodile', habitats: ['billabong', 'river', 'wetland', 'coast'],
      aquatic: true, pattern: 'lunge', width: 168, height: 72, windup: 0.32, charge: 132, tint: '#5c6b3f'
    },
    'great-white-shark': {
      id: 'great-white-shark', name: 'Great White Shark', habitats: ['ocean', 'reef', 'coast'],
      aquatic: true, pattern: 'breach', width: 152, height: 88, windup: 0.3, charge: 136, tint: '#7d8b95'
    },
    'humpback-whale': {
      id: 'humpback-whale', name: 'Humpback Whale', habitats: ['ocean'],
      aquatic: true, pattern: 'breach', width: 196, height: 112, windup: 0.42, charge: 104, tint: '#506b7a'
    },
    'hammerhead-shark': {
      id: 'hammerhead-shark', name: 'Hammerhead Shark', habitats: ['ocean', 'reef', 'coast'],
      aquatic: true, pattern: 'zigzag', width: 154, height: 84, windup: 0.32, charge: 142, tint: '#78888f'
    },
    jellyfish: {
      id: 'jellyfish', name: 'Jellyfish', habitats: ['ocean', 'reef'],
      aquatic: true, pattern: 'drift', width: 94, height: 118, windup: 0.4, charge: 108, tint: '#d78aa8'
    },
    'tiger-shark': {
      id: 'tiger-shark', name: 'Tiger Shark', habitats: ['ocean', 'reef', 'coast'],
      aquatic: true, pattern: 'feint', width: 150, height: 86, windup: 0.3, charge: 138, tint: '#8a8a6a'
    },
    'bottlenose-dolphin': {
      id: 'bottlenose-dolphin', name: 'Bottlenose Dolphin', habitats: ['ocean', 'reef', 'coast'],
      aquatic: true, pattern: 'hop', width: 132, height: 82, windup: 0.28, charge: 146, tint: '#7f98a6'
    },
    'wedge-tailed-eagle': {
      id: 'wedge-tailed-eagle', name: 'Wedge-tailed Eagle', habitats: ['sky', 'desert', 'grassland', 'alpine', 'bush'],
      pattern: 'swoop', width: 124, height: 92, windup: 0.3, charge: 150, tint: '#5a4636'
    },
    'tasmanian-devil': {
      id: 'tasmanian-devil', name: 'Tasmanian Devil', habitats: ['forest', 'rainforest', 'alpine', 'bush'],
      pattern: 'zigzag', width: 116, height: 92, windup: 0.3, charge: 126, tint: '#3a3236'
    }
  };

  function autoTuning(index, animalIndex) {
    const base = 330 + index * 15 + animalIndex * 3;
    return {
      baseSpeed: base,
      maxSpeed: base + 185,
      goal: 14500 + index * 1000,
      portraitBaseSpeed: 218 + index * 9 + animalIndex * 2,
      portraitMaxSpeed: 218 + index * 9 + animalIndex * 2 + 104,
      portraitGoal: 9800 + index * 650,
      bossScale: 0.94 + index * 0.12,
      group2At: Math.max(0.18, 0.38 - index * 0.035),
      group3At: Math.max(0.48, 0.7 - index * 0.04),
      spawnStart: [2.25 - index * 0.06, 3.05 - index * 0.05],
      spawnEnd: [1.72 - index * 0.035, 2.4 - index * 0.03],
      hazardScale: 0.94 + index * 0.025
    };
  }

  const SCENES = {};

  function addScene(animal, index, id, name, art, overrides) {
    const scene = Object.assign({
      id: id,
      name: name,
      animal: animal,
      index: index,
      physics: 'land',
      night: false,
      underwater: false,
      waterBand: false,
      clouds: true,
      boss: null,
      hazard: 'kangaroo',
      tuning: autoTuning(index, ANIMAL_INDEX[animal])
    }, art);
    if (overrides) {
      if (overrides.tuning) {
        scene.tuning = Object.assign({}, scene.tuning, overrides.tuning);
      }
      Object.assign(scene, overrides);
      scene.tuning = overrides.tuning ? Object.assign({}, autoTuning(index, ANIMAL_INDEX[animal]), overrides.tuning) : scene.tuning;
    }
    if (scene.underwater) {
      scene.physics = 'water';
    }
    if (!scene.collectible) {
      if (scene.underwater) {
        scene.collectible = 'bubble';
      } else if (scene.habitats.indexOf('coast') !== -1 || scene.habitats.indexOf('beach') !== -1) {
        scene.collectible = 'shell';
      } else {
        scene.collectible = 'leaf';
      }
    }
    SCENES[id] = scene;
    return scene;
  }

  addScene('koala', 0, 'uluru-sunset', 'Uluru Sunset', {
    habitats: ['desert', 'rock'], theme: 'uluru', themeColor: '#241840', accent: '#ffb347', dust: '#e8a56d',
    landform: 'mesas', palette: { skyTop: '#241840', skyBottom: '#f08a5d', sun: '#fff0b0', glow: '#ffb45d', cloud: '#ba5a6b', far: '#7f3d57', mid: '#9a4751', near: '#b95a42', ground: '#d37548', groundDark: '#a94f36', detail: '#e8a56d', water: '#d37548', waterLight: '#f0a56a' },
    props: ['spinifex', 'rock', 'gum'], particles: ['birds', 'dust'], boss: 'wombat'
  }, {
    tuning: { baseSpeed: 340, maxSpeed: 525, goal: 15000, portraitBaseSpeed: 225, portraitMaxSpeed: 335, portraitGoal: 10200, bossScale: 0.92, group2At: 0.42, group3At: 0.78, spawnStart: [2.5, 3.4], spawnEnd: [1.8, 2.7], hazardScale: 0.92 }
  });

  addScene('koala', 1, 'gum-tree-gully', 'Gum Tree Gully', {
    habitats: ['bush', 'forest'], theme: 'forest', themeColor: '#67bfe2', accent: '#7bcf8b', dust: '#c8d79d',
    landform: 'forest', palette: { skyTop: '#67bfe2', skyBottom: '#dff5ec', sun: '#fffbe2', glow: '#ffe8a6', cloud: '#ffffff', far: '#7ea591', mid: '#5f8b78', near: '#4f7764', ground: '#5a7b4d', groundDark: '#3f5a38', detail: '#c8d79d', water: '#4f7764', waterLight: '#8fc7a8' },
    props: ['gum', 'fern', 'rock'], particles: ['butterflies', 'leaves'], boss: 'wombat'
  }, {
    tuning: { baseSpeed: 385, maxSpeed: 585, goal: 19000, portraitBaseSpeed: 255, portraitMaxSpeed: 370, portraitGoal: 12800, bossScale: 1.18, group2At: 0.3, group3At: 0.64, spawnStart: [2.2, 3.05], spawnEnd: [1.65, 2.5], hazardScale: 0.97 }
  });

  addScene('koala', 2, 'golden-coast', 'Golden Coast', {
    habitats: ['coast'], theme: 'coast', themeColor: '#36aadb', accent: '#55d2dd', dust: '#f2d59c',
    landform: 'waves', waterBand: true, palette: { skyTop: '#36aadb', skyBottom: '#d8f5fb', sun: '#fffbe0', glow: '#ffe79d', cloud: '#ffffff', far: '#247fa6', mid: '#2c9fbe', near: '#63c9d5', ground: '#f2d59c', groundDark: '#d3b173', detail: '#fff6df', water: '#2c9fbe', waterLight: '#9fe8ef' },
    props: ['palm', 'rock', 'grass'], particles: ['birds', 'spray'], boss: 'wombat'
  }, {
    tuning: { baseSpeed: 430, maxSpeed: 650, goal: 23500, portraitBaseSpeed: 290, portraitMaxSpeed: 410, portraitGoal: 15200, bossScale: 1.52, group2At: 0.2, group3At: 0.5, spawnStart: [2.05, 2.85], spawnEnd: [1.55, 2.35], hazardScale: 1.03 }
  });

  addScene('koala', 3, 'blue-mountains-mist', 'Blue Mountains Mist', {
    habitats: ['bush', 'forest', 'alpine', 'riverbank'], hazard: 'magpie',
    landform: 'cliffs', palette: { skyTop: '#7fa8c9', skyBottom: '#d9e6ee', sun: '#f7f2df', glow: '#dce8ef', cloud: '#eef4f8', far: '#6d88a1', mid: '#4f6b82', near: '#3e586d', ground: '#4d6354', groundDark: '#34473c', detail: '#93a98e', water: '#6d88a1', waterLight: '#c7dbe4' },
    props: ['gum', 'fern', 'boulder'], particles: ['mist', 'leaves'], haze: true
  });

  addScene('koala', 4, 'moonlit-gum-bush', 'Moonlit Gum Bush', {
    habitats: ['bush', 'forest'], hazard: 'snake', night: true,
    landform: 'forest', palette: { skyTop: '#111a35', skyBottom: '#31456b', sun: '#f4f0cf', glow: '#aebedd', cloud: '#44557a', far: '#1e2d49', mid: '#263a58', near: '#314868', ground: '#2d3d3a', groundDark: '#1d2928', detail: '#7f9185', water: '#263a58', waterLight: '#6d84a8' },
    props: ['gum', 'rock', 'grass'], particles: ['fireflies', 'moths']
  });

  addScene('kangaroo', 0, 'red-centre-dawn', 'Red Centre Dawn', {
    habitats: ['desert', 'rock', 'grassland'], hazard: 'kangaroo',
    landform: 'mesas', palette: { skyTop: '#37305c', skyBottom: '#f6a26b', sun: '#fff2c2', glow: '#ffb86f', cloud: '#d98a7e', far: '#8b4a5a', mid: '#b45e50', near: '#cc7047', ground: '#c46a3f', groundDark: '#9a4d2e', detail: '#f0b27a', water: '#c46a3f', waterLight: '#e0a46c' },
    props: ['spinifex', 'rock', 'gum'], particles: ['birds', 'dust']
  });

  addScene('kangaroo', 1, 'spinifex-plain', 'Spinifex Plain', {
    habitats: ['desert', 'grassland', 'scrub'], hazard: 'kangaroo',
    landform: 'flat', palette: { skyTop: '#4f8fca', skyBottom: '#d9edf4', sun: '#fff7d6', glow: '#ffe7a8', cloud: '#ffffff', far: '#b5a06c', mid: '#c9ab6b', near: '#d9b96f', ground: '#c9a35c', groundDark: '#a27f43', detail: '#efd493', water: '#c9a35c', waterLight: '#e8cb8d' },
    props: ['spinifex', 'termite', 'rock'], particles: ['dust', 'birds']
  });

  addScene('kangaroo', 2, 'dry-creek-bed', 'Dry Creek Bed', {
    habitats: ['desert', 'riverbank', 'scrub'], hazard: 'snake', waterBand: true,
    landform: 'gorge', palette: { skyTop: '#5b90bd', skyBottom: '#e6dcc2', sun: '#fff3d0', glow: '#f5d99a', cloud: '#fdf6e8', far: '#8a6f57', mid: '#a77f5d', near: '#c19a6f', ground: '#d9c39a', groundDark: '#b49c74', detail: '#f3e6c8', water: '#8fb0b0', waterLight: '#cfe4df' },
    props: ['gum', 'rock', 'grass'], particles: ['dragonflies', 'dust']
  });

  addScene('kangaroo', 3, 'saltbush-dusk', 'Saltbush Dusk', {
    habitats: ['desert', 'scrub'], hazard: 'emu',
    landform: 'dunes', palette: { skyTop: '#4c3d6b', skyBottom: '#f3a07d', sun: '#ffe6b5', glow: '#ffb183', cloud: '#c87f86', far: '#7c5c70', mid: '#a06b68', near: '#b97b5e', ground: '#b77a55', groundDark: '#8e5a40', detail: '#d8ab7b', water: '#b77a55', waterLight: '#d8ab7b' },
    props: ['saltbush', 'spinifex', 'rock'], particles: ['moths', 'dust']
  });

  addScene('kangaroo', 4, 'kangaroo-grassland', 'Kangaroo Grassland', {
    habitats: ['grassland', 'bush'], hazard: 'kangaroo',
    landform: 'hills', palette: { skyTop: '#6fb6d8', skyBottom: '#e8f5e6', sun: '#fff9d9', glow: '#ffefae', cloud: '#ffffff', far: '#93b184', mid: '#7b9e6e', near: '#668a5b', ground: '#7b8f4d', groundDark: '#5c6d3a', detail: '#bacb84', water: '#7b8f4d', waterLight: '#b8c98a' },
    props: ['gum', 'grass', 'rock'], particles: ['birds', 'seeds']
  });

  addScene('platypus', 0, 'billabong-morning', 'Billabong Morning', {
    habitats: ['billabong', 'wetland', 'riverbank'], hazard: 'snake', waterBand: true,
    landform: 'flat', palette: { skyTop: '#7fb7c9', skyBottom: '#e6efcf', sun: '#fff4c9', glow: '#f3d98b', cloud: '#f3f7ef', far: '#789a7a', mid: '#5f8568', near: '#4d7156', ground: '#6d7c55', groundDark: '#4d5c3e', detail: '#b9c48d', water: '#5f8f89', waterLight: '#a8d2c4' },
    props: ['reed', 'gum', 'lily'], particles: ['dragonflies', 'mist']
  });

  addScene('platypus', 1, 'river-red-gum-bend', 'River Red Gum Bend', {
    habitats: ['river', 'riverbank', 'bush'], hazard: 'snake', waterBand: true,
    landform: 'flat', palette: { skyTop: '#6fb2d6', skyBottom: '#e3f1e4', sun: '#fff8d4', glow: '#ffe7a3', cloud: '#ffffff', far: '#8aa77d', mid: '#6f8f68', near: '#577a57', ground: '#7d6f4c', groundDark: '#5b5038', detail: '#c0b183', water: '#5f8f9f', waterLight: '#b8dde1' },
    props: ['gum', 'reed', 'log'], particles: ['birds', 'leaves'], waterWave: true
  });

  addScene('platypus', 2, 'reed-maze', 'Reed Maze', {
    habitats: ['wetland', 'billabong', 'river'], hazard: 'snake', waterBand: true,
    landform: 'flat', palette: { skyTop: '#87b7bd', skyBottom: '#e7eed2', sun: '#fff5cb', glow: '#ecd994', cloud: '#f6f8ea', far: '#839b6d', mid: '#6b8558', near: '#557044', ground: '#6b7046', groundDark: '#4c5132', detail: '#b7bd80', water: '#6b8f76', waterLight: '#b1d2b0' },
    props: ['reed', 'lily', 'log'], particles: ['dragonflies', 'bubbles']
  });

  addScene('platypus', 3, 'platypus-pool', 'Platypus Pool', {
    habitats: ['river', 'wetland'], hazard: 'crab', waterBand: true, underwater: true,
    landform: 'seabed', palette: { skyTop: '#2f6f75', skyBottom: '#67a99a', sun: '#d8f4e7', glow: '#9ed8c4', cloud: '#9ed8c4', far: '#3b7d76', mid: '#2f6a64', near: '#265852', ground: '#857b53', groundDark: '#5f5940', detail: '#b8ad7b', water: '#3b8b8a', waterLight: '#a8ded1' },
    props: ['kelp', 'seagrass', 'rock'], particles: ['bubbles', 'fish']
  });

  addScene('platypus', 4, 'storm-creek', 'Storm Creek', {
    habitats: ['river', 'wetland'], hazard: 'snake', waterBand: true,
    landform: 'hills', palette: { skyTop: '#445b6b', skyBottom: '#9fb4b9', sun: '#e8e6c8', glow: '#b9c4b7', cloud: '#7f9299', far: '#5a6f67', mid: '#49605a', near: '#3b514c', ground: '#5a6650', groundDark: '#3e4838', detail: '#93a184', water: '#526f76', waterLight: '#93b7bb' },
    props: ['reed', 'gum', 'log'], particles: ['rain', 'mist']
  });

  addScene('echidna', 0, 'mulga-scrub', 'Mulga Scrub', {
    habitats: ['desert', 'scrub', 'bush'], hazard: 'goanna',
    landform: 'flat', palette: { skyTop: '#6b9fc2', skyBottom: '#e8d9b8', sun: '#fff2c4', glow: '#edd08b', cloud: '#f6eed9', far: '#8e8063', mid: '#a08a61', near: '#b39663', ground: '#b98f55', groundDark: '#8e6b3c', detail: '#e3c283', water: '#b98f55', waterLight: '#e3c283' },
    props: ['mulga', 'spinifex', 'rock'], particles: ['dust', 'birds']
  });

  addScene('echidna', 1, 'termite-country', 'Termite Country', {
    habitats: ['desert', 'scrub'], hazard: 'goanna',
    landform: 'flat', palette: { skyTop: '#5d9bc8', skyBottom: '#f0e2c4', sun: '#fff4cb', glow: '#f2d695', cloud: '#fbf3e1', far: '#b18a5f', mid: '#c49a63', near: '#d5ab6c', ground: '#cf9d5f', groundDark: '#a2733f', detail: '#f0ca8d', water: '#cf9d5f', waterLight: '#f0ca8d' },
    props: ['termite', 'spinifex', 'rock'], particles: ['dust', 'birds']
  });

  addScene('echidna', 2, 'granite-gorge', 'Granite Gorge', {
    habitats: ['desert', 'rock', 'scrub'], hazard: 'goanna',
    landform: 'gorge', palette: { skyTop: '#4f8fc2', skyBottom: '#e9e2d3', sun: '#fff7d8', glow: '#f0dfa8', cloud: '#f7f1e5', far: '#8e8174', mid: '#9d8b76', near: '#ad947a', ground: '#b3845c', groundDark: '#87603f', detail: '#d9b58a', water: '#9d8b76', waterLight: '#d9c9b3' },
    props: ['boulder', 'spinifex', 'grass'], particles: ['birds', 'dust']
  });

  addScene('echidna', 3, 'red-sand-dunes', 'Red Sand Dunes', {
    habitats: ['desert'], hazard: 'goanna',
    landform: 'dunes', palette: { skyTop: '#5a8fbd', skyBottom: '#f3d9ad', sun: '#fff3c7', glow: '#f5d18b', cloud: '#f9eed8', far: '#c07445', mid: '#d0824b', near: '#dd9455', ground: '#d9854c', groundDark: '#aa5d31', detail: '#f2b672', water: '#d9854c', waterLight: '#f2b672' },
    props: ['spinifex', 'saltbush', 'rock'], particles: ['dust', 'birds']
  });

  addScene('echidna', 4, 'sandstone-escarpment', 'Sandstone Escarpment', {
    habitats: ['desert', 'rock', 'bush'], hazard: 'goanna',
    landform: 'cliffs', palette: { skyTop: '#6aa3c8', skyBottom: '#f3e3c8', sun: '#fff6d4', glow: '#f2d9a0', cloud: '#faf3e6', far: '#b2704a', mid: '#c47e52', near: '#d08d5d', ground: '#c98658', groundDark: '#9b5f3b', detail: '#edbf8b', water: '#c98658', waterLight: '#edbf8b' },
    props: ['gum', 'rock', 'spinifex'], particles: ['birds', 'dust']
  });

  addScene('tasmanian-devil', 0, 'tarkine-rainforest', 'Tarkine Rainforest', {
    habitats: ['rainforest', 'forest'], hazard: 'snake',
    landform: 'forest', palette: { skyTop: '#5f8172', skyBottom: '#b9cbb5', sun: '#e9ecd2', glow: '#c9d4ac', cloud: '#c7d3c4', far: '#3f5c4d', mid: '#334c40', near: '#2a4037', ground: '#3c4a36', groundDark: '#28321f', detail: '#7e8f62', water: '#3f5c55', waterLight: '#8aa894' },
    props: ['fern', 'gum', 'log'], particles: ['mist', 'fireflies'], haze: true
  });

  addScene('tasmanian-devil', 1, 'cradle-mountain', 'Cradle Mountain', {
    habitats: ['alpine'], hazard: 'magpie',
    landform: 'mountains', palette: { skyTop: '#6689a6', skyBottom: '#d5e1e6', sun: '#f3f0db', glow: '#cfdde2', cloud: '#eef2f4', far: '#758a99', mid: '#5f7484', near: '#4f6474', ground: '#6f7d72', groundDark: '#4e5b50', detail: '#b6c2b0', water: '#5f7d8f', waterLight: '#c0d5dd' },
    props: ['snowgum', 'rock', 'grass'], particles: ['snow', 'mist']
  });

  addScene('tasmanian-devil', 2, 'button-grass-plain', 'Button Grass Plain', {
    habitats: ['alpine', 'wetland', 'grassland'], hazard: 'magpie', waterBand: true,
    landform: 'flat', palette: { skyTop: '#7b98a8', skyBottom: '#d9ddc9', sun: '#f2eed4', glow: '#d4d7b1', cloud: '#e7e9dd', far: '#7a8163', mid: '#697353', near: '#596445', ground: '#6f7350', groundDark: '#515437', detail: '#a3a577', water: '#6f8078', waterLight: '#b3c4b7' },
    props: ['grass', 'button', 'rock'], particles: ['mist', 'rain']
  });

  addScene('tasmanian-devil', 3, 'tasman-coast', 'Tasman Coast', {
    habitats: ['coast'], hazard: 'crab', waterBand: true,
    landform: 'rocks', palette: { skyTop: '#5f92b5', skyBottom: '#d7e8ec', sun: '#f4f2dc', glow: '#d1e1e3', cloud: '#eef4f6', far: '#4a7f96', mid: '#3d7085', near: '#335f72', ground: '#8a7d69', groundDark: '#63594a', detail: '#c1b49b', water: '#3f7b91', waterLight: '#a7cfd8' },
    props: ['boulder', 'kelp', 'grass'], particles: ['spray', 'birds']
  });

  addScene('tasmanian-devil', 4, 'night-forest', 'Night Forest', {
    habitats: ['forest', 'rainforest'], hazard: 'snake', night: true,
    landform: 'forest', palette: { skyTop: '#0f1c27', skyBottom: '#243b45', sun: '#e8eccd', glow: '#9db4ad', cloud: '#29413f', far: '#1d332e', mid: '#182a26', near: '#13221f', ground: '#24362d', groundDark: '#16231c', detail: '#5d7462', water: '#1c332f', waterLight: '#5f8074' },
    props: ['fern', 'gum', 'log'], particles: ['fireflies', 'moths']
  });

  addScene('wombat', 0, 'burrow-hills', 'Burrow Hills', {
    habitats: ['bush', 'grassland', 'riverbank'], hazard: 'goanna',
    landform: 'hills', palette: { skyTop: '#7db4d4', skyBottom: '#e8f0dd', sun: '#fff7d2', glow: '#f6e5a7', cloud: '#ffffff', far: '#8ea77f', mid: '#758f67', near: '#607a55', ground: '#7b8451', groundDark: '#59613a', detail: '#b9c486', water: '#7b8451', waterLight: '#b9c486' },
    props: ['gum', 'burrow', 'grass'], particles: ['birds', 'seeds']
  });

  addScene('wombat', 1, 'snow-gum-ridge', 'Snow Gum Ridge', {
    habitats: ['alpine'], hazard: 'magpie',
    landform: 'mountains', palette: { skyTop: '#7d9db6', skyBottom: '#dce6e8', sun: '#f7f4e2', glow: '#dbe5e5', cloud: '#f1f5f5', far: '#82939d', mid: '#687883', near: '#566672', ground: '#8b9485', groundDark: '#646c5e', detail: '#d9ded0', water: '#82939d', waterLight: '#d6e3e6' },
    props: ['snowgum', 'rock', 'grass'], particles: ['snow', 'mist']
  });

  addScene('wombat', 2, 'fern-gully', 'Fern Gully', {
    habitats: ['forest', 'rainforest', 'riverbank'], hazard: 'snake', waterBand: true,
    landform: 'forest', palette: { skyTop: '#75a083', skyBottom: '#cfe2c4', sun: '#edf0cd', glow: '#c9d9a0', cloud: '#dce9d5', far: '#5f8064', mid: '#4e6c54', near: '#3f5945', ground: '#4f6240', groundDark: '#36452e', detail: '#91a66b', water: '#5f8b7a', waterLight: '#b2d3c2' },
    props: ['fern', 'gum', 'rock'], particles: ['butterflies', 'mist']
  });

  addScene('wombat', 3, 'granite-creek', 'Granite Creek', {
    habitats: ['bush', 'riverbank', 'rock'], hazard: 'goanna', waterBand: true,
    landform: 'rocks', palette: { skyTop: '#6ba4c7', skyBottom: '#e2ecdf', sun: '#fff6d0', glow: '#f1dfa5', cloud: '#f7fbf7', far: '#82937f', mid: '#6f816d', near: '#5c705c', ground: '#8b8268', groundDark: '#655e4a', detail: '#bfb697', water: '#6f9a8f', waterLight: '#b9d9cc' },
    props: ['boulder', 'gum', 'reed'], particles: ['dragonflies', 'leaves']
  });

  addScene('wombat', 4, 'moonlit-clearing', 'Moonlit Clearing', {
    habitats: ['forest', 'bush'], hazard: 'snake', night: true,
    landform: 'forest', palette: { skyTop: '#131c2f', skyBottom: '#2d4057', sun: '#f1edcd', glow: '#a9b7c9', cloud: '#3e5069', far: '#223246', mid: '#2b3c52', near: '#35475d', ground: '#344437', groundDark: '#202b23', detail: '#84947c', water: '#2b3c52', waterLight: '#7688a1' },
    props: ['gum', 'grass', 'burrow'], particles: ['fireflies', 'moths']
  });

  addScene('kookaburra', 0, 'river-gum-lookout', 'River Gum Lookout', {
    habitats: ['river', 'bush', 'riverbank'], hazard: 'snake', waterBand: true,
    landform: 'flat', palette: { skyTop: '#6eb5d9', skyBottom: '#e8f3e5', sun: '#fff8d5', glow: '#ffeba9', cloud: '#ffffff', far: '#82a57d', mid: '#6b8f69', near: '#577a57', ground: '#7b8155', groundDark: '#565c3b', detail: '#bac28e', water: '#5f909b', waterLight: '#b4dde2' },
    props: ['gum', 'reed', 'log'], particles: ['birds', 'leaves']
  });

  addScene('kookaburra', 1, 'dry-sclerophyll', 'Dry Sclerophyll', {
    habitats: ['bush', 'forest'], hazard: 'snake',
    landform: 'forest', palette: { skyTop: '#78aec9', skyBottom: '#e5e6c9', sun: '#fff5c9', glow: '#f0d98d', cloud: '#f8f3e2', far: '#8d9a6d', mid: '#74825a', near: '#5d6c49', ground: '#7e7d50', groundDark: '#5b5a38', detail: '#b8b57c', water: '#7e7d50', waterLight: '#b8b57c' },
    props: ['gum', 'grass', 'rock'], particles: ['birds', 'seeds']
  });

  addScene('kookaburra', 2, 'paperbark-swamp', 'Paperbark Swamp', {
    habitats: ['wetland', 'billabong', 'river'], hazard: 'snake', waterBand: true,
    landform: 'flat', palette: { skyTop: '#7da9a7', skyBottom: '#d7e0c6', sun: '#f3eecb', glow: '#d6d9a3', cloud: '#e8ede0', far: '#7e9378', mid: '#687e64', near: '#566c52', ground: '#6c6f4c', groundDark: '#4c4f35', detail: '#a9aa78', water: '#6c8779', waterLight: '#b5cdb9' },
    props: ['paperbark', 'reed', 'log'], particles: ['dragonflies', 'mist']
  });

  addScene('kookaburra', 3, 'stone-country', 'Stone Country', {
    habitats: ['rock', 'desert', 'bush'], hazard: 'goanna',
    landform: 'cliffs', palette: { skyTop: '#63a0cb', skyBottom: '#edddbb', sun: '#fff4c9', glow: '#edcf8f', cloud: '#f9f0dc', far: '#a56f4e', mid: '#ba7e55', near: '#c98d5e', ground: '#c08a5d', groundDark: '#94623f', detail: '#e6bb8a', water: '#c08a5d', waterLight: '#e6bb8a' },
    props: ['boulder', 'spinifex', 'grass'], particles: ['birds', 'dust']
  });

  addScene('kookaburra', 4, 'sunrise-ridge', 'Sunrise Ridge', {
    habitats: ['bush', 'grassland', 'alpine'], hazard: 'magpie',
    landform: 'hills', palette: { skyTop: '#7a7fb0', skyBottom: '#f6b486', sun: '#ffeec2', glow: '#ffc181', cloud: '#e9a99a', far: '#7b7f8f', mid: '#8e8b86', near: '#9d967f', ground: '#7f8459', groundDark: '#5b603d', detail: '#b9bd87', water: '#7f8459', waterLight: '#b9bd87' },
    props: ['gum', 'grass', 'rock'], particles: ['birds', 'seeds']
  });

  addScene('emu', 0, 'mallee-scrub', 'Mallee Scrub', {
    habitats: ['scrub', 'desert', 'bush'], hazard: 'emu',
    landform: 'flat', palette: { skyTop: '#6f9fc6', skyBottom: '#eadfc0', sun: '#fff3c6', glow: '#efd492', cloud: '#f7eeda', far: '#9a8a63', mid: '#ab9465', near: '#b99e69', ground: '#bb955c', groundDark: '#916f40', detail: '#e3c58d', water: '#bb955c', waterLight: '#e3c58d' },
    props: ['mulga', 'spinifex', 'grass'], particles: ['dust', 'birds']
  });

  addScene('emu', 1, 'red-earth-plain', 'Red Earth Plain', {
    habitats: ['desert', 'scrub', 'grassland'], hazard: 'emu',
    landform: 'flat', palette: { skyTop: '#5f97c6', skyBottom: '#f0ddba', sun: '#fff4c9', glow: '#f2d393', cloud: '#faefd9', far: '#b06e48', mid: '#c17c4f', near: '#ce8a58', ground: '#c87c4b', groundDark: '#9c5a33', detail: '#efb47d', water: '#c87c4b', waterLight: '#efb47d' },
    props: ['spinifex', 'termite', 'rock'], particles: ['dust', 'birds']
  });

  addScene('emu', 2, 'grass-seed-heads', 'Grass Seed Heads', {
    habitats: ['grassland', 'scrub'], hazard: 'emu',
    landform: 'hills', palette: { skyTop: '#7ab1d0', skyBottom: '#e8f0d5', sun: '#fff6cf', glow: '#f2e0a0', cloud: '#fbf7e8', far: '#a5a46e', mid: '#8f9060', near: '#797c50', ground: '#9a9659', groundDark: '#747044', detail: '#d6cf8b', water: '#9a9659', waterLight: '#d6cf8b' },
    props: ['grass', 'gum', 'rock'], particles: ['seeds', 'birds']
  });

  addScene('emu', 3, 'dust-storm', 'Dust Storm', {
    habitats: ['desert', 'scrub'], hazard: 'emu', haze: true,
    landform: 'flat', palette: { skyTop: '#b98a5c', skyBottom: '#e0bd8f', sun: '#e8c48f', glow: '#d8a76d', cloud: '#c99f72', far: '#a57c58', mid: '#b88b60', near: '#c99a6b', ground: '#bb8a5d', groundDark: '#93673f', detail: '#d9b183', water: '#bb8a5d', waterLight: '#d9b183' },
    props: ['spinifex', 'saltbush', 'rock'], particles: ['dust', 'seeds']
  });

  addScene('emu', 4, 'night-sky-plain', 'Night Sky Plain', {
    habitats: ['desert', 'night', 'grassland'], hazard: 'emu', night: true,
    landform: 'flat', palette: { skyTop: '#0d1730', skyBottom: '#23375a', sun: '#eef0d6', glow: '#9fb3d4', cloud: '#2f4463', far: '#24384f', mid: '#2b4056', near: '#33495f', ground: '#3a4550', groundDark: '#252e36', detail: '#7d8a92', water: '#2b4056', waterLight: '#7488a6' },
    props: ['spinifex', 'rock', 'grass'], particles: ['stars', 'moths']
  });

  addScene('quokka', 0, 'rottnest-beach', 'Rottnest Beach', {
    habitats: ['coast', 'beach'], hazard: 'crab', waterBand: true,
    landform: 'waves', palette: { skyTop: '#4fb4d9', skyBottom: '#d8f5f2', sun: '#fffbe0', glow: '#ffe9a7', cloud: '#ffffff', far: '#2a9bb4', mid: '#35b3c2', near: '#5fcfd0', ground: '#f4e3bb', groundDark: '#d5bf8f', detail: '#fff8e6', water: '#2fb4c8', waterLight: '#b5f0ed' },
    props: ['palm', 'grass', 'rock'], particles: ['birds', 'spray']
  });

  addScene('quokka', 1, 'turquoise-reef', 'Turquoise Reef', {
    habitats: ['reef', 'ocean'], hazard: 'puffer', underwater: true,
    landform: 'seabed', palette: { skyTop: '#1f8fa1', skyBottom: '#5fd0c9', sun: '#e8fff7', glow: '#a5f0e2', cloud: '#a5f0e2', far: '#2b8f92', mid: '#237b80', near: '#1c686d', ground: '#e0d6b2', groundDark: '#b9ad86', detail: '#fff4da', water: '#27a6ad', waterLight: '#a8f0e5' },
    props: ['coral', 'seagrass', 'rock'], particles: ['fish', 'bubbles']
  });

  addScene('quokka', 2, 'limestone-headland', 'Limestone Headland', {
    habitats: ['coast', 'rock'], hazard: 'magpie', waterBand: true,
    landform: 'cliffs', palette: { skyTop: '#57a8d0', skyBottom: '#ddf0ea', sun: '#fff8d7', glow: '#ffe9a6', cloud: '#ffffff', far: '#3f94aa', mid: '#5aa9b4', near: '#7dc2c2', ground: '#e7ddc1', groundDark: '#bfb393', detail: '#fff8e9', water: '#3fa6b7', waterLight: '#b8ecec' },
    props: ['grass', 'boulder', 'kelp'], particles: ['birds', 'spray']
  });

  addScene('quokka', 3, 'seagrass-meadow', 'Seagrass Meadow', {
    habitats: ['reef', 'ocean'], hazard: 'jelly', underwater: true,
    landform: 'seabed', palette: { skyTop: '#287f86', skyBottom: '#6cc0a9', sun: '#e3fbec', glow: '#a8e8c9', cloud: '#a8e8c9', far: '#357f70', mid: '#2c6d61', near: '#245c53', ground: '#c9c39a', groundDark: '#9d9874', detail: '#e8e2bb', water: '#3a9d93', waterLight: '#b4ead9' },
    props: ['seagrass', 'coral', 'rock'], particles: ['fish', 'bubbles']
  });

  addScene('quokka', 4, 'sunset-bay', 'Sunset Bay', {
    habitats: ['coast', 'ocean'], hazard: 'crab', waterBand: true,
    landform: 'waves', palette: { skyTop: '#59518c', skyBottom: '#f5a173', sun: '#ffe3a8', glow: '#ffb679', cloud: '#d98f8a', far: '#4d7389', mid: '#5b8795', near: '#7ba3a4', ground: '#d9b78d', groundDark: '#b2936d', detail: '#f6dcc0', water: '#5b8fa0', waterLight: '#e7b48d' },
    props: ['palm', 'rock', 'grass'], particles: ['birds', 'spray']
  });

  addScene('bilby', 0, 'moonlit-dunes', 'Moonlit Dunes', {
    habitats: ['desert', 'night'], hazard: 'snake', night: true,
    landform: 'dunes', palette: { skyTop: '#101a33', skyBottom: '#2b3f60', sun: '#f0eed4', glow: '#a9bad7', cloud: '#354966', far: '#5b4c57', mid: '#6f5a5b', near: '#83695f', ground: '#8d6a52', groundDark: '#634a3a', detail: '#b19379', water: '#6f5a5b', waterLight: '#9b8794' },
    props: ['spinifex', 'saltbush', 'burrow'], particles: ['stars', 'moths']
  });

  addScene('bilby', 1, 'saltbush-night', 'Saltbush Night', {
    habitats: ['desert', 'night', 'scrub'], hazard: 'snake', night: true,
    landform: 'flat', palette: { skyTop: '#131f36', skyBottom: '#33475f', sun: '#eef0d8', glow: '#a7b7c9', cloud: '#3c5168', far: '#4e5a52', mid: '#5d6657', near: '#6c735e', ground: '#77735a', groundDark: '#53503e', detail: '#a29e80', water: '#5d6657', waterLight: '#8e9583' },
    props: ['saltbush', 'spinifex', 'burrow'], particles: ['stars', 'fireflies']
  });

  addScene('bilby', 2, 'sturt-desert-pea', 'Sturt Desert Pea', {
    habitats: ['desert'], hazard: 'snake',
    landform: 'dunes', palette: { skyTop: '#595a92', skyBottom: '#f4b285', sun: '#ffe9b8', glow: '#ffc48c', cloud: '#dba79f', far: '#9a664f', mid: '#b07958', near: '#c18b62', ground: '#bf8158', groundDark: '#94603f', detail: '#f0b987', water: '#bf8158', waterLight: '#f0b987' },
    props: ['flower', 'spinifex', 'saltbush'], particles: ['moths', 'dust']
  });

  addScene('bilby', 3, 'starry-plain', 'Starry Plain', {
    habitats: ['desert', 'night', 'grassland'], hazard: 'snake', night: true,
    landform: 'flat', palette: { skyTop: '#0c1428', skyBottom: '#263a57', sun: '#eff1da', glow: '#a3b8d6', cloud: '#2c405c', far: '#35404a', mid: '#414b52', near: '#4d575c', ground: '#5a5b50', groundDark: '#3d3e36', detail: '#8a8c78', water: '#414b52', waterLight: '#74809a' },
    props: ['spinifex', 'grass', 'rock'], particles: ['stars', 'moths']
  });

  addScene('bilby', 4, 'dawn-burrow', 'Dawn Burrow', {
    habitats: ['desert', 'scrub'], hazard: 'snake',
    landform: 'dunes', palette: { skyTop: '#6e6a9b', skyBottom: '#f2c596', sun: '#ffe9bd', glow: '#ffd09a', cloud: '#dbb5a6', far: '#a17a5f', mid: '#b78b66', near: '#c99d71', ground: '#c08c60', groundDark: '#966843', detail: '#ebbe93', water: '#c08c60', waterLight: '#ebbe93' },
    props: ['burrow', 'spinifex', 'saltbush'], particles: ['birds', 'dust']
  });

  addScene('dolphin', 0, 'coral-sea-sunbeams', 'Coral Sea Sunbeams', {
    habitats: ['reef', 'ocean'], hazard: 'puffer', underwater: true,
    landform: 'seabed', palette: { skyTop: '#1f9fae', skyBottom: '#6fe0d6', sun: '#f2fff9', glow: '#b9fff2', cloud: '#b9fff2', far: '#2f8f92', mid: '#257b80', near: '#1d686d', ground: '#efe2bd', groundDark: '#c4b58c', detail: '#fff6dc', water: '#27b6bc', waterLight: '#b8fff0' },
    props: ['coral', 'seagrass', 'rock'], particles: ['fish', 'bubbles']
  });

  addScene('dolphin', 1, 'kelp-forest-drift', 'Kelp Forest Drift', {
    habitats: ['ocean', 'reef'], hazard: 'jelly', underwater: true,
    landform: 'seabed', palette: { skyTop: '#1f6f6b', skyBottom: '#5fae8f', sun: '#e4fbe8', glow: '#a8e5c2', cloud: '#a8e5c2', far: '#2e6f5d', mid: '#265e4f', near: '#1d4d41', ground: '#b9ae83', groundDark: '#8e8562', detail: '#e3d9ae', water: '#3a8f7a', waterLight: '#a8e2c2' },
    props: ['kelp', 'seagrass', 'rock'], particles: ['fish', 'bubbles']
  });

  addScene('dolphin', 2, 'open-ocean-blue', 'Open Ocean Blue', {
    habitats: ['ocean'], hazard: 'stingray', underwater: true,
    landform: 'seabed', palette: { skyTop: '#0d4a7a', skyBottom: '#2f8fc2', sun: '#e6f9ff', glow: '#9fdcff', cloud: '#9fdcff', far: '#1d5f8a', mid: '#174e72', near: '#123e5c', ground: '#8fa3ad', groundDark: '#6d7f88', detail: '#cfe2e8', water: '#1d6f9c', waterLight: '#8fd4ef' },
    props: ['seagrass', 'rock', 'kelp'], particles: ['fish', 'bubbles']
  });

  addScene('dolphin', 3, 'shipwreck-reef', 'Shipwreck Reef', {
    habitats: ['reef', 'ocean'], hazard: 'crab', underwater: true,
    landform: 'seabed', palette: { skyTop: '#1c5b6b', skyBottom: '#4da3a0', sun: '#dffaf2', glow: '#9fe0d0', cloud: '#9fe0d0', far: '#2b6a6a', mid: '#235858', near: '#1b4747', ground: '#c2b184', groundDark: '#96865f', detail: '#ead9aa', water: '#2f8a86', waterLight: '#a7ded4' },
    props: ['wreck', 'coral', 'rock'], particles: ['bubbles', 'fish']
  });

  addScene('dolphin', 4, 'deep-blue-night', 'Deep Blue Night', {
    habitats: ['ocean', 'night', 'reef'], hazard: 'jelly', underwater: true, night: true,
    landform: 'seabed', palette: { skyTop: '#06182f', skyBottom: '#0f3a55', sun: '#dceef5', glow: '#7fa9c2', cloud: '#123a52', far: '#0e3348', mid: '#0b293b', near: '#081e2c', ground: '#3d4a55', groundDark: '#2a343d', detail: '#8198a4', water: '#0d3f5a', waterLight: '#6fa8bd' },
    props: ['kelp', 'coral', 'rock'], particles: ['bubbles', 'fireflies']
  });

  ANIMALS.forEach(function (animal) {
    animal.sceneIds = Object.keys(SCENES).filter(function (id) {
      return SCENES[id].animal === animal.id;
    });
  });

  window.KoalaData = {
    ANIMALS: ANIMALS,
    SCENES: SCENES,
    BOSSES: BOSSES
  };
})();
