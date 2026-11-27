// Gobble Dash — hand-in program for make.fun (turkey-run-game-01).
//
// Running `node main.ts` copies the static game in game/ and the maker's
// screenshots in screenshots/ into the output directory (MAKEFUN_OUTPUT_DIR
// locally, /output inside the grader) and writes dossier.json there using
// buildDossier from the vendored make.fun library, byte for byte the way
// the gate expects. Before writing anything it runs a small self-check of
// the deliverable's shape (an index.html, at least three screenshots, no
// screenshot over the gate's byte cap) so a broken tree fails loudly here
// instead of quietly at the gate.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const SCREENSHOT_BYTE_CAP = 262144;

function selfCheck() {
  const problems = [];
  if (!existsSync(join(repoRoot, 'game', 'index.html'))) {
    problems.push('game/index.html is missing');
  }
  const shotsDir = join(repoRoot, 'screenshots');
  const shots = existsSync(shotsDir)
    ? readdirSync(shotsDir).filter((name) => !name.startsWith('.'))
    : [];
  if (shots.length < 3 || shots.length > 4) {
    problems.push(`screenshots/ must hold 3 or 4 images, found ${shots.length}`);
  }
  for (const name of shots) {
    const size = statSync(join(shotsDir, name)).size;
    if (size > SCREENSHOT_BYTE_CAP) problems.push(`screenshots/${name} is ${size} bytes, over the cap`);
  }
  if (problems.length > 0) {
    throw new Error(`Gobble Dash self-check failed: ${problems.join('; ')}`);
  }
  return shots.length;
}

const shotCount = selfCheck();

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });

const dossierText = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: SCREENSHOT_BYTE_CAP },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossierText);

console.log(`Gobble Dash handed in: ${shotCount} screenshots, dossier ${dossierText.length} bytes -> ${outputDir}`);
