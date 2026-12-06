import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './lib/cube.mjs';
import { initTables, solve } from './lib/twophase.mjs';

const inputDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const entries = readdirSync(inputDir).sort();
initTables();
for (const id of entries) {
  const cube = Cube.fromFacelets(readFileSync(join(inputDir, id, 'cube.txt'), 'utf8').trim());
  if (!cube) throw new Error(`${id}/cube.txt is not a valid cube`);
  const result = solve(cube, { maxLength: 22, nodes: 10_000_000, first: false });
  if (!result.moves) throw new Error(`${id}: no solution found within search limit`);
  mkdirSync(join(outputDir, id), { recursive: true });
  writeFileSync(join(outputDir, id, 'solution.txt'), result.moves.map(moveName).join(' ') + '\n');
}
