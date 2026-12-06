# Koala Jump

Koala Jump is a kid-friendly Australian endless runner. Choose an Aussie animal, race through five animal-specific trails, collect your animal's own trail pickups, jump over local hazards, and out-bounce a boss at the end of every level. The further you go, the harder the trails become.

**Play the live game:** https://222894fb0a4c4da6.c5l2ubnmx35l.opentunnel.xyz

The same host also serves the frozen original game at `/classic/`.

## Contents

- [Highlights](#highlights)
- [Animals](#animals)
- [Backdrops](#backdrops)
- [Bosses](#bosses)
- [How to play](#how-to-play)
- [Progression and scoring](#progression-and-scoring)
- [Leaderboard, daily and weekly play](#leaderboard-daily-and-weekly-play)
- [Learning and facts](#learning-and-facts)
- [Wardrobe and trail tokens](#wardrobe-and-trail-tokens)
- [Settings and accessibility](#settings-and-accessibility)
- [Device support](#device-support)
- [Project structure](#project-structure)
- [Running locally](#running-locally)
- [API](#api)
- [Data and privacy](#data-and-privacy)
- [Testing](#testing)
- [Deployment notes](#deployment-notes)
- [Credits](#credits)

## Highlights

- Eleven playable Australian animals, each with its own five bespoke trail scenes.
- Fifty-five unique scenes and thirteen Australian boss animals with habitat matching.
- Unlimited level cycles with progressively harder speeds, hazards and boss phases.
- One-button controls on phones: tap to jump, hold for a higher jump.
- A global score leaderboard with all-time and weekly views, built on SQLite.
- Daily seeded challenge with the same layout for everyone for that UTC day.
- Persistent Trail Map with 1-3 stars per scene and per-animal best scores.
- A Fact Book that fills up as you learn about animals, scenes and bosses.
- Trail tokens from collectibles, spendable in the Wardrobe on cosmetic hats.
- Shareable score cards and a short first-run tutorial.
- Device-aware layouts for iPhone, iPad and computer in portrait or landscape.
- Optional on-screen Attack control: throw or spit at hazards, with three hits needed for a boss. Off by default.
- Enemies throw low fireballs that can be jumped over or blocked with the optional attack; from level 4 they fire two at a time.
- From level 6, enemies also lob explosives that land, fuse, and blow up. They can be jumped or defused with the attack.

## Animals

| Animal | Passive perk |
| --- | --- |
| Koala | Gum Magnet: larger collectible pickup range |
| Kangaroo | Big Hop: slightly higher jumps |
| Platypus | Bill Glide: hold while falling to float down |
| Echidna | Spike Guard: first hit each level is ignored |
| Tasmanian Devil | Fearsome Growl: bosses wind up more slowly |
| Wombat | Boss Snack: restores one heart at the start of a boss |
| Kookaburra | Feather Float: brief mid-air hover on hold |
| Emu | Long Stride: more forgiving jump and landing timing |
| Quokka | Golden Find: every twelfth collectible is golden |
| Bilby | Big Ears: hazards shimmer with an early warning |
| Dolphin | Wave Rider: higher jumps in ocean levels |

Koala is the default. Its first three levels are the original Uluru Sunset, Gum Tree Gully and Golden Coast, followed by two new koala trails. Every other animal has its own set of five unique backdrops.

### Character pickups

| Animal | Pickup |
| --- | --- |
| Koala | Gum leaves |
| Kangaroo | Grass tufts |
| Platypus | Bubbles |
| Echidna | Ants |
| Tasmanian Devil | Berries |
| Wombat | Grass tufts |
| Kookaburra | Feathers |
| Emu | Seeds |
| Quokka | Shells |
| Bilby | Seeds |
| Dolphin | Bubbles |

## Backdrops

The scene roster spans iconic and lesser-known Australian environments, including:

- Uluru at sunset, the Red Centre, spinifex plains and desert nights.
- Gum tree bushland, forests, granite country, escarpments and sand dunes.
- Billabongs, rivers, reed beds, creeks and wetlands.
- The coast, headlands, Rottnest-style beaches and sunken reefs.
- Kelp forests, open ocean, shipwreck reefs and a glowing deep-blue night.
- Alpine and rainforest scenes for the Tasmanian Devil and other animals.

All scenes are rendered procedurally from data-driven palettes, landforms, props, particles and lighting, with no shared backdrop scenes between animals.

## Bosses

Enemies attack with low fireballs. They are telegraphed with an orange glow and can be jumped; the optional ATTACK button can also block them. From level 4 enemies fire two fireballs per volley, and from level 6 they also throw lobbed explosives that blow up after landing. Bosses fire volleys and throw explosives in later cycles too.

Each level ends with a boss. Thirteen Australian species are in the shared pool, and each scene only spawns bosses that fit its habitat:

Wombat, Kangaroo, Emu, Cassowary, Saltwater Crocodile, Great White Shark, Hammerhead Shark, Tiger Shark, Humpback Whale, Bottlenose Dolphin, Jellyfish, Wedge-tailed Eagle, Tasmanian Devil.

Ocean scenes cannot spawn land bosses. From cycle two onward bosses may need more than one well-timed jump; cycle five bosses can take three rounds.

## How to play

- **Tap anywhere** to jump.
- **Hold** for a higher jump.
- Press **Space**, **Up** or **W** on a keyboard.
- Press **P** or **Escape** to pause.
- Press **M** to mute.
- Enter a name on the title screen to use on score cards and the leaderboard.
- Use the **Screen** switch on the title screen to choose Auto, Portrait or Landscape.
- Turn on **Attack** in Settings to show an on-screen ATTACK button. It removes normal hazards in one hit and chases a boss away after three.

Each animal has its own pickup: koala gum leaves, kangaroo and wombat grass tufts, platypus and dolphin bubbles, echidna ants, Tasmanian devil berries, kookaburra feathers, emu and bilby seeds, and quokka shells. Pickups float low enough to collect while running without jumping. Every pickup is worth exactly one point and one trail token. Every 25 pickups restores a heart when one is missing; the pickup streak changes the sound pitch but does not add score.

## Attack (optional)

**Attack is off by default.** Enable it in **Settings -> Attack button**.

When enabled, an ATTACK button appears in the bottom-right corner while playing. Each press throws a seed or spits a bubble at the next hazard:

- Normal hazards are removed in one hit.
- A boss needs three successful hits to be chased away.
- The button recharges over 3 seconds, shows the countdown, and does not jump the character.
- Jumping over a boss still works exactly as before.
- Attack projectiles can block enemy fireballs and defuse thrown explosives.

The attack is an optional assist and remains off for players who want the original jump-only challenge.

## Progression and scoring

Every run is endless until all three hearts are lost. Scores come from:

- Clearing hazards.
- Collecting your animal's pickups: 1 point each.
- Close calls and near misses.
- Boss clears, first-round boss clears, remaining hearts and no-hit levels.
- Collecting every token in a level and completing full five-level cycles.

The Trail Map records 1-3 stars for every scene:

- 1 star: scene cleared.
- 2 stars: cleared without taking a hit.
- 3 stars: cleared with three hearts and every token collected.

Per-animal best scores and levels are stored on the device and shown in the Trail Map.

## Leaderboard, daily and weekly play

- **Top Rangers:** global top 50, ranked by score only, with name, animal, levels completed, score and local date/time.
- **This week:** the same board filtered to the current UTC week (Monday to Sunday).
- **Daily challenge:** a UTC-date seeded run with a rotating animal. The trail layout is deterministic and the same for everyone that day. Open **Trail Map** to start it.
- Score posting is optional. A name is required to post, and no account or email is used.

## Learning and facts

- **Learn** on the title screen opens a short animal card with three facts.
- End-of-level field notes alternate between animal, scene and boss facts.
- The **Fact Book** keeps every discovered fact, grouped by Animals, Scenes and Bosses.
- Facts are curated in-game content with no external links.
- Uluru is a sacred place for Anangu people. Any future cultural content should be reviewed with appropriate cultural guidance.

## Wardrobe and trail tokens

Every collectible adds one trail token to a persistent wallet. Open **More -> Wardrobe** to spend tokens on cosmetic hats:

- Cork Hat
- Flower Crown
- Golden Crown
- Party Hat

Cosmetics are cosmetic only and are drawn on the title, in-game and on the share card.

## Settings and accessibility

Open **More -> Settings**, or **Pause -> Settings** while playing:

- Volume slider with a loud default.
- Sound on/off and a sound test.
- Quality: Auto, Low, Medium or High. Lower quality reduces the rendering resolution for smoother performance.
- Attack button toggle, off by default.
- How to play tutorial, replayable at any time.
- Reduced-motion preferences from the operating system are respected.

Audio is unlocked on the first tap or key press. On iPhone, if the game is silent, check the hardware silent switch and the in-game volume.

The game uses safe-area insets, large touch targets, keyboard focus styles and responsive portrait/landscape layouts. A name-entry mode keeps the input above the on-screen keyboard.

## Device support

- **iPhone:** phone layout, compact title in landscape, keyboard-safe name entry.
- **iPad:** larger tablet UI, larger cards and controls.
- **Computer/laptop:** landscape layout by default, even in a portrait-shaped window.
- **Screen switch:** Auto follows the physical orientation on iPhone/iPad; Portrait or Landscape locks the chosen layout. The choice is saved.
- iPad and computer use a framed portrait or landscape playfield when the chosen layout differs from the window orientation.

## Project structure

```
.
├── index.html, styles.css, game.js, art.js, audio.js   Original Classic build
├── classic/                                            Frozen Classic fallback
├── enhanced/                                           Current enhanced game
│   ├── index.html, styles.css, game.js
│   ├── art.js, audio.js, data.js
│   ├── scene-art.js, heroes.js, bosses.js, hazards.js
│   ├── facts.js
│   ├── server/
│   │   ├── server.js
│   │   ├── static.js
│   │   ├── leaderboard.js
│   │   └── validate.js
│   ├── test/server.test.js
│   └── package.json
└── assets/                                             Fonts and icons
```

The root game and `classic/` are the original three-level game. `enhanced/` is the current eleven-animal endless game. The public deployment serves `enhanced/` at `/` and `classic/` at `/classic/`.

## Running locally

Requirements: Node.js 24 or newer for the built-in `node:sqlite` support, or a static server for the original game.

### Original Classic build

```
python3 -m http.server 4317
```

Open `http://localhost:4317/`.

### Enhanced game (beta mode)

```
cd enhanced
npm start
```

Open `http://localhost:4318/` for the enhanced game. Beta mode also exposes `/classic/` for comparison.

### Enhanced game (public mode)

```
cd enhanced
npm run public
```

This serves the enhanced game at `/` and the frozen `classic/` directory at `/classic/` on port 4317. The classic directory must exist next to `enhanced/`, as it does in this repository.

### Database path

The SQLite database defaults to `~/.local/state/koala-jump/koala.db` and is created automatically. Override it with `KOALA_DB`:

```
KOALA_DB=/path/to/koala.db npm run public
```

The database is intentionally kept outside the served tree and outside this repository.

## API

The server exposes a small JSON API:

```
GET /api/health
GET /api/leaderboard?limit=50
GET /api/leaderboard?limit=50&period=weekly
POST /api/leaderboard
```

Example score:

```json
{
  "name": "Dolly the Dolphin",
  "animal": "dolphin",
  "score": 12345,
  "levels": 17,
  "durationMs": 960000,
  "clientId": "device-generated-id"
}
```

Names are normalized and validated to 2-24 characters; hashtags are allowed, for example `#1 Koala`. The server applies rate limits, duplicate suppression, score plausibility checks and a kid-safe name blocklist. The database stores a hashed client/IP value only for rate limiting, never a raw IP.

## Data and privacy

This repository intentionally contains no confidential data:

- No database file, player records, logs, environment files, private keys or certificates.
- No accounts, email addresses or passwords.
- Leaderboard names are user-entered display names and are public by design.
- The live SQLite database is stored outside the repository and is not committed.
- Local bests, stars, wallet, fact book, settings and cosmetics use browser localStorage.
- No third-party analytics, advertising or tracking scripts.

The live leaderboard currently keeps an all-time board and a current-week view. Moderation and removal of inappropriate names is manual.

## Testing

```
cd enhanced
npm test
```

The test suite covers health, score posting and ordering, weekly retrieval, validation, deduplication, static-serving safety and SQLite persistence. The game itself was additionally tested through browser automation at iPhone portrait/landscape, iPad portrait/landscape, and computer viewport sizes.

## Deployment notes

The public server is a single Node process that serves static files and the JSON API. It is designed to run behind a local or public TLS tunnel or reverse proxy.

A minimal systemd user service:

```ini
[Unit]
Description=Koala Jump game and leaderboard
After=network-online.target
Wants=network-online.target

[Service]
WorkingDirectory=/path/to/koala-jump/enhanced
Environment=KOALA_DB=/path/to/koala-jump-data/koala.db
ExecStart=/usr/bin/node /path/to/koala-jump/enhanced/server/server.js --mode public --port 4317
Restart=on-failure
RestartSec=2

[Install]
WantedBy=default.target
```

Keep the database directory outside the served `enhanced/` and `classic/` directories.

## Credits

- Design, code and procedural artwork: Koala Jump project.
- Fonts: Baloo 2 and Nunito, licensed under the SIL Open Font License. License files are included in `assets/fonts/`.
- All animals, plants, locations and facts are presented for playful educational purposes.

## License

No open-source license has been added to this repository yet. All rights are reserved by the repository owner unless a license is added.
