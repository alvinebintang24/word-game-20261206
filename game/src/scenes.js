// Lantern Words — seeded scenes. One file, one job: set up a fixed,
// reproducible frame for each screenshot, from `?scene=…` in the URL.
// Scenes freeze the game (no timer, no drift) so a screenshot is the
// same every time it is taken.
import { VIEW_H, VIEW_W } from './config.js';
import { topUpLanterns } from './lanterns.js';
import { addFloater, setBanner, setMessage } from './state.js';

// Push every lantern that is not in `keepIds` out of the given zones, so
// no drifting lantern covers a staged word or a constellation label.
function clearAround(state, rng, zones, keepIds) {
  for (const l of state.lanterns) {
    if (keepIds.has(l.id)) continue;
    for (const z of zones) {
      if (Math.hypot(l.x - z.x, l.y - z.y) < z.r) {
        for (let tries = 0; tries < 8; tries++) {
          const x = rng.range(80, VIEW_W - 80);
          const y = rng.range(150, VIEW_H - 240);
          const clear = zones.every((zz) => Math.hypot(x - zz.x, y - zz.y) >= zz.r)
            && !keepIds.has(l.id);
          if (clear) {
            l.x = x;
            l.y = y;
            break;
          }
        }
        break;
      }
    }
  }
}

// Place the named lanterns at fixed spots and pick some of them into the
// current word, so the scene shows a word half-spelled.
function stageWord(state, rng, letters, pickedCount) {
  const spots = [
    { x: 430, y: 330 }, { x: 540, y: 300 }, { x: 650, y: 330 },
    { x: 760, y: 300 }, { x: 860, y: 340 }, { x: 960, y: 310 },
  ];
  const keepIds = new Set();
  letters.forEach((letter, i) => {
    const lantern = state.lanterns[i];
    lantern.letter = letter;
    lantern.x = spots[i].x;
    lantern.y = spots[i].y;
    lantern.vx = 0;
    keepIds.add(lantern.id);
    if (i < pickedCount) {
      lantern.used = true;
      state.current.push({ letter, lanternId: lantern.id, x: lantern.x, y: lantern.y });
    }
  });
  clearAround(state, rng, spots.map((s) => ({ x: s.x, y: s.y, r: 95 })), keepIds);
}

function stageConstellation(state, rng, word, points) {
  state.constellations.push({ word, points, born: state.time, hue: 45 });
  const midX = points.reduce((s, p) => s + p.x, 0) / points.length;
  const midY = points.reduce((s, p) => s + p.y, 0) / points.length;
  const zones = points.map((p) => ({ x: p.x, y: p.y, r: 80 }));
  zones.push({ x: midX, y: midY - 46, r: 100 }); // the word in light
  clearAround(state, rng, zones, new Set());
}

export function applyScene(state, rng, name) {
  state.frozen = true;
  state.showHelp = false;
  state.bannerBorn = -99; // no banner in a still frame
  state.time = 12; // a fixed moment, so twinkles and glows are stable
  topUpLanterns(rng, state);

  if (name === 'mid-spell') {
    // Cover: night 3 mid-action, a 6-letter word half-spelled, two lit
    // constellations already in the sky, combo x3.
    state.night = 3;
    state.nightLeft = 34;
    state.stars = 47;
    state.combo = 3;
    state.bestCombo = 3;
    state.chainLetter = 'N';
    state.bestWord = 'MOON';
    state.totalWords = 9;
    state.longestWord = 'LANTERN';
    stageConstellation(state, rng, 'MOON', [
      { x: 180, y: 210 }, { x: 260, y: 170 }, { x: 330, y: 220 }, { x: 400, y: 180 },
    ]);
    stageConstellation(state, rng, 'STAR', [
      { x: 900, y: 180 }, { x: 980, y: 220 }, { x: 1050, y: 175 }, { x: 1130, y: 215 },
    ]);
    stageWord(state, rng, ['L', 'A', 'N', 'T', 'E', 'R'], 3);
    setMessage(state, 'LANTERN is almost lit — 3 more lanterns', 'info');
    state.messageBorn = state.time;
  } else if (name === 'ignite') {
    // The moment a word ignites: burst, floater, word in light.
    state.night = 2;
    state.nightLeft = 41;
    state.stars = 54;
    state.combo = 1;
    state.bestWord = 'STARS';
    state.totalWords = 7;
    state.longestWord = 'STARS';
    const points = [
      { x: 380, y: 320 }, { x: 500, y: 280 }, { x: 620, y: 320 },
      { x: 740, y: 280 }, { x: 860, y: 320 },
    ];
    stageConstellation(state, rng, 'STARS', points);
    for (const p of points) {
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        state.bursts.push({
          x: p.x, y: p.y,
          vx: Math.cos(a) * 90, vy: Math.sin(a) * 90,
          born: state.time - 0.25, life: 0.9, hue: 45, size: 3,
        });
      }
    }
    addFloater(state, 'CONSTELLATION LIT  +7 STARS', 620, 210, '#ffd76a', true);
    setMessage(state, '"STARS" lights the sky — 7 stars', 'good');
    state.messageBorn = state.time;
  } else if (name === 'howto') {
    // The how-to panel over the night sky.
    state.night = 1;
    state.nightLeft = 60;
    state.showHelp = true;
  } else if (name === 'dawn') {
    // Dawn after a finished run: the sky is lit.
    state.phase = 'dawn';
    state.dawnWin = true;
    state.dawnAt = state.time;
    state.stars = 104;
    state.totalWords = 18;
    state.longestWord = 'LANTERN';
    state.bestWord = 'LANTERN';
    state.bestCombo = 4;
    state.wordsSpelled = [
      'CAT', 'MOON', 'STAR', 'LANTERN', 'NIGHT', 'GLOW', 'FIRE', 'WIND',
      'DREAM', 'LIGHT', 'SKY', 'RAIN', 'SONG', 'WORD', 'FROST', 'EMBER',
      'DAWN', 'SPARK',
    ];
  }
  return state;
}

export const SCENE_NAMES = ['mid-spell', 'ignite', 'howto', 'dawn'];
