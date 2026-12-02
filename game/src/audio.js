// Lantern Words — synthesised sound. One file, one job: every chime the
// game makes is a Web Audio oscillator, so there are no audio files and
// no network. The context starts only after the first gesture.
let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

// Create (or reuse) the audio context. Call from a user gesture first.
export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq, startAt, dur, type, vol) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + startAt;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// A soft pluck when a lantern is picked.
export function sfxPick() {
  ensureAudio();
  tone(660, 0, 0.18, 'sine', 0.12);
  tone(990, 0.02, 0.14, 'sine', 0.06);
}

// A rising arpeggio when a word ignites into a constellation.
export function sfxIgnite() {
  ensureAudio();
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
  notes.forEach((f, i) => tone(f, i * 0.07, 0.5, 'triangle', 0.14));
  tone(261.6, 0, 0.7, 'sine', 0.08);
}

// A dull fizzle when a word is not in the list.
export function sfxFizzle() {
  ensureAudio();
  tone(220, 0, 0.25, 'sawtooth', 0.07);
  tone(174, 0.08, 0.3, 'sawtooth', 0.06);
  tone(130, 0.16, 0.4, 'sine', 0.08);
}

// A low chime when a new night begins.
export function sfxNight() {
  ensureAudio();
  tone(392, 0, 0.6, 'sine', 0.1);
  tone(587.33, 0.12, 0.7, 'sine', 0.08);
}

// A warm dawn chord at the end of night 5.
export function sfxDawn() {
  ensureAudio();
  [261.63, 329.63, 392.0, 523.25].forEach((f, i) => tone(f, i * 0.12, 1.4, 'triangle', 0.1));
}

// A bright sparkle for the golden comet lantern.
export function sfxComet() {
  ensureAudio();
  tone(1567.98, 0, 0.3, 'sine', 0.08);
  tone(2093, 0.06, 0.35, 'sine', 0.06);
}

// Two rising notes when a word chains off the previous word's last letter.
export function sfxChain() {
  ensureAudio();
  tone(880, 0, 0.2, 'triangle', 0.1);
  tone(1174.66, 0.09, 0.3, 'triangle', 0.1);
}
