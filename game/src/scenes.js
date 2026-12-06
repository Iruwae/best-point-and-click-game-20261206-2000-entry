// scenes.js — the 3 rooms of Cape Wren lighthouse.
// Each room paints itself with the procedural art helpers and declares its
// hotspots. What a hotspot DOES lives in puzzles.js; this file only says
// where things are, what verb they answer with, and what they are called.

import { beamCovers } from './lantern.js';
import {
  W, SCENE_H, WOOD, WOOD_DARK, WOOD_LIGHT, GOLD, CREAM,
  wallGradient, floorBoards, drawWindow, drawFireplace, drawPortrait,
  drawLens, drawTideChart, drawLogbook, drawMusicBox, drawSafe, drawDrawers,
} from './art.js';

// --- The Cottage (parlour) -------------------------------------------
// Focal point: fireplace + portrait of Mira's father.
function paintCottage(ctx, game, t) {
  wallGradient(ctx, 0, 0, W, 430, '#2a2118', '#1a140d');
  floorBoards(ctx, 430, SCENE_H - 430, '#3a2a1a', 'rgba(0,0,0,0.35)');
  // rug
  ctx.fillStyle = '#5a2a3a';
  ctx.beginPath();
  ctx.ellipse(640, 500, 260, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, 500, 230, 26, 0, 0, Math.PI * 2);
  ctx.stroke();
  drawFireplace(ctx, 80, 200, 180, 220, t);
  drawPortrait(ctx, 430, 130, 110, 150, game.beamCoversPortrait, game.codeVisible);
  drawSafe(ctx, 600, 200, 70, 70, game.flags.safeOpen);
  drawDrawers(ctx, 830, 370, 170, 110, game.flags.tideRead);
  drawWindow(ctx, 950, 110, 150, 170, t, false);
  // mantel compass (hidden until the beam finds it)
  if (!game.flags.compass && game.beamCoversCompass) {
    ctx.save();
    ctx.translate(170, 172);
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(3, 0);
    ctx.lineTo(0, 8);
    ctx.lineTo(-3, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // door to the stairwell
  ctx.fillStyle = WOOD_DARK;
  ctx.fillRect(1120, 220, 90, 210);
  ctx.fillStyle = WOOD;
  ctx.fillRect(1130, 230, 70, 190);
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.arc(1188, 330, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('STAIRWELL', 1165, 210);
}

const cottageHotspots = [
  { id: 'portrait', x: 485, y: 205, r: 70, verb: 'look', label: 'Look at the portrait', hidden: false },
  { id: 'compass', x: 170, y: 172, r: 30, verb: 'take', label: 'Take the compass', hidden: true },
  { id: 'safe', x: 635, y: 235, r: 46, verb: 'use', label: 'Open the safe', hidden: false },
  { id: 'drawers', x: 915, y: 425, r: 62, verb: 'take', label: 'Open the third drawer', hidden: false },
  { id: 'fireplace', x: 170, y: 310, r: 62, verb: 'look', label: 'Look at the fire', hidden: false },
  { id: 'cottageDoor', x: 1165, y: 325, r: 58, verb: 'walk', label: 'Climb to the stairwell', hidden: false, exit: 'stairwell' },
];

// --- The Stairwell -----------------------------------------------------
// Focal point: tide chart on the wall + storm window.
function paintStairwell(ctx, game, t) {
  wallGradient(ctx, 0, 0, W, 430, '#232a38', '#141824');
  floorBoards(ctx, 430, SCENE_H - 430, '#2c2620', 'rgba(0,0,0,0.35)');
  // the steps, rising left to right
  ctx.fillStyle = '#3a3428';
  for (let i = 0; i < 8; i++) {
    const sx = 120 + i * 120;
    const sy = 470 - i * 26;
    ctx.fillRect(sx, sy, 120, 30);
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.lineWidth = 2;
    ctx.strokeRect(sx, sy, 120, 30);
  }
  drawTideChart(ctx, 260, 140, 150, 110, game.flags.tideRead);
  drawWindow(ctx, 500, 100, 160, 180, t, false);
  if (!game.flags.musicBox && game.beamCoversMusicBox) {
    drawMusicBox(ctx, 700, 430, 44);
  }
  // door to the lamp room, top right
  ctx.fillStyle = WOOD_DARK;
  ctx.fillRect(1040, 140, 90, 200);
  ctx.fillStyle = WOOD;
  ctx.fillRect(1050, 150, 70, 180);
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.arc(1108, 250, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('LAMP ROOM', 1085, 130);
  // stairs down, bottom left
  ctx.fillStyle = '#141824';
  ctx.beginPath();
  ctx.moveTo(40, 580);
  ctx.lineTo(220, 580);
  ctx.lineTo(220, 520);
  ctx.lineTo(40, 520);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('DOWN', 130, 512);
}

const stairwellHotspots = [
  { id: 'tide', x: 335, y: 195, r: 66, verb: 'take', label: 'Take the tide chart', hidden: false },
  { id: 'musicbox', x: 700, y: 430, r: 42, verb: 'take', label: 'Take the music box', hidden: true },
  { id: 'stormWindow', x: 580, y: 190, r: 62, verb: 'look', label: 'Look at the storm', hidden: false },
  { id: 'lampDoor', x: 1085, y: 240, r: 58, verb: 'walk', label: 'Climb to the lamp room', hidden: false, exit: 'lamp' },
  { id: 'stairsDown', x: 130, y: 545, r: 56, verb: 'walk', label: 'Go down to the cottage', hidden: false, exit: 'cottage' },
];

// --- The Lamp Room -----------------------------------------------------
// Focal point: the great lighthouse lens.
function paintLampRoom(ctx, game, t) {
  const lit = game.flags.lampLit;
  wallGradient(ctx, 0, 0, W, 430, lit ? '#3a2a1e' : '#1a2032', lit ? '#241a12' : '#0d1120');
  floorBoards(ctx, 430, SCENE_H - 430, '#2c2620', 'rgba(0,0,0,0.35)');
  drawWindow(ctx, 1000, 90, 140, 160, t, lit);
  drawLens(ctx, 640, 260, 120, lit, t);
  // table with the logbook
  ctx.fillStyle = WOOD;
  ctx.fillRect(180, 470, 220, 14);
  ctx.fillStyle = WOOD_DARK;
  ctx.fillRect(190, 484, 12, 70);
  ctx.fillRect(378, 484, 12, 70);
  drawLogbook(ctx, 220, 420, 130, 80, game.flags.logRead);
  // stairs down, bottom right
  ctx.fillStyle = '#141824';
  ctx.beginPath();
  ctx.moveTo(1060, 580);
  ctx.lineTo(1240, 580);
  ctx.lineTo(1240, 520);
  ctx.lineTo(1060, 520);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('DOWN', 1150, 512);
}

const lampHotspots = [
  { id: 'lens', x: 640, y: 260, r: 130, verb: 'use', label: 'Play the music box at the lens', hidden: false },
  { id: 'logbook', x: 285, y: 460, r: 56, verb: 'look', label: "Read the keeper's logbook", hidden: false },
  { id: 'lampDown', x: 1150, y: 545, r: 56, verb: 'walk', label: 'Go down to the stairwell', hidden: false, exit: 'stairwell' },
];

// --- Registry ----------------------------------------------------------
export const ROOMS = {
  cottage: {
    id: 'cottage',
    name: 'The Cottage',
    paint: paintCottage,
    hotspots: cottageHotspots,
    mira: { x: 300, y: 430 },
    spawn: { x: 640, y: 470 },
  },
  stairwell: {
    id: 'stairwell',
    name: 'The Stairwell',
    paint: paintStairwell,
    hotspots: stairwellHotspots,
    mira: null,
    spawn: { x: 640, y: 470 },
  },
  lamp: {
    id: 'lamp',
    name: 'The Lamp Room',
    paint: paintLampRoom,
    hotspots: lampHotspots,
    mira: null,
    spawn: { x: 640, y: 470 },
  },
};

export function roomOf(game) {
  return ROOMS[game.room];
}

// The hotspot under a point, if any (nearest first). Hidden hotspots only
// count when the beam covers them — a hidden clue does not exist in the dark.
export function hotspotAt(game, x, y) {
  const room = roomOf(game);
  let best = null;
  let bestD = Infinity;
  for (const hs of room.hotspots) {
    if (hs.hidden && !beamCovers(game.beam, hs.x, hs.y)) continue;
    const dx = x - hs.x;
    const dy = y - hs.y;
    const d = dx * dx + dy * dy;
    if (d < hs.r * hs.r && d < bestD) {
      best = hs;
      bestD = d;
    }
  }
  return best;
}
