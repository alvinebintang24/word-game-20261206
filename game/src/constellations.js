// Lantern Words — constellations. One file, one job: keep the lit words
// in the sky and animate their star bursts until they fade.
export function updateBursts(state, dt) {
  for (const b of state.bursts) {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.vy += 30 * dt; // sparks drift down a little
    b.vx *= 1 - 1.2 * dt;
  }
  state.bursts = state.bursts.filter((b) => state.time - b.born < b.life);
}

export function updateFloaters(state) {
  state.floaters = state.floaters.filter((f) => state.time - f.born < 1.8);
}

// A constellation's glow fades slowly so the sky keeps a memory of the
// words, brightest in the first seconds after it ignites, then settling
// to a dimmer glow that never quite goes out.
export function constellationAlpha(state, c) {
  const age = state.time - c.born;
  if (age < 6) return 1;
  if (age < 20) return 1 - ((age - 6) / 14) * 0.15;
  return 0.6;
}
