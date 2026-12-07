#!/usr/bin/env node
/**
 * Runs the live rev D comparison once and keeps the answer as the fallback
 * Priya's turn shows when Claude is not connected, labelled as a recorded run
 * with its model and time instead of as a prepared one.
 *
 *   node --env-file=.env.local scripts/record-sop-diff.mjs
 *
 * Read the result before committing it: whatever it says is what the demo will
 * show whenever the live call is unavailable.
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { compareRevisions } from '../api/_sopDiff.js';

const FILE = fileURLToPath(new URL('../src/data/corven/_shared/courses/pc9SopRevDFallback.json', import.meta.url));

if (!process.env.ANTHROPIC_API_KEY) {
  console.error('ANTHROPIC_API_KEY is not set. Run: node --env-file=.env.local scripts/record-sop-diff.mjs');
  process.exit(1);
}

const run = await compareRevisions('pc9-sop-114-rev-d');
const out = {
  provenance: 'recorded',
  model: run.model,
  recordedAt: new Date().toISOString(),
  ms: run.ms,
  result: run.result,
};
writeFileSync(FILE, `${JSON.stringify(out, null, 2)}\n`);
console.log(`Recorded a ${Math.round(run.ms / 1000)} s run on ${run.model}:`);
console.log(`  ${run.result.changed_steps.length} changed step(s), ${run.result.slides.length} slide(s), ${run.result.questions.length} question(s)`);
console.log(`  ${FILE}`);
