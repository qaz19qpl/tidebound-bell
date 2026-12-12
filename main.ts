// main.ts — hands Tidebound Bell in: copies game/ and screenshots/ from this
// repository to the output directory and writes dossier.json beside them with
// the kit's buildDossier. Deterministic: sorted walks, no timestamps, so two
// runs write byte-identical output. The game itself needs no build step:
// game/index.html plays as-is in a desktop browser, offline.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// This bounty's caps: 160 KiB of dossier text, at most 4 screenshots of at
// most 256 KiB each, a game tree of at most 993 entries and 48 MiB.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function copyTree(from: string, to: string): number {
  let files = 0;
  mkdirSync(to, { recursive: true });
  for (const name of readdirSync(from).sort()) {
    const src = join(from, name);
    const dst = join(to, name);
    if (statSync(src).isDirectory()) files += copyTree(src, dst);
    else {
      cpSync(src, dst);
      files += 1;
    }
  }
  return files;
}

function main(): void {
  for (const part of ['game', 'screenshots']) {
    if (!existsSync(join(repoRoot, part))) throw new Error(`missing ${part}/ in repository`);
  }
  mkdirSync(outputDir, { recursive: true });
  for (const part of ['game', 'screenshots']) {
    rmSync(join(outputDir, part), { recursive: true, force: true });
  }
  const gameFiles = copyTree(join(repoRoot, 'game'), join(outputDir, 'game'));
  const shots = copyTree(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'));
  const dossier = buildDossier(outputDir, CAPS);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`tidebound-bell: ${gameFiles} game files, ${shots} screenshots, dossier ${dossier.length} bytes -> ${outputDir}`);
}

main();
