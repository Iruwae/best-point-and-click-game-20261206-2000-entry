// lantern.js — THE MECHANIC: lantern light.
// The scene is painted dark. A lantern beam follows the cursor. Hidden
// hotspots and clues are invisible outside the beam and glow inside it.
// The darkness is a dark-blue overlay with a bright circular hole cut out
// around the beam; anything drawn after the overlay stays lit.

import { W, SCENE_H } from './art.js';

export const BEAM_RADIUS = 190;

export function createBeam() {
  return { x: W / 2, y: SCENE_H / 2, r: BEAM_RADIUS, targetX: W / 2, targetY: SCENE_H / 2 };
}

export function moveBeam(beam, x, y) {
  beam.targetX = x;
  beam.targetY = y;
}

export function stepBeam(beam) {
  // Ease toward the cursor so the light feels carried, not glued.
  beam.x += (beam.targetX - beam.x) * 0.25;
  beam.y += (beam.targetY - beam.y) * 0.25;
}

export function beamCovers(beam, x, y, extra) {
  const dx = x - beam.x;
  const dy = y - beam.y;
  const r = beam.r + (extra || 0);
  return dx * dx + dy * dy < r * r;
}

// Paint the darkness over the scene area only (the UI bars stay lit).
// Returns nothing; draws onto ctx.
export function drawDarkness(ctx, beam, darkCanvas) {
  const dctx = darkCanvas.getContext('2d');
  dctx.clearRect(0, 0, W, SCENE_H);
  dctx.globalCompositeOperation = 'source-over';
  dctx.fillStyle = 'rgba(4, 8, 24, 0.86)';
  dctx.fillRect(0, 0, W, SCENE_H);
  // Cut the beam hole: a soft radial gradient, bright centre, feathered edge.
  dctx.globalCompositeOperation = 'destination-out';
  const g = dctx.createRadialGradient(beam.x, beam.y, 10, beam.x, beam.y, beam.r);
  g.addColorStop(0, 'rgba(0,0,0,1)');
  g.addColorStop(0.55, 'rgba(0,0,0,0.95)');
  g.addColorStop(0.85, 'rgba(0,0,0,0.45)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  dctx.fillStyle = g;
  dctx.beginPath();
  dctx.arc(beam.x, beam.y, beam.r, 0, Math.PI * 2);
  dctx.fill();
  ctx.drawImage(darkCanvas, 0, 0);
  // A thin warm ring where the light ends, so the beam reads as a beam.
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 225, 150, 0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(beam.x, beam.y, beam.r * 0.92, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

// A soft warm spill around the beam so the lit area feels like lamplight.
export function drawBeamSpill(ctx, beam) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(beam.x, beam.y, 10, beam.x, beam.y, beam.r * 0.7);
  g.addColorStop(0, 'rgba(255, 214, 130, 0.10)');
  g.addColorStop(1, 'rgba(255, 214, 130, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(beam.x, beam.y, beam.r * 0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// A faint personal glow around a character, so the player and Mira read
// even when the beam is elsewhere.
export function drawPersonGlow(ctx, x, y) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 4, x, y, 90);
  g.addColorStop(0, 'rgba(255, 210, 120, 0.12)');
  g.addColorStop(1, 'rgba(255, 210, 120, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, 90, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
