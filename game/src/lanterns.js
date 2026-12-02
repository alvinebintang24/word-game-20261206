// Lantern Words — lanterns. One file, one job: spawn, drift and retire the
// paper lanterns that carry the letters, plus the golden comet lantern.
import {
  COMET_DELAY_SECONDS,
  CONSONANTS,
  LANTERN_TARGET,
  NIGHT_SECONDS,
  VIEW_H,
  VIEW_W,
  driftForNight,
  vowelShare,
} from './config.js';

// Pick a letter for a fresh lantern: vowels get rarer as nights pass, and
// rare letters (J Q X Z) drift in only occasionally.
export function drawLetter(rng, night) {
  if (rng.chance(0.03)) return rng.pick(['J', 'Q', 'X', 'Z']);
  if (rng.chance(vowelShare(night))) return rng.pick('AEIOU'.split(''));
  return rng.pick(CONSONANTS.split(''));
}

export function makeLantern(rng, state, edge) {
  const night = state.night;
  const dir = rng.chance(0.5) ? 1 : -1;
  const speed = rng.range(14, 30) * driftForNight(night);
  const lantern = {
    id: state.nextLanternId++,
    letter: drawLetter(rng, night),
    x: edge === 'left' ? -40 : edge === 'right' ? VIEW_W + 40 : rng.range(80, VIEW_W - 80),
    y: rng.range(150, VIEW_H - 240),
    vx: dir * speed,
    vy: 0,
    r: rng.range(30, 38),
    hue: rng.range(28, 46), // warm paper tones
    bobPhase: rng.range(0, Math.PI * 2),
    bobAmp: rng.range(4, 10),
    used: false, // picked into the current word
    leaving: false, // floated away after being lit
    leaveAt: 0,
    seed: rng.range(0, 1000),
  };
  return lantern;
}

// Top up the sky to the target count, spawning across the sky so the
// first frame already shows a full field of letters to spell with.
export function topUpLanterns(rng, state) {
  const alive = state.lanterns.filter((l) => !l.leaving).length;
  for (let i = alive; i < LANTERN_TARGET; i++) {
    state.lanterns.push(makeLantern(rng, state));
  }
}

// Drift every lantern; bob gently; recycle ones that float off-screen.
export function updateLanterns(rng, state, dt) {
  for (const l of state.lanterns) {
    l.x += l.vx * dt;
    l.y += Math.sin(state.time * 1.2 + l.bobPhase) * l.bobAmp * dt * 0.6;
    if (l.leaving) {
      l.y -= 90 * dt;
      continue;
    }
    if (l.x < -70 || l.x > VIEW_W + 70) {
      // Wrap to the far edge with a fresh letter, so the sky never empties.
      const dir = l.vx > 0 ? 1 : -1;
      l.x = dir > 0 ? -50 : VIEW_W + 50;
      l.y = rng.range(150, VIEW_H - 240);
      l.letter = drawLetter(rng, state.night);
    }
  }
  // Drop lanterns that floated away after being lit.
  state.lanterns = state.lanterns.filter((l) => !l.leaving || l.y > -80);
}

// Release the picked lanterns back to the sky (after a fizzle or a night
// change): they stop glowing as picked and can be used again.
export function releasePicked(state) {
  for (const l of state.lanterns) l.used = false;
}

// The lantern under a point, if any (nearest wins).
export function lanternAt(state, x, y) {
  let best = null;
  let bestD = Infinity;
  for (const l of state.lanterns) {
    if (l.leaving) continue;
    const d = Math.hypot(l.x - x, l.y - y);
    if (d < l.r + 10 && d < bestD) {
      best = l;
      bestD = d;
    }
  }
  return best;
}

// A lantern carrying this letter that is still free to pick.
// Prefer one already on screen, so typing never spends an invisible one.
export function freeLanternWithLetter(state, letter) {
  const free = state.lanterns.filter((l) => !l.used && !l.leaving && l.letter === letter);
  if (free.length === 0) return null;
  const onScreen = free.filter((l) => l.x >= 0 && l.x <= VIEW_W);
  const pool = onScreen.length > 0 ? onScreen : free;
  // Prefer the one nearest the centre, so typing feels fair.
  pool.sort((a, b) => Math.abs(a.x - VIEW_W / 2) - Math.abs(b.x - VIEW_W / 2));
  return pool[0];
}

// ---- the comet: one golden wild lantern per night ----
export function maybeSpawnComet(rng, state) {
  if (state.comet || state.cometUsedThisNight) return;
  // The comet drifts in during the first COMET_DELAY_SECONDS of the night.
  if (state.nightLeft < NIGHT_SECONDS - COMET_DELAY_SECONDS) return;
  const dir = rng.chance(0.5) ? 1 : -1;
  state.comet = {
    id: 'comet',
    x: dir > 0 ? -50 : VIEW_W + 50,
    y: rng.range(180, 320),
    vx: dir * 46,
    r: 34,
    bobPhase: rng.range(0, Math.PI * 2),
  };
}

export function updateComet(state, dt) {
  if (!state.comet) return;
  const c = state.comet;
  c.x += c.vx * dt;
  c.y += Math.sin(state.time * 2 + c.bobPhase) * 6 * dt;
  if (c.x < -80 || c.x > VIEW_W + 80) state.comet = null;
}

export function cometAt(state, x, y) {
  const c = state.comet;
  if (!c) return false;
  return Math.hypot(c.x - x, c.y - y) < c.r + 12;
}
