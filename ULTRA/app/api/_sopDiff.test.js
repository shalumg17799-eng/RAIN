/**
 * The server's side of the live rev D comparison. It spends the Anthropic key,
 * and whatever it returns is shown to a room, so the request it sends and the
 * checks on what comes back are what is pinned here. The model itself is
 * stood in for by a fake client; nothing here calls the API.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import Anthropic from '@anthropic-ai/sdk';
import {
  SCHEMA,
  SYSTEM,
  buildRequest,
  compareRevisions,
  sopDiffStatus,
  validateResult,
  SopDiffError,
  runComparison,
  resetRuns,
  isSameOrigin,
  REUSE_MS,
  RETRY_AFTER_MS,
  CALL_BUDGET_MS,
} from './_sopDiff.js';
import input from '../src/data/corven/_shared/courses/pc9SopRevDInput.json';
import fallback from '../src/data/corven/_shared/courses/pc9SopRevDFallback.json';

const fake = (response) => {
  const sent = [];
  const options = [];
  return {
    sent,
    options,
    beta: {
      messages: {
        create: async (body, opts) => {
          sent.push(body);
          options.push(opts);
          if (response instanceof Error) throw response;
          return response;
        },
      },
    },
  };
};
const answer = (result, extra = {}) => ({
  model: 'claude-opus-5-5',
  stop_reason: 'end_turn',
  content: [{ type: 'text', text: JSON.stringify(result) }],
  ...extra,
});

describe('sop diff core', () => {
  beforeEach(() => delete process.env.ANTHROPIC_API_KEY);
  afterEach(() => delete process.env.ANTHROPIC_API_KEY);

  it('reports unconfigured and calls nothing without a key', async () => {
    expect(sopDiffStatus()).toEqual({ configured: false });
    expect(await compareRevisions('pc9-sop-114-rev-d')).toEqual({ configured: false });
  });

  it('refuses a change it does not know, so no caller can send a prompt of their own', async () => {
    await expect(compareRevisions('anything else', { anthropic: fake(answer(fallback.result)) })).rejects.toThrow(SopDiffError);
  });

  it('sends the committed input to Opus 5.5 with a strict schema and server-side fallback', () => {
    const req = buildRequest(input);
    expect(req.model).toBe('claude-opus-5-5');
    expect(JSON.parse(req.messages[0].content)).toEqual(input);
    expect(req.output_config.format).toEqual({ type: 'json_schema', schema: SCHEMA });
    expect(req.betas).toEqual(['server-side-fallback-2026-07-01']);
    expect(req.fallbacks).toBe('default');
    expect(req).not.toHaveProperty('temperature');
    expect(SYSTEM).not.toContain('—');
  });

  it('closes every object in the schema and requires every field, as structured outputs needs', () => {
    const walk = (node) => {
      if (node.type === 'object') {
        expect(node.additionalProperties).toBe(false);
        expect([...node.required].sort()).toEqual(Object.keys(node.properties).sort());
        Object.values(node.properties).forEach(walk);
      }
      if (node.type === 'array') walk(node.items);
    };
    walk(SCHEMA);
  });

  it('returns the checked answer, the model that served it and the time it took', async () => {
    const client = fake(answer(fallback.result));
    const run = await compareRevisions('pc9-sop-114-rev-d', { anthropic: client });
    expect(client.sent).toHaveLength(1);
    expect(run).toMatchObject({ configured: true, model: 'claude-opus-5-5', result: fallback.result });
    expect(run.ms).toBeGreaterThanOrEqual(0);
  });

  it('turns a refusal, a cut-off answer or non-JSON into an error, so the client falls back', async () => {
    for (const r of [
      answer(fallback.result, { stop_reason: 'refusal' }),
      answer(fallback.result, { stop_reason: 'max_tokens' }),
      { ...answer({}), content: [{ type: 'text', text: 'not json' }] },
    ])
      await expect(compareRevisions('pc9-sop-114-rev-d', { anthropic: fake(r) })).rejects.toThrow(SopDiffError);
  });

  it('turns an API error into a plain message, never the raw error', async () => {
    const err = new Anthropic.RateLimitError(429, { type: 'error' }, 'rate limited', new Headers());
    await expect(compareRevisions('pc9-sop-114-rev-d', { anthropic: fake(err) })).rejects.toMatchObject({
      status: 503,
      message: 'Claude is rate limited right now',
    });
  });
});

describe('checking an answer', () => {
  const base = fallback.result;

  it('drops slides, steps and questions that do not exist, and keeps the rest', () => {
    const raw = {
      ...base,
      changed_steps: [...base.changed_steps, { step: 42, before: 'x', after: 'y', what_changed: 'z' }],
      slides: [{ ...base.slides[0], slide_id: 'pc9-s99' }, ...base.slides, base.slides[0]],
      questions: [...base.questions, { ...base.questions[0], question: 9 }, { ...base.questions[0], options: ['a', 'b'] }],
    };
    expect(validateResult(raw, input)).toEqual(base);
  });

  it('keeps only hotspot points the slide has', () => {
    const s05 = base.slides.find((s) => s.slide_id === 'pc9-s05');
    const raw = { ...base, slides: [{ ...s05, points: [...s05.points, { n: 9, detail: 'no such point' }] }] };
    expect(validateResult(raw, input).slides[0].points).toEqual(s05.points);
  });

  it('puts slides back in course order and gives each its lesson', () => {
    const raw = { ...base, slides: [...base.slides].reverse().map(({ lesson: _, ...s }) => s) };
    expect(validateResult(raw, input).slides).toEqual(base.slides);
  });

  it('takes em dashes out of whatever comes back', () => {
    const raw = { ...base, summary: 'One step changed — step 4.' };
    expect(validateResult(raw, input).summary).toBe('One step changed, step 4.');
  });

  it('fails when no changed step survives, rather than showing an empty card', () => {
    expect(() => validateResult({ ...base, changed_steps: [] }, input)).toThrow(SopDiffError);
  });
});

describe('who may start a run, and how often', () => {
  const CHANGE = 'pc9-sop-114-rev-d';
  let t;
  const clock = () => t;
  beforeEach(() => {
    resetRuns();
    t = 1_000_000;
  });

  it('bounds the whole call, retries included, inside the function limit', async () => {
    const client = fake(answer(fallback.result));
    await compareRevisions(CHANGE, { anthropic: client });
    expect(client.options[0].signal).toBeInstanceOf(AbortSignal);
    expect(CALL_BUDGET_MS).toBeLessThan(60_000);
  });

  it('turns an abort at the budget into a 504 the client can explain', async () => {
    const err = new Anthropic.APIUserAbortError();
    await expect(compareRevisions(CHANGE, { anthropic: fake(err) })).rejects.toMatchObject({ status: 504 });
  });

  it('lets requests that arrive mid-run join it rather than start another', async () => {
    const client = fake(answer(fallback.result));
    const [a, b] = await Promise.all([
      runComparison(CHANGE, { anthropic: client, clock }),
      runComparison(CHANGE, { anthropic: client, clock }),
    ]);
    expect(client.sent).toHaveLength(1);
    expect(a.reusedAfterMs).toBeUndefined();
    expect(b.reusedAfterMs).toBeUndefined();
  });

  it('reuses a good answer for ten minutes and says how old it is, then runs again', async () => {
    const client = fake(answer(fallback.result));
    await runComparison(CHANGE, { anthropic: client, clock });
    t += 4 * 60_000;
    const reused = await runComparison(CHANGE, { anthropic: client, clock });
    expect(client.sent).toHaveLength(1);
    expect(reused.reusedAfterMs).toBe(4 * 60_000);
    t += REUSE_MS;
    const again = await runComparison(CHANGE, { anthropic: client, clock });
    expect(client.sent).toHaveLength(2);
    expect(again.reusedAfterMs).toBeUndefined();
  });

  it('replays a failure for a minute, then lets it try again', async () => {
    const failing = fake(answer(fallback.result, { stop_reason: 'refusal' }));
    await expect(runComparison(CHANGE, { anthropic: failing, clock })).rejects.toThrow(SopDiffError);
    t += RETRY_AFTER_MS - 1;
    await expect(runComparison(CHANGE, { anthropic: failing, clock })).rejects.toThrow(SopDiffError);
    expect(failing.sent).toHaveLength(1);
    t += 1;
    const ok = fake(answer(fallback.result));
    expect(await runComparison(CHANGE, { anthropic: ok, clock })).toMatchObject({ configured: true });
    expect(ok.sent).toHaveLength(1);
  });

  it('starts nothing for an unknown change or without a key', async () => {
    await expect(runComparison('anything else', { clock })).rejects.toMatchObject({ status: 400 });
    expect(await runComparison(CHANGE, { clock })).toEqual({ configured: false });
  });

  it('accepts only a POST from a page on the same host', () => {
    expect(isSameOrigin({ origin: 'https://ultra.example.app', host: 'ultra.example.app' })).toBe(true);
    expect(isSameOrigin({ origin: 'http://localhost:5173', host: 'localhost:5173' })).toBe(true);
    expect(isSameOrigin({ origin: 'https://ultra.example.app', 'x-forwarded-host': 'ultra.example.app', host: 'internal' })).toBe(true);
    expect(isSameOrigin({ origin: 'https://elsewhere.example', host: 'ultra.example.app' })).toBe(false);
    expect(isSameOrigin({ host: 'ultra.example.app' })).toBe(false);
    expect(isSameOrigin({ origin: 'null', host: 'ultra.example.app' })).toBe(false);
    expect(isSameOrigin()).toBe(false);
  });
});
