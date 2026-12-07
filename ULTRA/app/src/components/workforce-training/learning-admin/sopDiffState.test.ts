/**
 * The live comparison as the room sees it: it runs once, shows Claude's answer
 * when there is one, and otherwise shows the committed answer with the reason,
 * never a prepared answer passed off as live.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { getSopDiffFallback } from '@/data/corven/_shared/courses/sopRevD';
import { getSopDiffState, resetSopDiffState, startSopDiff, showFallback, SOP_DIFF_TIMEOUT_MS } from './sopDiffState';

const fallback = getSopDiffFallback();

/** A fetch response as the store reads it: status, and a body it parses. */
interface StubResponse {
  ok: boolean;
  status: number;
  text: () => Promise<string>;
}
type StubFetch = (url: string, init: RequestInit) => Promise<StubResponse>;

const json = (status: number, body: unknown): StubResponse => ({ ok: status < 400, status, text: async () => JSON.stringify(body) });

describe('the live rev D comparison', () => {
  let calls: number;
  beforeEach(() => {
    calls = 0;
    resetSopDiffState();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });
  const stub = (answer: StubFetch) =>
    vi.stubGlobal('fetch', (url: string, init: RequestInit) => {
      calls++;
      return answer(url, init);
    });

  it("shows Claude's answer, the model and the time when the run succeeds", async () => {
    const live = { ...fallback.result, summary: 'Live summary.' };
    stub(async (url, init) => {
      expect(url).toBe('/api/sop-diff');
      expect(JSON.parse(String(init.body))).toEqual({ change: 'pc9-sop-114-rev-d' });
      return json(200, { configured: true, model: 'claude-opus-5-5', ms: 18_400, result: live });
    });
    await startSopDiff();
    expect(getSopDiffState()).toMatchObject({ status: 'live', model: 'claude-opus-5-5', ms: 18_400, result: live });
  });

  it('runs once, however many times the turn is asked', async () => {
    stub(async () => json(200, { configured: false }));
    await Promise.all([startSopDiff(), startSopDiff()]);
    await startSopDiff();
    expect(calls).toBe(1);
  });

  it('falls back, labelled, when the deployment has no key', async () => {
    stub(async () => json(200, { configured: false }));
    await startSopDiff();
    expect(getSopDiffState()).toMatchObject({
      status: 'fallback',
      result: fallback.result,
      reason: 'Claude is not connected on this copy of the demo',
      provenance: { kind: fallback.provenance },
    });
  });

  it('falls back with the server\'s reason when the run fails', async () => {
    stub(async () => json(503, { error: 'Claude is rate limited right now' }));
    await startSopDiff();
    expect(getSopDiffState()).toMatchObject({ status: 'fallback', reason: 'Claude is rate limited right now' });
  });

  it('stops waiting at the timeout', async () => {
    vi.useFakeTimers();
    stub((_url, init) => new Promise((_resolve, reject) => init.signal?.addEventListener('abort', () => reject(new Error('aborted')))));
    const run = startSopDiff();
    await vi.advanceTimersByTimeAsync(SOP_DIFF_TIMEOUT_MS);
    await run;
    expect(getSopDiffState()).toMatchObject({ status: 'fallback', reason: `Claude did not answer within ${SOP_DIFF_TIMEOUT_MS / 1000} seconds` });
  });

  it('lets the presenter stop waiting, and ignores the answer if it arrives later', async () => {
    let finish: (res: StubResponse) => void = () => {};
    stub(() => new Promise<StubResponse>((resolve) => (finish = resolve)));
    const run = startSopDiff();
    expect(getSopDiffState().status).toBe('running');
    showFallback('The presenter chose not to wait');
    finish(json(200, { configured: true, model: 'claude-opus-5-5', ms: 1, result: { summary: 'late' } }));
    await run;
    expect(getSopDiffState()).toMatchObject({ status: 'fallback', reason: 'The presenter chose not to wait', result: fallback.result });
  });
});
