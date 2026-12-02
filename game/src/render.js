// Lantern Words — render. One file, one job: draw everything the player
// sees: night sky, drifting lanterns, lit constellations, HUD, panels.
import {
  DAWN_SKY,
  INK,
  LANTERN_GLOW,
  NIGHT_SECONDS,
  NIGHT_SKIES,
  STAR_GOLD,
  VIEW_H,
  VIEW_W,
} from './config.js';
import { constellationAlpha } from './constellations.js';

let bgStars = null;

function getBgStars(rng) {
  if (bgStars) return bgStars;
  bgStars = [];
  for (let i = 0; i < 130; i++) {
    bgStars.push({
      x: rng.range(0, VIEW_W),
      y: rng.range(0, VIEW_H - 220),
      r: rng.range(0.6, 2.2),
      tw: rng.range(0, Math.PI * 2),
      sp: rng.range(0.6, 2.2),
    });
  }
  return bgStars;
}

function skyGradient(ctx, state) {
  const pal = state.phase === 'dawn' ? DAWN_SKY : NIGHT_SKIES[state.night - 1];
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, pal.top);
  g.addColorStop(0.55, pal.mid);
  g.addColorStop(1, pal.low);
  return { g, pal };
}

function drawSky(ctx, state, rng) {
  const { g, pal } = skyGradient(ctx, state);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Twinkling background stars.
  for (const s of getBgStars(rng)) {
    const a = 0.35 + 0.55 * Math.abs(Math.sin(state.time * s.sp + s.tw));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#dfe8ff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // A pale moon, high on the left but clear of the HUD text.
  ctx.fillStyle = '#f2ead0';
  ctx.beginPath();
  ctx.arc(330, 92, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = pal.mid;
  ctx.beginPath();
  ctx.arc(346, 82, 36, 0, Math.PI * 2);
  ctx.fill();
  // The hill the lanterns rise over.
  ctx.fillStyle = pal.hill;
  ctx.beginPath();
  ctx.moveTo(0, VIEW_H);
  ctx.lineTo(0, VIEW_H - 96);
  ctx.quadraticCurveTo(320, VIEW_H - 170, 640, VIEW_H - 110);
  ctx.quadraticCurveTo(960, VIEW_H - 60, VIEW_W, VIEW_H - 120);
  ctx.lineTo(VIEW_W, VIEW_H);
  ctx.closePath();
  ctx.fill();
  // A few pine silhouettes on the hill.
  ctx.fillStyle = pal.hill;
  for (const [x, h] of [[90, 70], [180, 52], [1120, 64], [1200, 48]]) {
    ctx.beginPath();
    ctx.moveTo(x - 16, VIEW_H - 96);
    ctx.lineTo(x, VIEW_H - 96 - h);
    ctx.lineTo(x + 16, VIEW_H - 96);
    ctx.closePath();
    ctx.fill();
  }
}

function drawLantern(ctx, state, l) {
  const picked = state.current.some((c) => c.lanternId === l.id);
  const glowR = l.r + (picked ? 26 : 14);
  const grad = ctx.createRadialGradient(l.x, l.y, 4, l.x, l.y, glowR);
  grad.addColorStop(0, picked ? 'rgba(255, 214, 120, 0.85)' : 'rgba(255, 179, 71, 0.5)');
  grad.addColorStop(1, 'rgba(255, 179, 71, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(l.x, l.y, glowR, 0, Math.PI * 2);
  ctx.fill();
  // Paper body: warm ellipse with ribs and a cap.
  ctx.fillStyle = `hsl(${l.hue}, 82%, ${picked ? 68 : 60}%)`;
  ctx.beginPath();
  ctx.ellipse(l.x, l.y, l.r * 0.72, l.r, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120, 60, 10, 0.45)';
  ctx.lineWidth = 1.5;
  for (const off of [-0.4, 0, 0.4]) {
    ctx.beginPath();
    ctx.ellipse(l.x + off * l.r * 0.5, l.y, l.r * 0.72 * (1 - Math.abs(off) * 0.4), l.r * 0.98, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#7a3c08';
  ctx.fillRect(l.x - 8, l.y - l.r - 5, 16, 6);
  ctx.fillRect(l.x - 8, l.y + l.r - 1, 16, 6);
  // The letter, big and dark, readable at a glance.
  ctx.fillStyle = '#3a1c02';
  ctx.font = `bold ${Math.round(l.r * 1.05)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(l.letter, l.x, l.y + 2);
  if (picked) {
    ctx.strokeStyle = STAR_GOLD;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(l.x, l.y, l.r + 8, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawComet(ctx, state) {
  const c = state.comet;
  if (!c) return;
  const pulse = 1 + 0.12 * Math.sin(state.time * 6);
  const grad = ctx.createRadialGradient(c.x, c.y, 4, c.x, c.y, 60 * pulse);
  grad.addColorStop(0, 'rgba(255, 217, 77, 0.9)');
  grad.addColorStop(1, 'rgba(255, 217, 77, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(c.x, c.y, 60 * pulse, 0, Math.PI * 2);
  ctx.fill();
  // A comet tail streaming behind it.
  ctx.strokeStyle = 'rgba(255, 217, 77, 0.8)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(c.x, c.y);
  ctx.lineTo(c.x - Math.sign(c.vx) * 90, c.y + 14);
  ctx.stroke();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(c.x, c.y, c.r * 0.72, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a5c00';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('?', c.x, c.y + 1);
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('COMET — WILD LETTER', c.x, c.y + c.r + 16);
}

function drawConstellations(ctx, state) {
  for (const c of state.constellations) {
    const alpha = constellationAlpha(state, c);
    ctx.save();
    ctx.globalAlpha = alpha;
    // Connecting lines between the lit lanterns.
    ctx.strokeStyle = '#ffd76a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    c.points.forEach((p, i) => {
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();
    // Golden stars at each lantern's place.
    for (const p of c.points) {
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd76a';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // The word itself, written in light across the sky.
    const midX = c.points.reduce((s, p) => s + p.x, 0) / c.points.length;
    const midY = c.points.reduce((s, p) => s + p.y, 0) / c.points.length;
    ctx.font = 'bold 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = '#ffd76a';
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#fff3c4';
    ctx.fillText(c.word, midX, midY - 46);
    ctx.shadowBlur = 0;
    ctx.restore();
  }
  // Spark bursts.
  for (const b of state.bursts) {
    const age = state.time - b.born;
    ctx.globalAlpha = Math.max(0, 1 - age / b.life);
    ctx.fillStyle = `hsl(${b.hue}, 95%, 72%)`;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawPickedTrail(ctx, state) {
  if (state.current.length < 2) return;
  ctx.strokeStyle = 'rgba(255, 215, 106, 0.7)';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  state.current.forEach((c, i) => {
    if (i === 0) ctx.moveTo(c.x, c.y);
    else ctx.lineTo(c.x, c.y);
  });
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawFloaters(ctx, state) {
  for (const f of state.floaters) {
    const age = state.time - f.born;
    const rise = age * 34;
    ctx.globalAlpha = Math.max(0, 1 - age / 1.8);
    ctx.font = f.big ? 'bold 26px Georgia, serif' : 'bold 18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = f.color;
    ctx.shadowBlur = 12;
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y - rise);
    ctx.shadowBlur = 0;
  }
  ctx.globalAlpha = 1;
}

function drawHud(ctx, state) {
  // Top centre: the stars, huge.
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.shadowColor = '#000';
  ctx.shadowBlur = 6;
  ctx.fillStyle = STAR_GOLD;
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText(`STARS ${state.stars}/${state.starsGoal}`, VIEW_W / 2, 52);
  ctx.shadowBlur = 0;
  // Night timer bar under the stars.
  const barW = 320;
  const barX = VIEW_W / 2 - barW / 2;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.fillRect(barX, 64, barW, 10);
  ctx.fillStyle = state.nightLeft < 10 ? '#ff6b5e' : '#7fd4ff';
  ctx.fillRect(barX, 64, barW * Math.max(0, state.nightLeft / NIGHT_SECONDS), 10);
  ctx.fillStyle = INK;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(`${Math.ceil(state.nightLeft)}s left tonight`, VIEW_W / 2, 94);
  // Top right: night counter.
  ctx.textAlign = 'right';
  ctx.fillStyle = INK;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(`NIGHT ${state.night}/5`, VIEW_W - 28, 48);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#c8d2ea';
  ctx.fillText('dawn after night 5', VIEW_W - 28, 72);
  // Top left: combo meter + best word.
  ctx.textAlign = 'left';
  ctx.fillStyle = state.combo > 1 ? STAR_GOLD : INK;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(state.combo > 1 ? `COMBO x${state.combo}` : 'COMBO x1', 28, 48);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#c8d2ea';
  ctx.fillText(state.bestWord ? `best word: ${state.bestWord}` : 'spell a word to begin', 28, 72);
  ctx.fillText(`words lit: ${state.totalWords}`, 28, 94);
  // Chain hint: the letter the next word should start with.
  if (state.chainLetter) {
    ctx.fillStyle = STAR_GOLD;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(`chain from “${state.chainLetter}” for x${state.combo + 1}`, 28, 118);
  }
  // Centre banner (night changes), fades after 3 seconds.
  if (state.time - state.bannerBorn < 3) {
    ctx.globalAlpha = Math.min(1, 3 - (state.time - state.bannerBorn));
    ctx.textAlign = 'center';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillStyle = '#fff3c4';
    ctx.shadowColor = '#ffd76a';
    ctx.shadowBlur = 16;
    ctx.fillText(state.banner, VIEW_W / 2, 190);
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  }
  // Feedback message above the word tray.
  if (state.time - state.messageBorn < 3.5 && state.message) {
    ctx.textAlign = 'center';
    ctx.font = 'bold 19px Georgia, serif';
    ctx.fillStyle = state.messageKind === 'bad' ? '#ff8a7a' : state.messageKind === 'good' ? '#9fe8a8' : '#dfe8ff';
    ctx.fillText(state.message, VIEW_W / 2, VIEW_H - 118);
  }
  // Current word, big, bottom centre — the tray.
  const word = state.current.map((c) => c.letter).join('');
  ctx.textAlign = 'center';
  ctx.font = 'bold 46px Georgia, serif';
  ctx.fillStyle = word ? '#fff3c4' : '#5f6d8f';
  ctx.shadowColor = '#ffd76a';
  ctx.shadowBlur = word ? 14 : 0;
  ctx.fillText(word || '— spell a word —', VIEW_W / 2, VIEW_H - 52);
  ctx.shadowBlur = 0;
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#c8d2ea';
  ctx.fillText('click lanterns or type letters  ·  Enter lights the word  ·  Backspace undoes  ·  H help  ·  R restart', VIEW_W / 2, VIEW_H - 22);
  // Help button, top-left corner under the combo.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
  ctx.fillRect(28, 132, 34, 30);
  ctx.fillStyle = INK;
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('?', 45, 153);
}

function drawHelp(ctx, state) {
  ctx.fillStyle = 'rgba(4, 8, 20, 0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const x = VIEW_W / 2 - 330;
  const y = 110;
  ctx.fillStyle = '#16213d';
  ctx.strokeStyle = STAR_GOLD;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, 660, 560, 18);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = STAR_GOLD;
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('HOW TO PLAY', VIEW_W / 2, y + 52);
  ctx.fillStyle = INK;
  ctx.font = '19px Georgia, serif';
  const lines = [
    'Paper lanterns drift across the night sky, each carrying a letter.',
    'Spell a real word from them and it IGNITES into a glowing',
    'constellation. Light 100 stars before dawn breaks.',
    '',
    'LENGTH PAYS   3 letters = 1 star · 4 = 2 · 5 = 4 · 6+ = 7',
    'RARE LETTERS   J Q X Z double the whole word',
    'PALINDROME   a word that reads the same backwards earns a mirror star',
    'CHAIN   start your word with the last letter of the last word',
    'and the combo climbs: x2, x3, x4…',
    'COMET   once a night a golden comet lantern flies by — click it,',
    'then type any letter: it becomes wild.',
    '',
    'A wrong word fizzles and the combo resets. Each night the sky',
    'darkens, lanterns drift faster, and vowels grow scarce.',
    'Five nights of 60 seconds. Dawn ends the game.',
    '',
    'CONTROLS   click lanterns or type letters · Enter lights the word',
    'Backspace undoes a letter · R restarts · H closes this panel',
  ];
  lines.forEach((line, i) => {
    ctx.fillText(line, VIEW_W / 2, y + 92 + i * 24);
  });
  ctx.fillStyle = STAR_GOLD;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('Press H or click anywhere to begin', VIEW_W / 2, y + 530);
}

function drawDawn(ctx, state) {
  const pal = DAWN_SKY;
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, pal.top);
  g.addColorStop(0.55, pal.mid);
  g.addColorStop(1, pal.low);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // A rising sun.
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.arc(VIEW_W / 2, 300, 70, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(VIEW_W / 2, 300, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3c4';
  ctx.shadowColor = '#ffd76a';
  ctx.shadowBlur = 20;
  ctx.font = 'bold 52px Georgia, serif';
  ctx.fillText(state.dawnWin ? 'THE SKY IS LIT' : 'DAWN CAME TOO SOON', VIEW_W / 2, 170);
  ctx.shadowBlur = 0;
  ctx.font = '21px Georgia, serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText(
    state.dawnWin
      ? 'One hundred stars burn in the dark — the night is yours.'
      : 'The sky stays dark — light 100 stars next time.',
    VIEW_W / 2,
    208,
  );
  // Stats.
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillStyle = STAR_GOLD;
  ctx.fillText(`STARS ${state.stars}/${state.starsGoal}`, VIEW_W / 2, 420);
  ctx.font = '22px Georgia, serif';
  ctx.fillStyle = INK;
  const stats = [
    `Words spelled: ${state.totalWords}`,
    `Longest word: ${state.longestWord || '—'}`,
    `Best word: ${state.bestWord || '—'}`,
    `Best combo: x${state.bestCombo}`,
  ];
  stats.forEach((line, i) => {
    ctx.fillText(line, VIEW_W / 2, 470 + i * 34);
  });
  // The lit words, written across the dawn sky (the first fourteen,
  // so the best words are the ones that show).
  if (state.wordsSpelled.length > 0) {
    ctx.font = '17px Georgia, serif';
    ctx.fillStyle = '#e8ddc0';
    const shown = state.wordsSpelled.slice(0, 14).join('  ·  ');
    ctx.fillText(shown, VIEW_W / 2, 640);
  }
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillStyle = STAR_GOLD;
  ctx.fillText('Press R to play again', VIEW_W / 2, 700);
}

export function render(ctx, state, rng) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (state.phase === 'dawn') {
    drawDawn(ctx, state);
    return;
  }
  drawSky(ctx, state, rng);
  drawConstellations(ctx, state);
  drawPickedTrail(ctx, state);
  for (const l of state.lanterns) drawLantern(ctx, state, l);
  drawComet(ctx, state);
  drawFloaters(ctx, state);
  drawHud(ctx, state);
  if (state.showHelp) drawHelp(ctx, state);
}
