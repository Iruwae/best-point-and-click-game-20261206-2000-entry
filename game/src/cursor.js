// cursor.js — the cursor says what answers back.
// eye = Look, hand = Take, boot = Walk / change room, gear = Use.
// A small text label sits beside the shape with the hotspot's own words.

import { GOLD_BRIGHT, CREAM } from './art.js';

export const VERBS = {
  look: 'Look',
  take: 'Take',
  walk: 'Walk',
  use: 'Use',
};

// Which verb the cursor shows for a hotspot right now. With an inventory
// object selected, the cursor becomes Use on any hotspot it can touch.
export function verbFor(game, hs) {
  if (!hs) return null;
  if (game.selected) return 'use';
  return hs.verb;
}

function drawEye(ctx, x, y) {
  ctx.strokeStyle = GOLD_BRIGHT;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(x, y, 11, 7, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = GOLD_BRIGHT;
  ctx.beginPath();
  ctx.arc(x, y, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawHand(ctx, x, y) {
  ctx.strokeStyle = GOLD_BRIGHT;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 7, y + 2);
  ctx.lineTo(x - 7, y - 6);
  ctx.lineTo(x - 3, y - 6);
  ctx.lineTo(x - 3, y - 9);
  ctx.lineTo(x + 1, y - 9);
  ctx.lineTo(x + 1, y - 6);
  ctx.lineTo(x + 5, y - 6);
  ctx.lineTo(x + 5, y - 2);
  ctx.lineTo(x + 7, y + 4);
  ctx.lineTo(x + 2, y + 9);
  ctx.lineTo(x - 5, y + 9);
  ctx.closePath();
  ctx.stroke();
}

function drawBoot(ctx, x, y) {
  ctx.strokeStyle = GOLD_BRIGHT;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 6, y - 8);
  ctx.lineTo(x - 6, y + 4);
  ctx.lineTo(x - 9, y + 4);
  ctx.lineTo(x - 9, y + 9);
  ctx.lineTo(x + 8, y + 9);
  ctx.lineTo(x + 8, y + 4);
  ctx.lineTo(x + 2, y + 4);
  ctx.lineTo(x + 2, y - 8);
  ctx.closePath();
  ctx.stroke();
}

function drawGear(ctx, x, y) {
  ctx.strokeStyle = GOLD_BRIGHT;
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * 6, y + Math.sin(a) * 6);
    ctx.lineTo(x + Math.cos(a) * 10, y + Math.sin(a) * 10);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(x, y, 6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = GOLD_BRIGHT;
  ctx.beginPath();
  ctx.arc(x, y, 2, 0, Math.PI * 2);
  ctx.fill();
}

export function drawCursor(ctx, x, y, verb, label) {
  ctx.save();
  if (verb === 'look') drawEye(ctx, x, y);
  else if (verb === 'take') drawHand(ctx, x, y);
  else if (verb === 'walk') drawBoot(ctx, x, y);
  else if (verb === 'use') drawGear(ctx, x, y);
  else {
    // No hotspot: a small lantern dot follows the cursor.
    ctx.fillStyle = 'rgba(255, 217, 122, 0.9)';
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  if (label) {
    ctx.font = 'bold 13px Georgia, serif';
    const w = ctx.measureText(label).width;
    ctx.fillStyle = 'rgba(5, 8, 20, 0.85)';
    ctx.fillRect(x + 14, y - 22, w + 14, 22);
    ctx.strokeStyle = 'rgba(232, 182, 76, 0.6)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 14, y - 22, w + 14, 22);
    ctx.fillStyle = CREAM;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + 21, y - 11);
  }
  ctx.restore();
}
