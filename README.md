# Bank the Pot — Or Mit Rows Away

[![competition](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/fouroneadoa/mit-rows-away/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/fouroneadoa/mit-rows-away/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)

A spot-the-difference game on Ba Sau's river ferry, built around one priced
decision: **bank the pot, or push the streak before Mit rows away with it.**

Mit claims the easiest change every 20 seconds. A wrong click lets Mit claim
at once and halves your unbanked pot. Each find grows the streak
(+200, +400, +600, +800...). Bank to keep it safe, or push for more.
Arm WAGER x2 to double your last find — but a miss gives Mit two claims.
FREEZE (-150) stops Mit for 20s, HINT (-150) fires a gold sonar ring,
CLUE (-80) names a kind and tier, BLINK (hold B, -2s) flashes the changed
panel so you can memorize it, and LOUPE (L) magnifies 2x. First to 5 claims
wins the crossing.

12 crossings x 12 changes = 144 changes (48 EASY + 48 MED + 48 HARD),
7 kinds (VANISHED / MOVED / RECOLOUR / GROWN / SWAPPED / FLIPPED / LIT),
8 tools, 48 memories. Each crossing shows 8 big changes on the panels;
4 smaller bonus changes complete its dozen in the atlas.

## Play

Open `game/index.html` in any desktop browser — static files, no network,
keyboard + mouse. Keys: B blink, H hint, F freeze, W wager, C clue,
K bank, L loupe, P pause, R restart, M mute, N next crossing, 1-9 jump
to an unlocked crossing. `?shot=1` to `?shot=4` open the four screenshot
states.

## Run the entry program

Node 22, standard library only:

    mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

It copies `game/` and `screenshots/` into the output directory
(`MAKEFUN_OUTPUT_DIR`, else `OUT_DIR`, else `/output`) and writes
`dossier.json` with the vendored make.fun library in `vendor/`.

## Layout

- `game/index.html` — shell, canvas, script order
- `game/js/scene-data.js` — 12 crossings, named props, 144-change catalogue
- `game/js/render-ferry.js` — the ferry world: directed light, three depth
  layers, hand grain, Ba Sau + Mit + Mun the cat
- `game/js/game-logic.js` — the priced-decision loop and shot states
- `game/js/audio.js` — WebAudio synth, no files
- `game/js/main.js` — HUD equations, rings, input, trophy

MIT licensed. All art, names and sounds are original and drawn in code.
