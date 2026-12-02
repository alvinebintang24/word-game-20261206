// Lantern Words — main loop. One file, one job: wire input, lanterns,
// spelling and the night clock together, and drive the render loop.
import { NIGHT_SECONDS, VIEW_H, VIEW_W } from './config.js';
import { createInput, drain } from './input.js';
import { createState, resetRun, setBanner } from './state.js';
import { makeRng } from './random.js';
import { drawLetter, maybeSpawnComet, topUpLanterns, updateComet, updateLanterns } from './lanterns.js';
import { handleClick, submitWord, typeLetter, undoLetter } from './spelling.js';
import { updateBursts, updateFloaters } from './constellations.js';
import { render } from './render.js';
import { applyScene } from './scenes.js';
import { ensureAudio, setMuted, sfxDawn, sfxNight } from './audio.js';

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const sceneName = params.get('scene');
const seed = Number(params.get('seed') || 20261206);

const state = createState(seed);
const rng = makeRng(seed);
const input = createInput(canvas);

// A small read-only handle for automated play-testing (lets a test read
// the lanterns and the score); it changes nothing about the game.
window.__lanternWords = { state, VERSION: 'lantern-words-1' };

topUpLanterns(rng, state);
if (sceneName) {
  applyScene(state, rng, sceneName);
}

function advanceNight() {
  if (state.night >= 5) {
    state.phase = 'dawn';
    state.dawnWin = state.stars >= state.starsGoal;
    state.dawnAt = state.time;
    sfxDawn();
    return;
  }
  state.night += 1;
  state.nightLeft = NIGHT_SECONDS;
  state.comet = null;
  state.cometUsedThisNight = false;
  state.cometPending = false;
  state.current = [];
  for (const l of state.lanterns) {
    l.used = false;
    l.letter = drawLetter(rng, state.night);
  }
  setBanner(state, `NIGHT ${state.night} — THE SKY DARKENS, LANTERNS FLY FASTER`);
  sfxNight();
}

function handleKey(key) {
  if (key === 'H' || key === 'R' || key === 'M') {
    // H, R and M are letters too: when a free lantern carries the letter,
    // typing it wins and the hotkey waits. Otherwise the hotkey fires.
    if (state.phase !== 'dawn' && !state.showHelp && typeLetter(state, key)) return;
  }
  if (key === 'H') {
    state.showHelp = !state.showHelp;
    return;
  }
  if (key === 'R') {
    if (state.phase === 'dawn' || state.time > 0) {
      resetRun(state);
      topUpLanterns(rng, state);
      setBanner(state, 'NIGHT 1 — SPELL WORDS, LIGHT STARS');
    }
    return;
  }
  if (key === 'M') {
    state.muted = !state.muted;
    setMuted(state.muted);
    return;
  }
  if (state.phase === 'dawn') return;
  if (state.showHelp) {
    if (key === 'Enter' || key === 'Escape') state.showHelp = false;
    return;
  }
  if (key === 'Enter') submitWord(state);
  else if (key === 'Backspace') undoLetter(state);
  else if (key === 'Escape') state.showHelp = true;
  else if (/^[A-Z]$/.test(key)) typeLetter(state, key);
}

function handlePointer(x, y) {
  ensureAudio();
  if (state.phase === 'dawn') return;
  if (state.showHelp) {
    state.showHelp = false;
    return;
  }
  // The '?' help button, top-left under the combo meter.
  if (x >= 28 && x <= 62 && y >= 132 && y <= 162) {
    state.showHelp = true;
    return;
  }
  handleClick(state, x, y);
}

let last = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  const { clicks, keys } = drain(input);
  for (const key of keys) handleKey(key);
  for (const c of clicks) handlePointer(c.x, c.y);

  if (!state.frozen && state.phase === 'playing' && !state.showHelp) {
    state.time += dt;
    state.nightLeft -= dt;
    updateLanterns(rng, state, dt);
    topUpLanterns(rng, state);
    maybeSpawnComet(rng, state);
    updateComet(state, dt);
    updateBursts(state, dt);
    updateFloaters(state);
    if (state.nightLeft <= 0) advanceNight();
  } else if (state.frozen) {
    // A still scene: one fixed frame, no clock, no drift.
    updateBursts(state, 0);
  }

  render(ctx, state, rng);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
