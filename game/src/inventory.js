// inventory.js — the strip at the bottom of the screen.
// Five objects, in the order they are found. Found objects are lit;
// not-yet-found ones show as dark silhouettes with "?". Click an object,
// then click a hotspot to use it on that hotspot.

import { INV_Y, INV_H, W, GOLD, CREAM } from './art.js';
import { drawIcon } from './art.js';

export const ITEMS = [
  { id: 'compass', name: 'Compass' },
  { id: 'tide', name: 'Tide chart' },
  { id: 'key', name: 'Brass key' },
  { id: 'musicbox', name: 'Music box' },
  { id: 'oil', name: 'Oil flask' },
];

const SLOT = 56;
const GAP = 14;

export function slotRect(i) {
  const total = ITEMS.length * SLOT + (ITEMS.length - 1) * GAP;
  const x0 = (W - total) / 2;
  return { x: x0 + i * (SLOT + GAP), y: INV_Y + 6, w: SLOT, h: SLOT };
}

export function itemAt(game, x, y) {
  for (let i = 0; i < ITEMS.length; i++) {
    const r = slotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
      return ITEMS[i].id;
    }
  }
  return null;
}

export function renderInventory(ctx, game) {
  ctx.save();
  // strip background
  ctx.fillStyle = '#0a0e1e';
  ctx.fillRect(0, INV_Y, W, INV_H);
  ctx.strokeStyle = '#2a3350';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, INV_Y);
  ctx.lineTo(W, INV_Y);
  ctx.stroke();
  ctx.fillStyle = '#8a94ac';
  ctx.font = '11px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 24, INV_Y + 24);
  ctx.textAlign = 'right';
  ctx.fillText(`Secrets ${game.secretsFound || 0}/9`, W - 24, INV_Y + 24);
  for (let i = 0; i < ITEMS.length; i++) {
    const item = ITEMS[i];
    const r = slotRect(i);
    const found = game.inventory.includes(item.id);
    drawIcon(ctx, item.id, r.x, r.y, SLOT, found);
    if (game.selected === item.id) {
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 3;
      ctx.strokeRect(r.x - 3, r.y - 3, SLOT + 6, SLOT + 6);
    }
    if (found) {
      ctx.fillStyle = CREAM;
      ctx.font = '11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(item.name, r.x + SLOT / 2, r.y + SLOT + 10);
    }
  }
  ctx.restore();
}

// Clicking a found inventory object selects it (click again to deselect).
// Clicking an unfound silhouette does nothing.
export function clickInventory(game, x, y) {
  const id = itemAt(game, x, y);
  if (!id) return false;
  if (!game.inventory.includes(id)) return true; // clicked the strip, ate the click
  game.selected = game.selected === id ? null : id;
  return true;
}
