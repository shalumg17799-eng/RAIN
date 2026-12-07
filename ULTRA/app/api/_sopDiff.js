// Shared core for the live procedure comparison: rev C against rev D of the
// PC-9 lockout procedure, and what that does to the technician course. Used by
// the Vercel serverless function (api/sop-diff.js) in production and by the
// Vite dev middleware locally, so the Anthropic key only ever lives server-side.
//
// This is the one beat in Priya's story where the insight is not scripted:
// Claude reads both revisions and the course and decides what changed, who it
// is for, which slides it makes wrong, and rewrites them. The client shows the
// answer as it comes back, or a prepared answer when no key is configured or
// the call fails, and says which one it is showing.
import { createRequire } from 'node:module';
import Anthropic from '@anthropic-ai/sdk';

const require = createRequire(import.meta.url);

// Inputs, keyed by change. Same rule as the narration banks in _tts.js: the
// client names a change and never sends text, so
// no caller can spend the key on a prompt of their own. Each input is written
// from the course data by src/.../courses/sopRevisions.ts and pinned to it by
// sopRevisions.test.ts.
const INPUTS = {
  'pc9-sop-114-rev-d': require('../src/data/corven/_shared/courses/pc9SopRevDInput.json'),
};

const MODEL = 'claude-opus-5-5';

// Low effort: the comparison is narrow and someone is watching it run live.
// The answer is checked below and then reviewed by a human before anything
// is published, so speed is worth more here than deliberation.
const EFFORT = 'low';

export class SopDiffError extends Error {
  constructor(message, status = 500) {
    super(message);
    this.status = status;
  }
}

/** Whether this deployment can run the comparison. Starts nothing. */
export function sopDiffStatus() {
  return { configured: Boolean(process.env.ANTHROPIC_API_KEY) };
}

export const SYSTEM = `You maintain the technician training at Corven Energy Services. A revision of a lockout/tagout procedure has just been issued. You are given both revisions of the procedure and the current course, which was built from the earlier revision. Compare the revisions, then decide what in the course has to change.

Rules:
- Report every procedure step whose text changed, with the before and after text word for word, and say in one plain sentence what the technician now has to do differently.
- applies_to: who or what equipment the revised step applies to, in the procedure's own terms. If it applies to every unit, say so.
- Return a slide only if the revision makes something on it wrong or incomplete. Leave every other slide out.
- Lines marked fromSop are the procedure's own step text. The course renders them from the procedure, so they update by themselves. When those are the only lines on a slide that the revision affects, return the slide with action "follows_sop" and leave heading, callout and narration empty and body and points as empty lists.
- When authored text on a slide must change, return action "rewrite" with the slide's complete new heading, body lines and callout (an empty string if the slide has none), any hotspot points whose detail must change (an empty list otherwise), and a narration script of 40 to 90 words that a voice reads over the slide. Change only what the revision requires and keep every unaffected line word for word. Do not improve style.
- If a knowledge-check question no longer tests the procedure correctly, or the revised step is not tested at all, return a replacement for the question that should carry it: three options, the 0-based index of the correct one, and a one-sentence explanation. Otherwise return no questions.
- reason: one sentence, naming the step the change answers to.
- summary: two sentences at most, for the learning administrator who has to approve the change.
- State only what the procedures say. Never invent a step, a pressure value, a recovery action or who to call.
- Plain words for a field technician. Never use em dashes.`;

const str = { type: 'string' };
export const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['summary', 'changed_steps', 'applies_to', 'slides', 'questions'],
  properties: {
    summary: str,
    changed_steps: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['step', 'before', 'after', 'what_changed'],
        properties: { step: { type: 'integer' }, before: str, after: str, what_changed: str },
      },
    },
    applies_to: str,
    slides: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['slide_id', 'action', 'reason', 'heading', 'body', 'callout', 'points', 'narration'],
        properties: {
          slide_id: str,
          action: { type: 'string', enum: ['rewrite', 'follows_sop'] },
          reason: str,
          heading: str,
          body: { type: 'array', items: str },
          callout: str,
          points: {
            type: 'array',
            items: {
              type: 'object',
              additionalProperties: false,
              required: ['n', 'detail'],
              properties: { n: { type: 'integer' }, detail: str },
            },
          },
          narration: str,
        },
      },
    },
    questions: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['question', 'reason', 'q', 'options', 'answer', 'why'],
        properties: {
          question: { type: 'integer' },
          reason: str,
          q: str,
          options: { type: 'array', items: str },
          answer: { type: 'integer' },
          why: str,
        },
      },
    },
  },
};

/** The request, apart from the client. Exported so the tests can pin it. */
export function buildRequest(input) {
  return {
    model: MODEL,
    max_tokens: 16000,
    system: SYSTEM,
    messages: [{ role: 'user', content: JSON.stringify(input) }],
    output_config: { effort: EFFORT, format: { type: 'json_schema', schema: SCHEMA } },
    // If a safety classifier declines, the API reruns the request on the
    // model it recommends for that category, inside the same call.
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
  };
}

const noDash = (s) => String(s).replace(/\s*—\s*/g, ', ');

/**
 * Checks the answer against the input it came from and keeps only what can be
 * rendered: steps that exist, slides that exist, questions that exist with
 * three options and an answer among them. Throws when nothing usable is left,
 * so the client falls back rather than showing an empty card.
 */
export function validateResult(raw, input) {
  const slideIds = new Set(input.course.slides.map((s) => s.id));
  const stepCount = input.procedure.revC.length;
  const questionCount = input.course.knowledgeCheck.length;
  const seen = new Set();

  const changed_steps = (raw?.changed_steps ?? [])
    .filter((c) => Number.isInteger(c.step) && c.step >= 1 && c.step <= stepCount)
    .map((c) => ({ step: c.step, before: noDash(c.before), after: noDash(c.after), what_changed: noDash(c.what_changed) }));
  if (!changed_steps.length) throw new SopDiffError('The comparison found no changed step', 502);

  const slides = (raw.slides ?? [])
    .filter((s) => slideIds.has(s.slide_id) && !seen.has(s.slide_id) && seen.add(s.slide_id))
    .map((s) => {
      const original = input.course.slides.find((x) => x.id === s.slide_id);
      const lesson = original.lesson;
      return s.action === 'rewrite'
        ? {
            slide_id: s.slide_id,
            lesson,
            action: 'rewrite',
            reason: noDash(s.reason),
            heading: noDash(s.heading),
            body: (s.body ?? []).map(noDash),
            callout: noDash(s.callout ?? ''),
            points: (s.points ?? [])
              .filter((p) => original.hotspots?.some((h) => h.n === p.n))
              .map((p) => ({ n: p.n, detail: noDash(p.detail) })),
            narration: noDash(s.narration ?? ''),
          }
        : { slide_id: s.slide_id, lesson, action: 'follows_sop', reason: noDash(s.reason) };
    })
    .sort((a, b) => input.course.slides.findIndex((x) => x.id === a.slide_id) - input.course.slides.findIndex((x) => x.id === b.slide_id));

  const questions = (raw.questions ?? [])
    .filter(
      (q) =>
        Number.isInteger(q.question) &&
        q.question >= 1 &&
        q.question <= questionCount &&
        Array.isArray(q.options) &&
        q.options.length === 3 &&
        Number.isInteger(q.answer) &&
        q.answer >= 0 &&
        q.answer < 3,
    )
    .map((q) => ({ question: q.question, reason: noDash(q.reason), q: noDash(q.q), options: q.options.map(noDash), answer: q.answer, why: noDash(q.why) }));

  return { summary: noDash(raw.summary ?? ''), changed_steps, applies_to: noDash(raw.applies_to ?? ''), slides, questions };
}

/**
 * Everything the call may take, retries included. Under the function's
 * `maxDuration` (60 s in api/sop-diff.js) with room to answer, so the client
 * gets a 504 it can explain rather than a platform kill, and under the
 * browser's own 60-second wait (SOP_DIFF_TIMEOUT_MS in sopDiffState.ts).
 */
export const CALL_BUDGET_MS = 50_000;

let client;
const defaultClient = () =>
  // One retry for an overloaded or dropped connection, inside CALL_BUDGET_MS.
  (client ??= new Anthropic({ timeout: CALL_BUDGET_MS, maxRetries: 1 }));

/**
 * Runs the comparison for a known change.
 *
 * @returns {Promise<{ configured: false } | { configured: true, model: string, ms: number, result: object }>}
 */
export async function compareRevisions(change, { anthropic } = {}) {
  const input = INPUTS[change];
  if (!input) throw new SopDiffError('Unknown change', 400);
  if (!anthropic && !sopDiffStatus().configured) return { configured: false };

  const started = Date.now();
  let response;
  try {
    response = await (anthropic ?? defaultClient()).beta.messages.create(buildRequest(input), {
      signal: AbortSignal.timeout(CALL_BUDGET_MS),
    });
  } catch (err) {
    if (err instanceof Anthropic.AuthenticationError) throw new SopDiffError('The Anthropic key was rejected', 502);
    if (err instanceof Anthropic.RateLimitError) throw new SopDiffError('Claude is rate limited right now', 503);
    if (err instanceof Anthropic.APIConnectionTimeoutError || err instanceof Anthropic.APIUserAbortError)
      throw new SopDiffError('Claude did not answer in time', 504);
    if (err instanceof Anthropic.APIError) throw new SopDiffError(`Claude answered ${err.status ?? 'with an error'}`, 502);
    throw err;
  }

  if (response.stop_reason === 'refusal') throw new SopDiffError('Claude declined the comparison', 502);
  if (response.stop_reason === 'max_tokens') throw new SopDiffError('The comparison was cut off', 502);
  const text = response.content.find((b) => b.type === 'text')?.text;
  let raw;
  try {
    raw = JSON.parse(text ?? '');
  } catch {
    throw new SopDiffError('The comparison did not come back as JSON', 502);
  }
  return { configured: true, model: response.model, ms: Date.now() - started, result: validateResult(raw, input) };
}

// ── Who may start a run, and how often ─────────────────────────────────────
//
// The input is fixed, so a second run says nothing the first did not. Each
// instance therefore holds one run per change: requests that arrive while it
// is in flight join it, a good answer is reused for REUSE_MS, and a failure is
// replayed for RETRY_AFTER_MS. At most one Opus call per change per instance
// every ten minutes, whoever is calling. A reused answer says so (`reusedAfterMs`)
// and the card labels it, so it is never shown as if it had just run.

export const REUSE_MS = 10 * 60_000;
export const RETRY_AFTER_MS = 60_000;

const runs = new Map();

/** Forget every held run. For tests. */
export function resetRuns() {
  runs.clear();
}

/**
 * The comparison for a known change, at most once per window (see above).
 * `clock` is injectable for tests; the server uses Date.now.
 */
export async function runComparison(change, { anthropic, clock = Date.now } = {}) {
  if (!INPUTS[change]) throw new SopDiffError('Unknown change', 400);
  if (!anthropic && !sopDiffStatus().configured) return { configured: false };

  const t = clock();
  const held = runs.get(change);
  const fresh =
    held && (held.settled === undefined || t - held.settled < (held.ok ? REUSE_MS : RETRY_AFTER_MS));
  if (fresh) {
    // Joining a run in flight is the live run; a settled one is a reuse.
    const inFlight = held.settled === undefined;
    const answer = await held.promise;
    return inFlight ? answer : { ...answer, reusedAfterMs: t - held.settled };
  }

  const entry = { settled: undefined, ok: false };
  entry.promise = compareRevisions(change, { anthropic }).then(
    (answer) => {
      Object.assign(entry, { settled: clock(), ok: true });
      return answer;
    },
    (err) => {
      Object.assign(entry, { settled: clock(), ok: false });
      throw err;
    },
  );
  runs.set(change, entry);
  return entry.promise;
}

/**
 * True when the request comes from a page served by this same host. Browsers
 * send Origin on every POST; a request from another site, or a script that
 * sends none, is refused before it can start a run.
 */
export function isSameOrigin(headers = {}) {
  const origin = headers.origin;
  const host = headers['x-forwarded-host'] || headers.host;
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === String(host).split(',')[0].trim();
  } catch {
    return false;
  }
}
