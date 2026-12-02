# Lantern Words

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/alvinebintang24/word-game-20261206/rank.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/alvinebintang24/word-game-20261206/reward.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A night sky over a quiet hill. Paper lanterns drift across the dark, each
carrying one big letter. Spell real words from them — every word you spell
**ignites into a glowing constellation** that stays in the sky. Light 100
stars before dawn breaks.

Built for the make.fun competition
[Build a Word Game People Want to Play](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

## How to play

- **Click lanterns** (or **type letters**) to spell a real word, then press
  **Enter** — the word lights up as a constellation.
- **Backspace** undoes a letter, **R** restarts, **H** shows the how-to panel.
- **Length pays:** 3 letters = 1 star, 4 = 2, 5 = 4, 6+ = 7.
- **Rare letters** (J, Q, X, Z) double the whole word's stars.
- **Palindromes** earn a bonus mirror star.
- **Chain:** start a word with the last letter of the previous word and the
  combo climbs — x2, x3, x4…
- **Comet:** once a night a golden comet lantern flies by. Click it, then
  type any letter — it becomes wild.
- A wrong word **fizzles**: the lanterns dim and the combo resets.
- Five nights of 60 seconds. Each night the sky darkens, lanterns drift
  faster, and vowels grow scarce. Dawn after night 5 ends the game.

## The twist

The wordplay is spelling-to-light: words are not scored and forgotten, they
are drawn into the sky as constellations, with the word itself written in
light. The sky you finish with is a map of every word you spelled.

## Run it

No build step, no network. Serve `game/` with any static server:

```sh
node serve.ts
# open http://localhost:8080
```

Or open `game/index.html` through any static file server. All art is
hand-drawn on canvas and all sound is synthesised Web Audio — no audio
files, no images, no libraries.

## Files

| File | Job |
|---|---|
| `game/index.html` | Page, canvas 1280x800, module entry |
| `game/src/config.js` | Tuning constants + night palettes |
| `game/src/random.js` | Seeded RNG for reproducible scenes |
| `game/src/audio.js` | Synthesised Web Audio chimes |
| `game/src/input.js` | Keyboard + mouse intents |
| `game/src/state.js` | Shared state + fresh-run factory |
| `game/src/words.js` | The word list + lookup and scoring helpers |
| `game/src/lanterns.js` | Lantern drift, spawn, comet |
| `game/src/spelling.js` | Word building, validation, chaining, scoring |
| `game/src/constellations.js` | Lit words, star bursts, floaters |
| `game/src/render.js` | All canvas drawing + HUD |
| `game/src/scenes.js` | Named scene seeds (`?scene=…`) |
| `game/src/main.js` | Game loop, night flow, dawn |
| `main.ts` | Hand-in program (copies game + screenshots, writes dossier) |
| `serve.ts` | Local static server for play-testing |

## License

MIT — see `LICENSE`.
