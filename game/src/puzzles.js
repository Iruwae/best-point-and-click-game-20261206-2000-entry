// puzzles.js — the 6 story puzzles and the 9 hidden secrets.
// Puzzles are solved from the story, never by combining everything:
// the logbook names the song, the tide chart names the drawer, the portrait
// names the code, the safe holds the oil, the oil fills the lamp, the song
// at the lens lights it.

import { LINES, setOverride, hintFor } from './dialogue.js';

// The 9 hidden secrets, in the order a player usually finds them.
export const SECRETS = [
  'compass', // the compass on the mantel
  'tide', // the tide chart clue
  'musicbox', // the music box on the steps
  'code', // the portrait's safe code
  'drawer', // the brass key in the third drawer
  'safe', // the safe, opened
  'oil', // the oil flask
  'logbook', // the logbook page
  'gulls', // the gull song, played at the lens
];

export function createFlags() {
  return {
    compass: false,
    tideRead: false,
    musicBox: false,
    codeRead: false,
    key: false,
    safeOpen: false,
    oil: false,
    logRead: false,
    gullsPlayed: false,
    lampLit: false,
  };
}

export function foundSecrets(game) {
  return SECRETS.filter((s) => game.secrets[s]).length;
}

function markSecret(game, id) {
  if (!game.secrets[id]) {
    game.secrets[id] = true;
    game.secretsFound = foundSecrets(game);
  }
}

function takeItem(game, id) {
  if (!game.inventory.includes(id)) game.inventory.push(id);
}

// What happens when the player clicks a hotspot (after walking to it).
export function handleHotspot(game, hs) {
  const f = game.flags;
  switch (hs.id) {
    case 'portrait': {
      // The eyes follow the beam: read the code from where they turn.
      if (!f.codeRead) {
        f.codeRead = true;
        markSecret(game, 'code');
        game.codeVisible = true;
        setOverride(game, 'His eyes turn — 3, 1, 4. The safe code.');
      } else {
        setOverride(game, 'The code is 3, 1, 4. The safe waits.');
      }
      break;
    }
    case 'compass': {
      if (!f.compass) {
        f.compass = true;
        markSecret(game, 'compass');
        takeItem(game, 'compass');
      }
      break;
    }
    case 'safe': {
      if (f.safeOpen) {
        setOverride(game, 'The safe stands open. The oil flask is gone.');
      } else if (!f.key) {
        setOverride(game, LINES.safeLocked);
        game.stuckCount = (game.stuckCount || 0) + 1;
      } else if (!f.codeRead) {
        setOverride(game, 'The key turns, but the dial needs the code. The portrait knows it.');
        game.stuckCount = (game.stuckCount || 0) + 1;
      } else {
        f.safeOpen = true;
        f.oil = true;
        markSecret(game, 'safe');
        markSecret(game, 'oil');
        takeItem(game, 'oil');
        setOverride(game, 'The safe opens — the oil flask, full. The lamp can drink now.');
      }
      break;
    }
    case 'drawers': {
      if (f.key) {
        setOverride(game, 'The third drawer stands empty. You have the key.');
      } else if (!f.tideRead) {
        setOverride(game, LINES.drawerLocked);
        game.stuckCount = (game.stuckCount || 0) + 1;
      } else {
        f.key = true;
        markSecret(game, 'drawer');
        takeItem(game, 'key');
        setOverride(game, 'Third drawer — the brass key. The tide chart never lies.');
      }
      break;
    }
    case 'fireplace': {
      setOverride(game, LINES.fire);
      break;
    }
    case 'tide': {
      if (!f.tideRead) {
        f.tideRead = true;
        markSecret(game, 'tide');
        takeItem(game, 'tide');
        setOverride(game, 'High tide at 3. The third drawer holds the brass key.');
      } else {
        setOverride(game, 'High tide at 3. Third drawer. You know it by heart now.');
      }
      break;
    }
    case 'musicbox': {
      if (!f.musicBox) {
        f.musicBox = true;
        markSecret(game, 'musicbox');
        takeItem(game, 'musicbox');
      }
      break;
    }
    case 'stormWindow': {
      setOverride(game, LINES.storm);
      break;
    }
    case 'logbook': {
      if (!f.logRead) {
        f.logRead = true;
        markSecret(game, 'logbook');
        setOverride(game, LINES.gulls);
      } else {
        setOverride(game, LINES.gulls);
      }
      break;
    }
    case 'lens': {
      if (f.lampLit) {
        setOverride(game, LINES.lit);
      } else if (!f.musicBox) {
        setOverride(game, LINES.lensDark);
        game.stuckCount = (game.stuckCount || 0) + 1;
      } else if (!f.oil) {
        setOverride(game, LINES.lensNoOil);
        game.stuckCount = (game.stuckCount || 0) + 1;
      } else {
        // The song at the lens, the lamp filled with oil: the lamp lights.
        f.gullsPlayed = true;
        markSecret(game, 'gulls');
        lightLamp(game);
      }
      break;
    }
    default:
      break;
  }
  // If the player keeps hitting dead ends, Mira offers a hint.
  if ((game.stuckCount || 0) >= 2) {
    game.stuckCount = 0;
    setOverride(game, hintFor(game));
  }
}

// Lighting the lamp: the win. The game moves to the dawn ending.
export function lightLamp(game) {
  game.flags.lampLit = true;
  setOverride(game, LINES.lit);
  game.screen = 'ending';
  game.endTime = game.elapsed || 0;
  if (game.audio && game.audio.musicBox) game.audio.musicBox();
}

// Using an inventory object on a hotspot: only the story's pairings work.
// Clicking an object, then a hotspot, tries the pairing; anything else gets
// a plain line instead of a combine-everything puzzle.
export function useItemOn(game, itemId, hs) {
  if (itemId === 'key' && hs.id === 'safe') {
    handleHotspot(game, hs);
    return;
  }
  if (itemId === 'musicbox' && hs.id === 'lens') {
    handleHotspot(game, hs);
    return;
  }
  if (itemId === 'oil' && hs.id === 'lens') {
    if (game.flags.musicBox) {
      handleHotspot(game, hs);
    } else {
      setOverride(game, 'The lamp is filled — but it only wakes for the song.');
    }
    return;
  }
  if (itemId === 'tide' && hs.id === 'drawers') {
    handleHotspot(game, hs);
    return;
  }
  setOverride(game, 'That does not belong there. The story will tell you where it goes.');
  game.selected = null;
}
