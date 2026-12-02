// Lantern Words — tuning constants. One file, one job: every number the
// game balances on lives here, so a balance change touches only this file.
export const VIEW_W = 1280;
export const VIEW_H = 800;

// The goal: light this many stars before dawn breaks after night 5.
export const STARS_GOAL = 100;
export const NIGHTS = 5;
export const NIGHT_SECONDS = 60;

// How many lanterns drift on screen at once.
export const LANTERN_TARGET = 14;

// Seconds into a night before its golden comet lantern drifts in.
export const COMET_DELAY_SECONDS = 12;

// Letters that double a word's stars.
export const RARE_LETTERS = new Set(['J', 'Q', 'X', 'Z']);
export const VOWELS = 'AEIOU';
export const CONSONANTS = 'BCDFGHJKLMNPQRSTVWXYZ';

// Length pays: 3 letters = 1 star, 4 = 2, 5 = 4, 6+ = 7.
export function starsForLength(len) {
  if (len <= 3) return 1;
  if (len === 4) return 2;
  if (len === 5) return 4;
  return 7;
}

// Vowel share of fresh lantern letters, by night (1-based). Later nights
// run darker: fewer vowels, faster drift, harder spelling.
export function vowelShare(night) {
  return [0.44, 0.40, 0.36, 0.31, 0.26][Math.min(Math.max(night, 1), 5) - 1];
}

// Drift speed multiplier, by night.
export function driftForNight(night) {
  return 1 + (night - 1) * 0.22;
}

// Sky palettes, one per night: top, horizon, hill. Dawn has its own.
export const NIGHT_SKIES = [
  { top: '#1b2a52', mid: '#2c3f6e', low: '#4a5a8a', hill: '#101a33' },
  { top: '#141f42', mid: '#24345f', low: '#3d4c7d', hill: '#0d1529' },
  { top: '#0f1836', mid: '#1d2c52', low: '#323f6e', hill: '#0a1122' },
  { top: '#0b1229', mid: '#16224a', low: '#28365f', hill: '#070d1c' },
  { top: '#070c1e', mid: '#101a3d', low: '#1e2b52', hill: '#04081a' },
];
export const DAWN_SKY = { top: '#2a2a55', mid: '#c96a4a', low: '#f2a65e', hill: '#241a30' };

// Lantern glow colours.
export const LANTERN_GLOW = '#ffb347';
export const COMET_GLOW = '#ffd94d';
export const STAR_GOLD = '#ffd76a';
export const INK = '#f4ead2';
export const DIM = '#9aa7c7';
