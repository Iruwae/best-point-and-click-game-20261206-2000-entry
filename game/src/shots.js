// shots.js — deterministic screenshot staging (?shot=<name>&seed=N).
// Each shot sets one exact game state, paints the scene twice, and sets
// window.__shotReady. The seed is accepted for determinism but the scenes
// are fully deterministic already, so it changes nothing.

import { LINES, setOverride } from './dialogue.js';

function setBeam(game, x, y) {
  game.beam.x = x;
  game.beam.y = y;
  game.beam.targetX = x;
  game.beam.targetY = y;
  game.mouse.x = x;
  game.mouse.y = y;
}

function allFound(game) {
  const f = game.flags;
  f.compass = true;
  f.tideRead = true;
  f.musicBox = true;
  f.codeRead = true;
  f.key = true;
  f.safeOpen = true;
  f.oil = true;
  f.logRead = true;
  f.gullsPlayed = true;
  game.inventory = ['compass', 'tide', 'key', 'musicbox', 'oil'];
  game.secrets = {
    compass: true, tide: true, musicbox: true, code: true, drawer: true,
    safe: true, oil: true, logbook: true, gulls: true,
  };
  game.secretsFound = 9;
}

export function stageShot(game, name, seed) {
  // seed is parsed so the URL contract is honoured; the scenes are
  // deterministic, so the value does not change the picture.
  const _seed = parseInt(seed, 10) || 1;
  void _seed;
  game.screen = 'play';
  game.t = 1.2;
  if (name === 'lamp-room') {
    // Shot 1: the mechanic, proved. Beam on the great lens; Mira
    // silhouetted at the left; lens, logbook, stair door glowing.
    game.room = 'lamp';
    game.flags.key = true;
    game.flags.musicBox = true;
    game.flags.logRead = true;
    game.inventory = ['key', 'musicbox'];
    game.secrets = { drawer: true, musicbox: true, logbook: true };
    game.secretsFound = 3;
    setOverride(game, LINES.gulls);
    game.player.x = 520;
    game.player.y = 450;
    game.player.tx = 520;
    game.player.ty = 450;
    game.player.walking = false;
    game.shotMiraAt = { x: 120, y: 430 };
    setBeam(game, 640, 260);
  } else if (name === 'cottage') {
    // Shot 2: beam on the portrait — the eyes turn, the code shows.
    // Mira by the fireplace; compass + tide chart in the inventory.
    game.room = 'cottage';
    game.flags.compass = true;
    game.flags.tideRead = true;
    game.flags.codeRead = true;
    game.inventory = ['compass', 'tide'];
    game.secrets = { compass: true, tide: true, code: true };
    game.secretsFound = 3;
    setOverride(game, LINES.compass);
    game.player.x = 700;
    game.player.y = 470;
    game.player.tx = 700;
    game.player.ty = 470;
    game.player.walking = false;
    setBeam(game, 485, 205);
  } else if (name === 'stairwell') {
    // Shot 3: mid-walk toward the lamp room, boot cursor + label,
    // beam on the tide chart, key + oil in the inventory.
    game.room = 'stairwell';
    game.flags.key = true;
    game.flags.oil = true;
    game.inventory = ['key', 'oil'];
    game.secrets = { drawer: true, oil: true, tide: true };
    game.secretsFound = 3;
    setOverride(game, LINES.key);
    game.player.x = 900;
    game.player.y = 400;
    game.player.tx = 1085;
    game.player.ty = 240;
    game.player.walking = true;
    setBeam(game, 335, 195);
    // The mouse sits on the lamp-room door, so the boot cursor + label show.
    game.mouse.x = 1085;
    game.mouse.y = 240;
  } else if (name === 'dawn') {
    // Shot 4: the ending. Lamp lit, dawn in the window, all five objects.
    allFound(game);
    game.flags.lampLit = true;
    game.screen = 'ending';
    game.endTime = 342;
    setOverride(game, LINES.lit);
    setBeam(game, 640, 260);
  }
}
