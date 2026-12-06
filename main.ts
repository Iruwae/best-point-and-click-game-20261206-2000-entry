// main.ts — the hand-in program for THE LANTERN KEEPER.
// Copies game/ and screenshots/ beside this file into the output dir and
// writes /output/dossier.json with the kit's buildDossier, byte for byte.
// Node 22, standard library only. Deterministic: two runs write identical
// bytes. The output dir itself is never deleted, renamed, recreated or
// chmodded — only the entries inside it are cleared.

import {
  chmodSync,
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
} from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');

const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function clearInside(dir: string): void {
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
    return;
  }
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

function copyTree(src: string, dest: string): void {
  cpSync(src, dest, { recursive: true, dereference: false });
}

// Make the copies ordinary and re-runnable: files 0644, dirs 0755.
function normaliseModes(dir: string): void {
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    const st = lstatSync(p);
    if (st.isSymbolicLink()) continue;
    if (st.isDirectory()) {
      chmodSync(p, 0o755);
      normaliseModes(p);
    } else if (st.isFile()) {
      chmodSync(p, 0o644);
    }
  }
}

// Walk game/ and screenshots/ and print every refusal the caps imply,
// so a failed hand-in says exactly what is wrong instead of one bare error.
function diagnose(): string[] {
  const problems: string[] = [];
  const gameDir = join(OUT, 'game');
  const shotsDir = join(OUT, 'screenshots');
  if (!existsSync(gameDir) || !statSync(gameDir).isDirectory()) {
    problems.push('missing game/ directory');
  } else {
    let files = 0;
    let bytes = 0;
    const walk = (dir: string, rel: string): void => {
      for (const entry of readdirSync(dir)) {
        const p = join(dir, entry);
        const r = rel ? rel + '/' + entry : entry;
        const st = lstatSync(p);
        if (st.isSymbolicLink()) {
          problems.push(`symlink in game/: ${r}`);
          continue;
        }
        if (Buffer.byteLength(r, 'utf8') > GAME_PATH_MAX_BYTES) {
          problems.push(`path over ${GAME_PATH_MAX_BYTES} bytes: ${r}`);
        }
        if (st.isDirectory()) {
          files += 1;
          walk(p, r);
        } else if (st.isFile()) {
          files += 1;
          bytes += st.size;
        }
      }
    };
    walk(gameDir, '');
    if (files > 993) problems.push(`game/ holds ${files} entries, cap 993`);
    if (bytes > 50331648) problems.push(`game/ holds ${bytes} bytes, cap 50331648`);
    const index = join(gameDir, 'index.html');
    if (!existsSync(index)) {
      problems.push('missing game/index.html');
    } else if (statSync(index).size > INDEX_HTML_MAX_BYTES) {
      problems.push(`game/index.html over ${INDEX_HTML_MAX_BYTES} bytes`);
    }
  }
  if (!existsSync(shotsDir) || !statSync(shotsDir).isDirectory()) {
    problems.push('missing screenshots/ directory');
  } else {
    const shots = readdirSync(shotsDir).filter((f) => {
      const st = lstatSync(join(shotsDir, f));
      return st.isFile();
    });
    if (shots.length === 0) problems.push('screenshots/ holds no image');
    if (shots.length > DOSSIER_MAX_IMAGES) {
      problems.push(`screenshots/ holds ${shots.length} images, cap ${DOSSIER_MAX_IMAGES}`);
    }
    if (shots.length > 4) problems.push(`screenshots/ holds ${shots.length} images, cap 4`);
    for (const f of shots) {
      const p = join(shotsDir, f);
      const st = statSync(p);
      if (!/\.(png|jpe?g)$/i.test(f)) problems.push(`screenshot is neither PNG nor JPEG: ${f}`);
      if (st.size > 262144) problems.push(`screenshot over 262144 bytes: ${f} (${st.size})`);
    }
    const names = [...shots].sort();
    const expected = ['1-lamp-room.png', '2-cottage.png', '3-stairwell.png', '4-dawn.png'];
    if (JSON.stringify(names) !== JSON.stringify(expected)) {
      problems.push(`screenshot names are ${names.join(', ')}, expected ${expected.join(', ')}`);
    }
  }
  void DOSSIER_MAX_BYTES;
  return problems;
}

function main(): void {
  const gameSrc = join(ROOT, 'game');
  const shotsSrc = join(ROOT, 'screenshots');
  if (!existsSync(gameSrc)) {
    console.error('refusal: no game/ beside main.ts');
    process.exit(1);
  }
  if (!existsSync(shotsSrc)) {
    console.error('refusal: no screenshots/ beside main.ts');
    process.exit(1);
  }
  clearInside(OUT);
  copyTree(gameSrc, join(OUT, 'game'));
  copyTree(shotsSrc, join(OUT, 'screenshots'));
  normaliseModes(join(OUT, 'game'));
  normaliseModes(join(OUT, 'screenshots'));
  let dossier: Uint8Array;
  try {
    dossier = buildDossier(OUT, CAPS);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`dossier refused (${err.limit ?? 'no limit named'}): ${err.message}`);
    } else {
      console.error(`dossier failed: ${err instanceof Error ? err.message : String(err)}`);
    }
    for (const p of diagnose()) console.error(`refusal: ${p}`);
    process.exit(1);
  }
  writeFileSync(join(OUT, 'dossier.json'), dossier);
  chmodSync(join(OUT, 'dossier.json'), 0o644);
  // Self-check: the dossier must be byte-for-byte what buildDossier writes
  // from the output just produced. A custom dossier is an invalid entry.
  const again = buildDossier(OUT, CAPS);
  if (Buffer.compare(Buffer.from(dossier), Buffer.from(again)) !== 0) {
    console.error('refusal: dossier.json is not byte-identical to a fresh buildDossier run');
    process.exit(1);
  }
  console.log(`wrote dossier.json (${dossier.length} bytes)`);
}

main();
