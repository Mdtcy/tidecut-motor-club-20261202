import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const source = fileURLToPath(new URL('.', import.meta.url));
const destination = process.env.MAKEFUN_OUTPUT_DIR || '/output';
mkdirSync(destination, { recursive: true });
for (const asset of ['game', 'screenshots']) {
  cpSync(join(source, asset), join(destination, asset), { recursive: true });
}
// Use the same limits as the sealed scorer, not just the library defaults.
const limits = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000
};
const dossier = buildDossier(destination, limits);
writeFileSync(join(destination, 'dossier.json'), dossier);
