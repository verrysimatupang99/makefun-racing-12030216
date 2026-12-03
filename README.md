# Qhuya Marca Grand Prix

An original highland racing game for desktop Chrome, built as static browser files with a career of 18 sorties across 9 circuits, 8 distinct machines, 9 named rivals, 36 workshop parts, and 24 driving feats.

[![make.fun · best-racing-game-20261202-2000](https://make.fun/badge/best-racing-game-20261202-2000.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![rank](https://make.fun/badge/best-racing-game-20261202-2000/verrysimatupang99/makefun-racing-12030216/rank.svg)](https://make.fun/bounty/best-racing-game-20261202-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![reward](https://make.fun/badge/best-racing-game-20261202-2000/verrysimatupang99/makefun-racing-12030216/reward.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)

## Run locally

Run `node serve.ts` and open `http://localhost:8080` in desktop Chrome (or serve `game/` with any static HTTP server). Keyboard: WASD or arrows, Space to drift, Shift or E to boost, R to restart, Esc for the title. Mouse input is supported for menu play and optional steering.

## Hand-in

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

The entrypoint copies `game/` and `screenshots/` into the output directory and writes `dossier.json` with the unchanged make.fun dossier library.
