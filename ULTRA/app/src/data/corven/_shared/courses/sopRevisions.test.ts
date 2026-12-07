/**
 * The comparison's input is a committed JSON file, because the server cannot
 * import the course's TypeScript. This test keeps that file honest, and keeps
 * the prepared answer (shown when Claude is not connected) inside what the
 * input could produce.
 *
 * After changing the course, rewrite the input with:
 *   UPDATE_SOP_DIFF_INPUT=1 npx vitest run src/data/corven/_shared/courses/sopRevisions.test.ts
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { SOP, SOP_CHANGE } from '../constants';
import { PC9_LOCKOUT_TECH } from './pc9LockoutTech';
import { SOP_REV_C_STEPS, SOP_REV_D_STEPS, sopDiffInput } from './sopRevisions';
import fallback from './pc9SopRevDFallback.json';
import { validateResult } from '@/../api/_sopDiff.js';

const FILE = 'src/data/corven/_shared/courses/pc9SopRevDInput.json';
const built = sopDiffInput(PC9_LOCKOUT_TECH);

describe('the rev D comparison input', () => {
  it('matches the committed file the server sends', () => {
    if (process.env.UPDATE_SOP_DIFF_INPUT) writeFileSync(FILE, `${JSON.stringify(built, null, 2)}\n`);
    const committed = JSON.parse(readFileSync(FILE, 'utf8'));
    expect(committed, 'pc9SopRevDInput.json is stale: rerun with UPDATE_SOP_DIFF_INPUT=1').toEqual(built);
  });

  it('differs between revisions at the one step rev D changed', () => {
    const differ = SOP_REV_C_STEPS.map((t, i) => (t === SOP_REV_D_STEPS[i] ? null : i + 1)).filter(Boolean);
    expect(differ).toEqual([SOP_CHANGE.step]);
  });

  it('shows the course from before rev D, with no trace of it', () => {
    const course = JSON.stringify(built.course);
    expect(course).not.toContain('PG-3');
    expect(course).not.toContain(`rev ${SOP.nextRev}`);
    expect(built.course.slides.map((s) => s.id)).toEqual(PC9_LOCKOUT_TECH.slides.map((s) => s.id));
  });

  it('marks the lines that are the procedure\'s own text', () => {
    const s08 = built.course.slides.find((s) => s.id === 'pc9-s08')!;
    expect(s08.steps!.every((l) => 'fromSop' in l)).toBe(true);
    expect(s08.steps![SOP_CHANGE.step - 1].text).toBe(SOP_CHANGE.before);
  });

  it('uses no em dashes', () => {
    expect(JSON.stringify(built)).not.toContain('—');
  });
});

describe('the prepared answer', () => {
  it('says it is prepared, or names the model and time of a recorded run', () => {
    if (fallback.provenance === 'recorded') {
      expect(fallback).toHaveProperty('model');
      expect(fallback).toHaveProperty('recordedAt');
    } else expect(fallback.provenance).toBe('prepared');
  });

  it('survives the same checks as a live answer, unchanged', () => {
    expect(validateResult(fallback.result, built)).toEqual(fallback.result);
  });

  it('reports the step rev D changed, word for word', () => {
    expect(fallback.result.changed_steps).toEqual([
      expect.objectContaining({ step: SOP_CHANGE.step, before: SOP_CHANGE.before, after: SOP_CHANGE.after }),
    ]);
  });

  it('uses no em dashes', () => {
    expect(JSON.stringify(fallback)).not.toContain('—');
  });
});
