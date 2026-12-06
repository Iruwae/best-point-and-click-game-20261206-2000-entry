// render.js — the full draw pipeline, one frame at a time.
// Order: room art -> darkness (beam hole) -> beam spill -> characters
// (with their own small glow, so they read even in the dark) -> hotspot
// markers (hidden ones only inside the beam) -> dialogue bar -> inventory
// strip -> cursor. The UI bars are never darkened.

import { W, H, SCENE_H, DIALOGUE_Y, DIALOGUE_H, INV_Y, CREAM, GOLD, GOLD_BRIGHT } from './art.js';
import { drawDarkness, drawBeamSpill, drawPersonGlow, beamCovers } from './lantern.js';
import { ROOMS, hotspotAt } from './scenes.js';
import { drawPlayer, drawMira } from './art.js';
import { currentLine } from './dialogue.js';
import { renderInventory } from './inventory.js';
import { drawCursor, verbFor } from './cursor.js';

// Which beam-dependent clues are revealed right now. Computed fresh each
// frame from the beam position, so the reveal is purely a function of light.
export function computeReveals(game) {
  const b = game.beam;
  game.beamCoversPortrait = beamCovers(b, 485, 205);
  game.beamCoversCompass = beamCovers(b, 170, 172) && !game.flags.compass;
  game.beamCoversMusicBox = beamCovers(b, 700, 430) && !game.flags.musicBox;
  game.codeVisible = game.flags.codeRead;
}

function drawHotspotMarkers(ctx, game, t) {
  const room = ROOMS[game.room];
  for (const hs of room.hotspots) {
    if (hs.hidden && !beamCovers(game.beam, hs.x, hs.y)) continue;
    // A taken item's hotspot stops glowing once collected.
    if (hs.id === 'compass' && game.flags.compass) continue;
    if (hs.id === 'musicbox' && game.flags.musicBox) continue;
    if (hs.id === 'tide' && game.flags.tideRead) continue;
    const pulse = 13 + Math.sin(t * 3 + hs.x) * 2;
    const g = ctx.createRadialGradient(hs.x, hs.y, 2, hs.x, hs.y, 30);
    g.addColorStop(0, 'rgba(255, 217, 122, 0.5)');
    g.addColorStop(1, 'rgba(255, 217, 122, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(hs.x, hs.y, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 217, 122, 0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(hs.x, hs.y, pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = GOLD_BRIGHT;
    ctx.beginPath();
    ctx.arc(hs.x, hs.y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawDialogueBar(ctx, game) {
  ctx.save();
  ctx.fillStyle = '#0a0e1e';
  ctx.fillRect(0, DIALOGUE_Y, W, DIALOGUE_H);
  ctx.strokeStyle = '#2a3350';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, DIALOGUE_Y);
  ctx.lineTo(W, DIALOGUE_Y);
  ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('MIRA', 24, DIALOGUE_Y + DIALOGUE_H / 2);
  ctx.fillStyle = CREAM;
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText('“' + currentLine(game) + '”', 90, DIALOGUE_Y + DIALOGUE_H / 2 + 1);
  ctx.restore();
}

export function renderPlay(ctx, game, t) {
  const room = ROOMS[game.room];
  computeReveals(game);
  room.paint(ctx, game, t);
  // room name, top left
  ctx.save();
  ctx.fillStyle = 'rgba(232, 182, 76, 0.9)';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(room.name.toUpperCase(), 24, 34);
  ctx.fillStyle = 'rgba(232, 230, 200, 0.55)';
  ctx.font = '12px Georgia, serif';
  ctx.fillText('Cape Wren — one stormy night', 24, 54);
  ctx.restore();
  drawDarkness(ctx, game.beam, game.darkCanvas);
  drawBeamSpill(ctx, game.beam);
  // Mira, then the player — both carry a small glow so they read in the dark.
  const mira = room.mira;
  if (mira && (!game.shotMiraHidden)) {
    drawPersonGlow(ctx, mira.x, mira.y);
    drawMira(ctx, mira.x, mira.y, t);
  }
  if (game.shotMiraAt) {
    // Staged Mira in the lamp room: a silhouette, dim against the dark.
    ctx.save();
    ctx.globalAlpha = 0.55;
    drawPersonGlow(ctx, game.shotMiraAt.x, game.shotMiraAt.y);
    drawMira(ctx, game.shotMiraAt.x, game.shotMiraAt.y, t);
    ctx.restore();
  }
  drawPersonGlow(ctx, game.player.x, game.player.y);
  drawPlayer(ctx, game.player.x, game.player.y, game.player.walking, t);
  drawHotspotMarkers(ctx, game, t);
  drawDialogueBar(ctx, game);
  renderInventory(ctx, game);
  // cursor (custom; the native cursor is hidden by CSS)
  const hs = hotspotAt(game, game.mouse.x, game.mouse.y);
  const verb = verbFor(game, hs);
  const label = hs ? hs.label : null;
  drawCursor(ctx, game.mouse.x, game.mouse.y, verb, label);
}

function drawTitle(ctx, game, t) {
  ctx.save();
  ctx.fillStyle = '#04060f';
  ctx.fillRect(0, 0, W, H);
  // sea
  const g = ctx.createLinearGradient(0, 380, 0, H);
  g.addColorStop(0, '#0b1e3a');
  g.addColorStop(1, '#04060f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 380, W, H - 380);
  ctx.strokeStyle = 'rgba(140,170,210,0.25)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 5; i++) {
    const yy = 420 + i * 48;
    ctx.beginPath();
    ctx.moveTo(0, yy);
    ctx.bezierCurveTo(300, yy - 8 + Math.sin(t + i) * 4, 900, yy + 8, W, yy - 4);
    ctx.stroke();
  }
  // lighthouse silhouette
  ctx.fillStyle = '#0a0e1e';
  ctx.beginPath();
  ctx.moveTo(560, 420);
  ctx.lineTo(600, 120);
  ctx.lineTo(680, 120);
  ctx.lineTo(720, 420);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#0a0e1e';
  ctx.fillRect(590, 96, 100, 28);
  // sweeping beam
  const sweep = Math.sin(t * 0.5) * 0.5;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = 'rgba(255, 220, 130, 0.10)';
  ctx.beginPath();
  ctx.moveTo(640, 110);
  ctx.lineTo(640 + 500, 60 + sweep * 90);
  ctx.lineTo(640 + 500, 190 + sweep * 90);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath();
  ctx.arc(640, 110, 10, 0, Math.PI * 2);
  ctx.fill();
  // title
  ctx.fillStyle = GOLD_BRIGHT;
  ctx.font = 'bold 64px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE LANTERN KEEPER', W / 2, 520);
  ctx.fillStyle = CREAM;
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('light reveals what the dark hides', W / 2, 556);
  ctx.fillStyle = 'rgba(232, 230, 200, 0.8)';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('3 rooms · 9 hidden secrets · 1 lamp to light before dawn', W / 2, 596);
  const blink = 0.55 + Math.sin(t * 3) * 0.35;
  ctx.fillStyle = `rgba(255, 217, 122, ${blink})`;
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('— click to begin —', W / 2, 648);
  ctx.restore();
}

function drawEnding(ctx, game, t) {
  // The lamp room, lit, dawn in the window — then the verdict.
  const room = ROOMS.lamp;
  computeReveals(game);
  room.paint(ctx, game, t);
  ctx.save();
  ctx.fillStyle = 'rgba(255, 190, 90, 0.10)';
  ctx.fillRect(0, 0, W, SCENE_H);
  ctx.restore();
  // dawn panel
  ctx.save();
  ctx.fillStyle = 'rgba(5, 8, 20, 0.88)';
  ctx.fillRect(240, 120, 800, 300);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.strokeRect(240, 120, 800, 300);
  ctx.fillStyle = GOLD_BRIGHT;
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('DAWN BREAKS', W / 2, 200);
  ctx.fillStyle = CREAM;
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('— the lamp is lit —', W / 2, 244);
  ctx.font = '20px Georgia, serif';
  ctx.fillText(`Secrets found ${game.secretsFound || 0}/9`, W / 2, 296);
  const mins = Math.floor((game.endTime || 0) / 60);
  const secs = Math.floor((game.endTime || 0) % 60);
  ctx.fillText(`One night: ${mins}:${String(secs).padStart(2, '0')}`, W / 2, 330);
  ctx.fillStyle = 'rgba(232, 230, 200, 0.8)';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('The ship passes safe. Mira keeps the light — and you kept it with her.', W / 2, 372);
  const blink = 0.55 + Math.sin(t * 3) * 0.35;
  ctx.fillStyle = `rgba(255, 217, 122, ${blink})`;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('— click to play again —', W / 2, 470);
  ctx.restore();
  drawDialogueBar(ctx, game);
  renderInventory(ctx, game);
  drawCursor(ctx, game.mouse.x, game.mouse.y, null, null);
}

export function renderFrame(ctx, game, t) {
  ctx.clearRect(0, 0, W, H);
  if (game.screen === 'title') {
    drawTitle(ctx, game, t);
  } else if (game.screen === 'ending') {
    drawEnding(ctx, game, t);
  } else {
    renderPlay(ctx, game, t);
  }
  // room-change fade
  if (game.fade > 0) {
    ctx.fillStyle = `rgba(0, 0, 0, ${game.fade})`;
    ctx.fillRect(0, 0, W, H);
  }
}
