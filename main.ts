import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './lib/cube.mjs';
import { initTables, solve } from './lib/twophase.mjs';

const inputDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const entries = readdirSync(inputDir).sort();

// Build pruning and move tables once. Searching is capped by a fixed node count,
// rather than elapsed time, so repeated executions are deterministic.
initTables();
for (const id of entries) {
  const facelets = readFileSync(join(inputDir, id, 'cube.txt'), 'utf8').trim();
  const cube = Cube.fromFacelets(facelets);
  if (cube === null) throw new Error(`${id}/cube.txt is not a valid cube`);

  // Continue beyond the baseline's first solution, retaining the shortest one
  // found within this deterministic per-instance search budget.
  const result = solve(cube, { maxLength: 22, nodes: 10_000_000, first: false });
  if (result.moves === null) throw new Error(`${id}: no solution found within the search limit`);
  mkdirSync(join(outputDir, id), { recursive: true });
  writeFileSync(join(outputDir, id, 'solution.txt'), result.moves.map(moveName).join(' ') + '\n');
}
