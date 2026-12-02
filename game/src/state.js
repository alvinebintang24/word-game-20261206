// Lantern Words — game state. One file, one job: the single state object
// every module reads and writes, plus the factory that starts a fresh run.
import { NIGHTS, NIGHT_SECONDS, STARS_GOAL } from './config.js';

export function createState(seed) {
  return {
    seed,
    phase: 'playing', // 'playing' | 'dawn'
    showHelp: true, // how-to panel open at the start
    frozen: false, // scene mode: render one fixed frame, no timer
    time: 0, // seconds since the run began
    stars: 0,
    starsGoal: STARS_GOAL,
    night: 1,
    nights: NIGHTS,
    nightLeft: NIGHT_SECONDS,
    combo: 0, // current chain multiplier (1 = no chain yet)
    bestCombo: 0,
    chainLetter: null, // last letter of the previous word; chain from it
    current: [], // picked letters: {letter, lanternId, x, y}
    wordsSpelled: [], // lit words in order
    bestWord: '',
    longestWord: '',
    totalWords: 0,
    constellations: [], // {word, points: [{x, y}], born, hue}
    bursts: [], // sparkle particles {x, y, vx, vy, born, life, hue, size}
    floaters: [], // rising texts {text, x, y, born, color, big}
    message: '', // feedback line above the word tray
    messageBorn: -99,
    messageKind: '', // 'good' | 'bad' | 'info'
    banner: 'NIGHT 1 — SPELL WORDS, LIGHT STARS',
    bannerBorn: 0,
    lanterns: [], // drifting lanterns
    nextLanternId: 1,
    comet: null, // golden wild lantern {id, x, y, vx, r}
    cometUsedThisNight: false,
    cometPending: false, // comet clicked: the next typed letter is the wild
    dawnWin: false,
    dawnAt: 0,
    muted: false,
  };
}

// Start a fresh run, keeping the seed so the sky replays the same way.
export function resetRun(state) {
  const fresh = createState(state.seed);
  fresh.showHelp = false;
  Object.keys(fresh).forEach((k) => {
    state[k] = fresh[k];
  });
  state.banner = 'NIGHT 1 — SPELL WORDS, LIGHT STARS';
  state.bannerBorn = state.time;
}

// A rising text that fades after ~1.6 seconds.
export function addFloater(state, text, x, y, color, big) {
  state.floaters.push({ text, x, y, born: state.time, color, big: !!big });
}

// The feedback line above the word tray.
export function setMessage(state, text, kind) {
  state.message = text;
  state.messageBorn = state.time;
  state.messageKind = kind || 'info';
}

// A big centre banner (night changes, dawn).
export function setBanner(state, text) {
  state.banner = text;
  state.bannerBorn = state.time;
}
