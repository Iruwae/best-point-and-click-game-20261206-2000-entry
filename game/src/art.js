// art.js — canvas painting helpers for The Lantern Keeper.
// Every picture in the game is drawn procedurally here; there are no image
// assets anywhere. Shared layout constants live here too.

export const W = 1280;
export const H = 720;
export const SCENE_H = 580; // painted scene area (top)
export const DIALOGUE_Y = 580; // Mira's line bar
export const DIALOGUE_H = 60;
export const INV_Y = 640; // inventory strip
export const INV_H = 80;

// Palette: one stormy night, warm lamp light against cold sea dark.
export const INK = '#0a1024';
export const SEA = '#0b1e3a';
export const WOOD = '#4a3220';
export const WOOD_DARK = '#332216';
export const WOOD_LIGHT = '#6b4a2c';
export const GOLD = '#e8b64c';
export const GOLD_BRIGHT = '#ffd97a';
export const CREAM = '#f2e6c8';
export const PAPER = '#e8d9a8';
export const FLAME = '#ff9a3c';
export const EMBER = '#e2583e';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function wallGradient(ctx, x, y, w, h, top, bottom) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

export function floorBoards(ctx, y, h, base, seam) {
  ctx.fillStyle = base;
  ctx.fillRect(0, y, W, h);
  ctx.strokeStyle = seam;
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const yy = y + 8 + i * ((h - 16) / 5);
    ctx.beginPath();
    ctx.moveTo(0, yy);
    ctx.lineTo(W, yy);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  for (let i = 0; i < 12; i++) {
    const xx = 60 + i * 110 + (i % 3) * 30;
    ctx.beginPath();
    ctx.moveTo(xx, y);
    ctx.lineTo(xx, y + h);
    ctx.stroke();
  }
}

// A night window: dark sea, rain streaks, a pale moon.
export function drawWindow(ctx, x, y, w, h, t, dawn) {
  ctx.save();
  ctx.fillStyle = '#0d1b33';
  ctx.fillRect(x - 6, y - 6, w + 12, h + 12);
  if (dawn) {
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, '#ffb347');
    g.addColorStop(0.6, '#ff8c5a');
    g.addColorStop(1, '#7a4a8a');
    ctx.fillStyle = g;
  } else {
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, '#101d38');
    g.addColorStop(1, '#050a18');
    ctx.fillStyle = g;
  }
  ctx.fillRect(x, y, w, h);
  if (!dawn) {
    // moon
    ctx.fillStyle = '#e8ecf5';
    ctx.beginPath();
    ctx.arc(x + w - 34, y + 30, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#101d38';
    ctx.beginPath();
    ctx.arc(x + w - 28, y + 26, 14, 0, Math.PI * 2);
    ctx.fill();
    // rain
    ctx.strokeStyle = 'rgba(180,200,230,0.35)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 14; i++) {
      const rx = x + ((i * 37 + Math.floor(t * 40)) % w);
      const ry = y + ((i * 53 + Math.floor(t * 160)) % h);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 4, ry + 12);
      ctx.stroke();
    }
  } else {
    // dawn sun + sea glint
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h - 26, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,220,140,0.5)';
    ctx.fillRect(x, y + h - 14, w, 4);
  }
  // frame cross
  ctx.strokeStyle = WOOD_DARK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
  ctx.restore();
}

// A fireplace with a live flame (flicker from t).
export function drawFireplace(ctx, x, y, w, h, t) {
  ctx.save();
  // stone surround
  ctx.fillStyle = '#3a3f4a';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#2c3038';
  for (let i = 0; i < 3; i++) {
    ctx.fillRect(x + 8, y + 10 + i * 26, w - 16, 4);
  }
  // firebox
  ctx.fillStyle = '#120a06';
  ctx.fillRect(x + 26, y + 30, w - 52, h - 50);
  // logs
  ctx.strokeStyle = '#5a3a1a';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x + 44, y + h - 30);
  ctx.lineTo(x + w - 44, y + h - 38);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 44, y + h - 38);
  ctx.lineTo(x + w - 44, y + h - 30);
  ctx.stroke();
  // flames
  const flick = Math.sin(t * 6) * 3 + Math.sin(t * 11) * 2;
  for (let i = 0; i < 3; i++) {
    const fx = x + w / 2 + (i - 1) * 22;
    const fh = 44 - i * 8 + flick;
    const g = ctx.createRadialGradient(fx, y + h - 40, 2, fx, y + h - 40, fh);
    g.addColorStop(0, '#ffe08a');
    g.addColorStop(0.5, FLAME);
    g.addColorStop(1, 'rgba(226,88,62,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(fx, y + h - 40 - fh / 2, 14, fh / 2 + 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // mantel
  ctx.fillStyle = WOOD;
  ctx.fillRect(x - 14, y - 12, w + 28, 16);
  ctx.restore();
}

// The portrait of Mira's father. When the lantern beam covers it, the eyes
// turn and the safe code shows beneath the frame. beamOn + codeVisible are
// decided by the caller (the beam position), this just paints.
export function drawPortrait(ctx, x, y, w, h, beamOn, codeVisible) {
  ctx.save();
  // gilt frame
  ctx.fillStyle = '#7a5a1e';
  ctx.fillRect(x - 8, y - 8, w + 16, h + 16);
  ctx.fillStyle = '#a8842e';
  ctx.fillRect(x - 4, y - 4, w + 8, h + 8);
  // canvas
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#2a2f45');
  g.addColorStop(1, '#141828');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  // the keeper's face: pale oval, grey beard, dark coat
  ctx.fillStyle = '#d8c8a8';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h * 0.34, 22, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h * 0.55, 18, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c2436';
  ctx.beginPath();
  ctx.moveTo(x + 12, y + h);
  ctx.lineTo(x + w / 2, y + h * 0.62);
  ctx.lineTo(x + w - 12, y + h);
  ctx.closePath();
  ctx.fill();
  // eyes — they turn toward the beam when it is on the portrait
  const look = beamOn ? 4 : 0;
  for (const ex of [-8, 8]) {
    ctx.fillStyle = '#f5f0e0';
    ctx.beginPath();
    ctx.ellipse(x + w / 2 + ex, y + h * 0.32, 6, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#14100a';
    ctx.beginPath();
    ctx.arc(x + w / 2 + ex + look, y + h * 0.32, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (beamOn) {
    ctx.fillStyle = GOLD_BRIGHT;
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('his eyes turn — 3 · 1 · 4', x + w / 2, y + h - 8);
  }
  if (codeVisible) {
    ctx.fillStyle = '#0d1020';
    ctx.fillRect(x - 8, y + h + 12, w + 16, 26);
    ctx.fillStyle = GOLD_BRIGHT;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('S A F E   3 1 4', x + w / 2, y + h + 31);
  }
  ctx.restore();
}

// The great lighthouse lens: concentric glass rings around a bright core.
export function drawLens(ctx, cx, cy, r, lit, t) {
  ctx.save();
  // brass frame
  ctx.strokeStyle = '#8a6a2a';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#5a4517';
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (r - 4), cy + Math.sin(a) * (r - 4));
    ctx.lineTo(cx + Math.cos(a) * (r + 12), cy + Math.sin(a) * (r + 12));
    ctx.stroke();
  }
  // glass rings
  for (let i = 4; i >= 1; i--) {
    const rr = (r * i) / 4;
    const g = ctx.createRadialGradient(cx, cy, rr * 0.2, cx, cy, rr);
    if (lit) {
      g.addColorStop(0, 'rgba(255,240,180,0.95)');
      g.addColorStop(0.7, 'rgba(255,200,90,0.55)');
      g.addColorStop(1, 'rgba(255,170,60,0.15)');
    } else {
      g.addColorStop(0, 'rgba(180,210,240,0.35)');
      g.addColorStop(0.7, 'rgba(120,160,210,0.18)');
      g.addColorStop(1, 'rgba(80,110,170,0.08)');
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, rr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(220,235,255,0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // core
  const pulse = lit ? 0.85 + Math.sin(t * 2.4) * 0.15 : 0.55;
  const cg = ctx.createRadialGradient(cx, cy, 2, cx, cy, r * 0.42);
  cg.addColorStop(0, `rgba(255,246,200,${pulse})`);
  cg.addColorStop(1, 'rgba(255,200,90,0)');
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.42, 0, Math.PI * 2);
  ctx.fill();
  if (lit) {
    // light beams out of the lens
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(255,220,120,0.10)';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx - r * 3.4, cy - 70);
    ctx.lineTo(cx - r * 3.4, cy + 70);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + r * 3.4, cy - 70);
    ctx.lineTo(cx + r * 3.4, cy + 70);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// The player: a young keeper in a dark oilskin coat, hood up, lantern in hand.
export function drawPlayer(ctx, x, y, walking, t) {
  ctx.save();
  const bob = walking ? Math.sin(t * 10) * 2 : Math.sin(t * 2) * 1;
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(x, y + 34, 20, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // coat
  ctx.fillStyle = '#233248';
  ctx.beginPath();
  ctx.moveTo(x - 14, y + 32);
  ctx.quadraticCurveTo(x - 18, y - 6, x - 9, y - 12);
  ctx.lineTo(x + 9, y - 12);
  ctx.quadraticCurveTo(x + 18, y - 6, x + 14, y + 32);
  ctx.closePath();
  ctx.fill();
  // hood + face
  ctx.fillStyle = '#1a2740';
  ctx.beginPath();
  ctx.arc(x, y - 18, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8cfa8';
  ctx.beginPath();
  ctx.arc(x, y - 17, 7, 0, Math.PI * 2);
  ctx.fill();
  // little lantern in hand
  ctx.fillStyle = '#3a2c12';
  ctx.fillRect(x + 16, y + 2 + bob, 8, 12);
  ctx.fillStyle = '#ffd97a';
  ctx.fillRect(x + 17, y + 4 + bob, 6, 8);
  ctx.restore();
}

// Mira Solen, 68: grey bun, shawl, standing by the fire.
export function drawMira(ctx, x, y, t) {
  ctx.save();
  const sway = Math.sin(t * 1.4) * 1.5;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(x, y + 36, 22, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // shawl
  ctx.fillStyle = '#5a3a52';
  ctx.beginPath();
  ctx.moveTo(x - 16, y + 34);
  ctx.quadraticCurveTo(x - 20, y - 8 + sway, x - 10, y - 14);
  ctx.lineTo(x + 10, y - 14);
  ctx.quadraticCurveTo(x + 20, y - 8 + sway, x + 16, y + 34);
  ctx.closePath();
  ctx.fill();
  // head + bun
  ctx.fillStyle = '#e8cfa8';
  ctx.beginPath();
  ctx.arc(x, y - 20, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#cfcfcf';
  ctx.beginPath();
  ctx.arc(x, y - 27, 7, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x - 2, y - 30, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Small item icons for the inventory strip (48x48 box at x,y).
export function drawIcon(ctx, id, x, y, size, found) {
  ctx.save();
  ctx.translate(x, y);
  const s = size;
  ctx.strokeStyle = found ? GOLD : '#3a4358';
  ctx.lineWidth = 2;
  roundRect(ctx, 0, 0, s, s, 8);
  ctx.stroke();
  ctx.fillStyle = found ? 'rgba(232,182,76,0.12)' : 'rgba(20,26,44,0.8)';
  ctx.fill();
  if (!found) {
    ctx.fillStyle = '#5a6478';
    ctx.font = `bold ${Math.floor(s * 0.5)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', s / 2, s / 2 + 1);
    ctx.restore();
    return;
  }
  ctx.strokeStyle = GOLD_BRIGHT;
  ctx.fillStyle = GOLD_BRIGHT;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  if (id === 'key') {
    ctx.beginPath();
    ctx.arc(s * 0.38, s * 0.42, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.44, s * 0.48);
    ctx.lineTo(s * 0.72, s * 0.72);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.62, s * 0.62);
    ctx.lineTo(s * 0.62, s * 0.74);
    ctx.moveTo(s * 0.70, s * 0.70);
    ctx.lineTo(s * 0.70, s * 0.80);
    ctx.stroke();
  } else if (id === 'musicbox') {
    ctx.strokeRect(s * 0.24, s * 0.34, s * 0.52, s * 0.36);
    ctx.beginPath();
    ctx.moveTo(s * 0.5, s * 0.34);
    ctx.lineTo(s * 0.5, s * 0.22);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(s * 0.5, s * 0.2, 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = GOLD_BRIGHT;
    ctx.font = `bold ${Math.floor(s * 0.22)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText('♪', s * 0.5, s * 0.58);
  } else if (id === 'oil') {
    ctx.beginPath();
    ctx.moveTo(s * 0.5, s * 0.2);
    ctx.lineTo(s * 0.62, s * 0.36);
    ctx.lineTo(s * 0.62, s * 0.68);
    ctx.quadraticCurveTo(s * 0.62, s * 0.8, s * 0.5, s * 0.8);
    ctx.quadraticCurveTo(s * 0.38, s * 0.8, s * 0.38, s * 0.68);
    ctx.lineTo(s * 0.38, s * 0.36);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = 'rgba(232,182,76,0.5)';
    ctx.fillRect(s * 0.42, s * 0.55, s * 0.16, s * 0.2);
  } else if (id === 'tide') {
    ctx.strokeRect(s * 0.22, s * 0.22, s * 0.56, s * 0.56);
    ctx.beginPath();
    ctx.moveTo(s * 0.24, s * 0.62);
    ctx.quadraticCurveTo(s * 0.38, s * 0.4, s * 0.5, s * 0.55);
    ctx.quadraticCurveTo(s * 0.62, s * 0.68, s * 0.76, s * 0.45);
    ctx.stroke();
  } else if (id === 'compass') {
    ctx.beginPath();
    ctx.arc(s * 0.5, s * 0.5, s * 0.28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.5, s * 0.32);
    ctx.lineTo(s * 0.56, s * 0.5);
    ctx.lineTo(s * 0.5, s * 0.68);
    ctx.lineTo(s * 0.44, s * 0.5);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// A wall tide chart: a paper sheet with a wave and "HIGH TIDE AT 3".
export function drawTideChart(ctx, x, y, w, h, revealed) {
  ctx.save();
  ctx.fillStyle = '#6b4a2c';
  ctx.fillRect(x - 5, y - 5, w + 10, h + 10);
  ctx.fillStyle = PAPER;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#2a4a6a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 8, y + h - 24);
  ctx.quadraticCurveTo(x + w * 0.3, y + 18, x + w * 0.5, y + h - 30);
  ctx.quadraticCurveTo(x + w * 0.7, y + h - 44, x + w - 8, y + 20);
  ctx.stroke();
  ctx.fillStyle = '#1c2436';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('TIDE', x + 10, y + 16);
  if (revealed) {
    ctx.fillStyle = '#8a1a1a';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText('HIGH TIDE AT 3', x + 10, y + h - 8);
  }
  ctx.restore();
}

// The keeper's logbook, open on a table.
export function drawLogbook(ctx, x, y, w, h, revealed) {
  ctx.save();
  ctx.fillStyle = '#2a1c10';
  ctx.fillRect(x - 4, y - 4, w + 8, h + 8);
  ctx.fillStyle = PAPER;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.stroke();
  ctx.fillStyle = '#3a2c1a';
  ctx.font = '11px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('night watch —', x + 8, y + 18);
  ctx.fillText('the lamp only wakes', x + 8, y + 34);
  ctx.fillText('for the song', x + 8, y + 48);
  if (revealed) {
    ctx.fillStyle = '#8a1a1a';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.fillText('of the GULLS', x + 8, y + 64);
  }
  ctx.restore();
}

// A brass music box on the steps.
export function drawMusicBox(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#8a6a2a';
  ctx.fillRect(-s / 2, -s * 0.2, s, s * 0.55);
  ctx.fillStyle = '#a8842e';
  ctx.fillRect(-s / 2, -s * 0.32, s, s * 0.14);
  ctx.strokeStyle = GOLD_BRIGHT;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.32);
  ctx.lineTo(0, -s * 0.55);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -s * 0.58, 5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = GOLD_BRIGHT;
  ctx.font = `bold ${Math.floor(s * 0.4)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillText('♪', 0, s * 0.28);
  ctx.restore();
}

// A small wall safe with a dial.
export function drawSafe(ctx, x, y, w, h, open) {
  ctx.save();
  ctx.fillStyle = '#3a4048';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#2c3138';
  ctx.fillRect(x + 6, y + 6, w - 12, h - 12);
  if (open) {
    ctx.fillStyle = '#0d1020';
    ctx.fillRect(x + 10, y + 10, w - 20, h - 20);
    ctx.fillStyle = GOLD_BRIGHT;
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('OIL FLASK', x + w / 2, y + h / 2 + 4);
  } else {
    ctx.strokeStyle = '#c8ccd4';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h / 2 - 4, 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y + h / 2 - 4);
    ctx.lineTo(x + w / 2 + 8, y + h / 2 - 12);
    ctx.stroke();
  }
  ctx.restore();
}

// A chest of three drawers; the third one glows when the beam finds it.
export function drawDrawers(ctx, x, y, w, h, thirdOpen) {
  ctx.save();
  ctx.fillStyle = WOOD;
  ctx.fillRect(x, y, w, h);
  for (let i = 0; i < 3; i++) {
    const dy = y + 8 + i * ((h - 16) / 3);
    const dh = (h - 16) / 3 - 6;
    ctx.fillStyle = i === 2 ? WOOD_LIGHT : WOOD_DARK;
    ctx.fillRect(x + 8, dy, w - 16, dh);
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.arc(x + w / 2, dy + dh / 2, 4, 0, Math.PI * 2);
    ctx.fill();
    if (i === 2 && thirdOpen) {
      ctx.fillStyle = GOLD_BRIGHT;
      ctx.font = 'bold 11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('3', x + w / 2, dy - 2);
    }
  }
  ctx.restore();
}
