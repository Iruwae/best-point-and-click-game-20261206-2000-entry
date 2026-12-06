// dialogue.js — Mira Solen remembers what the player already did.
// Her line changes with progress. An override line (set by a story event)
// wins until it is cleared by the next event.

export const LINES = {
  start: 'The sea took my father. The lamp is all I have left.',
  compass: 'You took his compass — then you know why I never leave.',
  key: 'Third drawer, you said? The tide chart never lies.',
  lit: 'Dawn. You did what I could not.',
  gulls: 'The lamp only wakes for the song of the gulls.',
  fire: 'Sixty years that fire has burned. It never once went out.',
  storm: 'The storm will take the ship if the lamp stays dark.',
  oil: 'Oil in the lamp, song at the lens — that is the whole of it.',
  safeLocked: 'The safe wants the key and the code. My father hid both in this room.',
  drawerLocked: 'Three drawers. The tide chart knows which one holds the key.',
  lensDark: 'The lens is cold. It needs oil — and the gulls’ song.',
  lensNoOil: 'The song alone will not light it. The lamp is dry.',
  hint: 'If you are stuck, look where the light falls. The dark hides nothing from the lamp.',
};

export function baseLine(game) {
  const f = game.flags;
  if (f.lampLit) return LINES.lit;
  if (f.key) return LINES.key;
  if (f.compass) return LINES.compass;
  return LINES.start;
}

// The line the dialogue bar shows right now.
export function currentLine(game) {
  if (game.dialogueOverride) return game.dialogueOverride;
  return baseLine(game);
}

export function setOverride(game, text) {
  game.dialogueOverride = text;
}

export function clearOverride(game) {
  game.dialogueOverride = null;
}

// A hint for a stuck player: Mira offers it through her dialogue when the
// player clicks the same dead end twice, or after a long idle stretch.
export function hintFor(game) {
  const f = game.flags;
  if (!f.tideRead) return 'The tide chart on the stairwell wall knows the drawer.';
  if (!f.key) return 'High tide at three — the third drawer holds the brass key.';
  if (!f.codeRead) return 'The portrait’s eyes follow the light. Watch where they turn.';
  if (!f.oil) return 'The safe wants the key and the code — 3, 1, 4.';
  if (!f.musicBox) return 'The music box waits on the stairwell steps.';
  if (!f.logRead) return 'The keeper’s logbook in the lamp room tells you the song.';
  if (!f.lampLit) return 'Oil in the lamp, then play the music box at the lens.';
  return LINES.lit;
}
