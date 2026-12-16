# SHUTTER — the photo is developing: one unfound difference fades every 10 seconds, catch it before it vanishes. 120 levels · 1,140 differences

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/competitions/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/LuYquan/best-spot-the-difference-game-20261216-0400/rank.svg)](https://make.fun/competitions/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/LuYquan/best-spot-the-difference-game-20261216-0400/reward.svg)](https://make.fun/competitions/best-spot-the-difference-game-20261216-0400)

SHUTTER is a spot-the-difference game about a photograph that has not finished developing. Two prints of the same scene sit side by side, and every ten seconds one difference you have not found yet fades a step — full colour, pale, faint, then a dashed ghost. The fading difference is marked in the right-hand print with a dashed frame, a draining ring and a FADING label; catch it before it ghosts for a bonus, or clear a static difference first to protect your combo, because a ghosted difference is still findable but pays nothing. The campaign runs 120 levels holding exactly 1,140 differences (6 per level at first, rising to 13), ten levels in each of twelve places — Night Market, Harbor Dawn, Tea House, Botanical Glasshouse, Old Town Alley, Seaside Pier, Mountain Village, Bookshop Lane, Festival Square, Desert Oasis, Snowy Station and Coral Cove — built from 28 hand-drawn Canvas props in 12 colour palettes, 336 object variants in all, about sixty props to a scene. Differences vanish, change colour, change size, flip, or gain and lose a detail. Progress, stars and best times save locally, and every finished level develops into a white results card with your grade, the delta against your best, and a bar chart of how long each difference took you, beside the photo album wall that fills in place by place.

## Run it

The game is static files with no build step and no network. Serve the `game/` folder with any static HTTP server and open it in a desktop browser:

```sh
cd game && python3 -m http.server 8080
# then open http://localhost:8080
```

Click either print to mark a difference. Keys: `H` hint, `P` pause, `R` restart, `M` album map, arrow keys move the focus ring, `Enter` taps. Campaign, Timed 90s, Daily and Zen modes are selectable under the prints. Screenshot staging lives at `?shot=cover`, `?shot=fade`, `?shot=map` and `?shot=results` (see `shots.json`).

## Handing it in

`main.ts` at the repository root copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Entered on [make.fun](https://make.fun/competitions/best-spot-the-difference-game-20261216-0400) for "Make the best spot the difference game".
