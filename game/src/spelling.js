// Lantern Words — spelling. One file, one job: build the current word
// from clicks and keystrokes, validate it, score it, and light it.
import { RARE_LETTERS, starsForLength } from './config.js';
import { addFloater, setMessage } from './state.js';
import { hasRareLetter, isPalindrome, isWord } from './words.js';
import {
  cometAt,
  freeLanternWithLetter,
  lanternAt,
  releasePicked,
} from './lanterns.js';
import { sfxChain, sfxComet, sfxFizzle, sfxIgnite, sfxPick } from './audio.js';

// Pick a lantern into the current word. Clicking the last-picked lantern
// again undoes it; any other picked lantern is already spent.
export function pickLantern(state, lantern) {
  const last = state.current[state.current.length - 1];
  if (last && last.lanternId === lantern.id) {
    undoLetter(state);
    return;
  }
  if (lantern.used) return;
  lantern.used = true;
  state.current.push({ letter: lantern.letter, lanternId: lantern.id, x: lantern.x, y: lantern.y });
  sfxPick();
}

// Type a letter: take the nearest free lantern carrying it.
// Returns true when a letter was picked.
export function typeLetter(state, letter) {
  if (state.cometPending) {
    // The comet is a wild: any typed letter rides it.
    state.current.push({ letter, lanternId: 'comet', x: state.comet.x, y: state.comet.y });
    state.comet = null;
    state.cometUsedThisNight = true;
    state.cometPending = false;
    sfxComet();
    return true;
  }
  const lantern = freeLanternWithLetter(state, letter);
  if (!lantern) {
    setMessage(state, `No free ${letter} lantern in the sky`, 'info');
    return false;
  }
  pickLantern(state, lantern);
  return true;
}

// Undo the last picked letter.
export function undoLetter(state) {
  const last = state.current.pop();
  if (!last) return;
  if (last.lanternId !== 'comet') {
    const lantern = state.lanterns.find((l) => l.id === last.lanternId);
    if (lantern) lantern.used = false;
  }
  sfxPick();
}

// Handle a click: comet first, then lanterns.
export function handleClick(state, x, y) {
  if (cometAt(state, x, y)) {
    state.cometPending = true;
    setMessage(state, 'COMET LANTERN — type any letter, it becomes wild', 'good');
    sfxComet();
    return;
  }
  const lantern = lanternAt(state, x, y);
  if (lantern) pickLantern(state, lantern);
}

// Score a valid word: length stars, rare letters double, chaining builds
// the combo, a palindrome adds a mirror star.
export function scoreWord(state, word) {
  const base = starsForLength(word.length);
  const rare = hasRareLetter(word) ? 2 : 1;
  const chained = state.chainLetter !== null && word[0] === state.chainLetter;
  const combo = chained ? state.combo + 1 : 1;
  const mirror = isPalindrome(word) ? 1 : 0;
  const stars = base * rare * combo + mirror;
  return { base, rare, chained, combo, mirror, stars };
}

// Submit the current word (Enter).
export function submitWord(state) {
  const word = state.current.map((c) => c.letter).join('');
  if (word.length < 3) {
    setMessage(state, 'Too short — spell at least 3 letters', 'info');
    return false;
  }
  if (!isWord(word)) {
    // Fizzle: the lanterns dim, the combo resets, the reason is on screen.
    setMessage(state, `"${word}" is not a word — the lanterns dim`, 'bad');
    releasePicked(state);
    state.current = [];
    state.combo = 0;
    sfxFizzle();
    return false;
  }
  const result = scoreWord(state, word);
  state.combo = result.combo;
  state.bestCombo = Math.max(state.bestCombo, result.combo);
  state.chainLetter = word[word.length - 1];
  state.stars += result.stars;
  state.totalWords += 1;
  state.wordsSpelled.push(word);
  if (word.length > state.longestWord.length) state.longestWord = word;
  if (word.length >= state.bestWord.length) state.bestWord = word;

  // Light the constellation: the picked lanterns burst into stars and
  // the word is written across the sky in light.
  const points = state.current.map((c) => ({ x: c.x, y: c.y }));
  state.constellations.push({ word, points, born: state.time, hue: 45 });
  for (const p of points) {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + state.time;
      state.bursts.push({
        x: p.x, y: p.y,
        vx: Math.cos(a) * (40 + i * 8), vy: Math.sin(a) * (40 + i * 8),
        born: state.time, life: 0.9, hue: 45, size: 2 + (i % 3),
      });
    }
  }
  // The lit lanterns float away; fresh ones drift in behind them.
  for (const c of state.current) {
    if (c.lanternId === 'comet') continue;
    const lantern = state.lanterns.find((l) => l.id === c.lanternId);
    if (lantern) {
      lantern.leaving = true;
      lantern.leaveAt = state.time;
    }
  }
  const midX = points.reduce((s, p) => s + p.x, 0) / points.length;
  const midY = points.reduce((s, p) => s + p.y, 0) / points.length;
  let floater = `CONSTELLATION LIT  +${result.stars} STARS`;
  if (result.rare === 2) floater += '  ·  RARE x2';
  if (result.chained) floater += `  ·  CHAIN x${result.combo}`;
  if (result.mirror === 1) floater += '  ·  MIRROR STAR';
  addFloater(state, floater, midX, Math.max(90, midY - 70), '#ffd76a', true);
  setMessage(state, `"${word}" lights the sky — ${result.stars} stars`, 'good');
  state.current = [];
  sfxIgnite();
  if (result.chained) sfxChain();
  return true;
}
