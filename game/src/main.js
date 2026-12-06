// main.js — boot, game loop, input, walking, room changes.
// The Lantern Keeper: one stormy night, three rooms, one lamp to light.

import { W, H, SCENE_H, INV_Y } from './art.js';
import { createBeam, moveBeam, stepBeam } from './lantern.js';
import { ROOMS, hotspotAt } from './scenes.js';
import { createFlags } from './puzzles.js';
import { handleHotspot, useItemOn } from './puzzles.js';
import { clickInventory } from './inventory.js';
import { renderFrame } from './render.js';
import { musicBox, footstep, unlockAudio } from './audio.js';

export function createGame() {
  const darkCanvas = document.createElement('canvas');
  darkCanvas.width = W;
  darkCanvas.height = SCENE_H;
  return {
    screen: 'title',
    room: 'cottage',
    flags: createFlags(),
    secrets: {},
    secretsFound: 0,
    inventory: [],
    selected: null,
    player: { x: 640, y: 470, tx: 640, ty: 470, walking: false },
    beam: createBeam(),
    mouse: { x: 640, y: 290 },
    dialogueOverride: null,
    stuckCount: 0,
    codeVisible: false,
    beamCoversPortrait: false,
    beamCoversCompass: false,
    beamCoversMusicBox: false,
    fade: 0,
    fadeDir: 0,
    pendingRoom: null,
    pendingAction: null,
    pendingExit: null,
    elapsed: 0,
    endTime: 0,
    t: 0,
    stepTimer: 0,
    darkCanvas,
    audio: { musicBox },
    shotMiraAt: null,
    shotMiraHidden: false,
  };
}

// Walk the player toward a point; run `then` on arrival.
function walkTo(game, x, y, then) {
  const px = Math.max(40, Math.min(W - 40, x));
  const py = Math.max(400, Math.min(540, y));
  const dx = px - game.player.x;
  const dy = py - game.player.y;
  if (dx * dx + dy * dy < 60 * 60) {
    then();
    return;
  }
  game.player.tx = px;
  game.player.ty = py;
  game.player.walking = true;
  game.pendingAction = then;
}

function stepWalk(game, dt) {
  const p = game.player;
  if (!p.walking) return;
  const dx = p.tx - p.x;
  const dy = p.ty - p.y;
  const d = Math.hypot(dx, dy);
  const speed = 280;
  if (d < speed * dt + 2) {
    p.x = p.tx;
    p.y = p.ty;
    p.walking = false;
    const then = game.pendingAction;
    game.pendingAction = null;
    if (then) then();
    return;
  }
  p.x += (dx / d) * speed * dt;
  p.y += (dy / d) * speed * dt;
  game.stepTimer += dt;
  if (game.stepTimer > 0.28) {
    game.stepTimer = 0;
    footstep();
  }
}

function startRoomChange(game, to) {
  game.pendingRoom = to;
  game.fadeDir = 1;
}

function stepFade(game, dt) {
  if (game.fadeDir === 0) return;
  game.fade += game.fadeDir * dt * 3.2;
  if (game.fadeDir > 0 && game.fade >= 1) {
    game.fade = 1;
    game.room = game.pendingRoom;
    game.pendingRoom = null;
    const spawn = ROOMS[game.room].spawn;
    game.player.x = spawn.x;
    game.player.y = spawn.y;
    game.player.tx = spawn.x;
    game.player.ty = spawn.y;
    game.player.walking = false;
    game.dialogueOverride = null;
    game.beam.x = spawn.x;
    game.beam.y = spawn.y - 120;
    game.beam.targetX = spawn.x;
    game.beam.targetY = spawn.y - 120;
    game.fadeDir = -1;
  } else if (game.fadeDir < 0 && game.fade <= 0) {
    game.fade = 0;
    game.fadeDir = 0;
  }
}

// Click handling: inventory first, then hotspots (walk there, then act).
function onClick(game, x, y) {
  if (game.screen === 'title') {
    game.screen = 'play';
    unlockAudio();
    return;
  }
  if (game.screen === 'ending') {
    const fresh = createGame();
    fresh.darkCanvas = game.darkCanvas;
    Object.assign(game, fresh);
    game.screen = 'title';
    return;
  }
  if (y >= INV_Y) {
    clickInventory(game, x, y);
    return;
  }
  const hs = hotspotAt(game, x, y);
  if (!hs) {
    game.selected = null;
    return;
  }
  const act = () => {
    if (game.selected) {
      const item = game.selected;
      game.selected = null;
      useItemOn(game, item, hs);
    } else if (hs.exit) {
      startRoomChange(game, hs.exit);
    } else {
      handleHotspot(game, hs);
    }
  };
  walkTo(game, hs.x, hs.y, act);
}

function toCanvas(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * W,
    y: ((clientY - rect.top) / rect.height) * H,
  };
}

function boot() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const game = createGame();
  window.__game = game;

  canvas.addEventListener('mousemove', (e) => {
    const p = toCanvas(canvas, e.clientX, e.clientY);
    game.mouse.x = p.x;
    game.mouse.y = p.y;
    moveBeam(game.beam, p.x, p.y);
  });
  canvas.addEventListener('click', (e) => {
    const p = toCanvas(canvas, e.clientX, e.clientY);
    game.mouse.x = p.x;
    game.mouse.y = p.y;
    moveBeam(game.beam, p.x, p.y);
    onClick(game, p.x, p.y);
  });

  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot) {
    // Deterministic screenshot staging: paint twice, then signal readiness.
    import('./shots.js').then((m) => {
      m.stageShot(game, shot, params.get('seed') || '1');
      renderFrame(ctx, game, game.t);
      renderFrame(ctx, game, game.t);
      window.__shotReady = true;
    });
    return;
  }

  // Paint once immediately, so the title is up even before the first
  // animation frame (and in environments where rAF is throttled).
  renderFrame(ctx, game, 0);

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    game.t += dt;
    if (game.screen === 'play') game.elapsed += dt;
    stepBeam(game.beam);
    stepWalk(game, dt);
    stepFade(game, dt);
    renderFrame(ctx, game, game.t);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}

boot();
