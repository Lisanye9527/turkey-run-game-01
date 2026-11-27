[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Lisanye9527/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Lisanye9527/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# Gobble Dash — The Great Thanksgiving Escape

An original 2D browser game built for the [make.fun](https://make.fun/bounty/turkey-run-game-01) bounty **turkey-run-game-01**.

You are the turkey, and dinner is at six. Farmer Bram is right behind you with a carving knife. Sprint 1,500 metres from the farmyard, past the farmhouse kitchen, to the cornfield gate: jump the glowing oven, duck the falling carving knives, hop the pumpkins and hay bales, and grab corn on the way for points. Get caught three times — or let Bram close the gap — and it's the table for you.

## Play

Serve the `game/` folder with any static file server and open `game/index.html` in desktop Chrome. The game is fully offline: every sprite is drawn on canvas and every sound is synthesised with WebAudio, so it makes no network requests.

- **↑ / W / Space** — jump (press again mid-air for a double jump)
- **↓ / S** — duck
- **Click / Enter** — start, and restart after the end screen

## Layout

- `game/index.html` — the page
- `game/src/main.js` — entry point: input, game loop, demo modes (`?demo=play`, `?demo=end`, `?demo=win`, each with `&seed=`)
- `game/src/run.js` — the simulation: turkey physics, Bram's pursuit, spawning, collisions
- `game/src/actors.js` — all canvas artwork: turkey, farmer, oven, knives, corn, scenery
- `game/src/screens.js` — title screen, HUD, and the caught / escaped end screens
- `game/src/audio.js` — WebAudio sound effects, no audio files
- `game/src/tuning.js`, `game/src/rng.js` — shared constants and the seeded random generator
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the output directory and writes `dossier.json` via `vendor/makefun-game.ts`
- `screenshots/` — real renders of the game, taken by its maker

## Hand in locally

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see `LICENSE`.
