import { describe, it, expect } from 'vitest';
import { resolveFlowKey, resolveNextSignal, NEXT_SIGNAL_TOKEN } from './chatFlowEngine';
import type { ChatFlowConfig } from '../types';

const config: ChatFlowConfig = {
  chatFlows: {
    turn_1: { user_query: "What's driving the mortgage drop-off?", ai_message: 'Mortgage funnel analysis…' },
    turn_2: { user_query: 'Who are these members?', ai_message: 'Segment breakdown…' },
    sig_1: { ai_message: 'Signal one' },
    sig_2: { ai_message: 'Signal two' },
    __default__: { ai_message: 'Here is what I can help with' },
  },
  chipToFlowKey: {
    'Who are these members?': 'turn_2',
    'Next signal': NEXT_SIGNAL_TOKEN,
  },
  askTurnSequence: ['turn_1', 'turn_2'],
  signalSequence: ['sig_1', 'sig_2'],
};

describe('resolveFlowKey', () => {
  it('resolves an explicit chip map', () => {
    expect(resolveFlowKey(config, 'Who are these members?')).toEqual({ flowKey: 'turn_2', isSignal: false });
  });

  it('passes through the next-signal token', () => {
    expect(resolveFlowKey(config, 'Next signal')).toEqual({ flowKey: NEXT_SIGNAL_TOKEN, isSignal: true });
  });

  it('matches an exact user_query not in the chip map', () => {
    expect(resolveFlowKey(config, "What's driving the mortgage drop-off?").flowKey).toBe('turn_1');
  });

  it('substring-matches a partial query', () => {
    expect(resolveFlowKey(config, 'mortgage drop-off').flowKey).toBe('turn_1');
  });

  it('keyword-scores free-form text', () => {
    expect(resolveFlowKey(config, 'tell me about member segments').flowKey).toBe('turn_2');
  });

  it('flags a signal-sequence match', () => {
    expect(resolveFlowKey(config, 'Signal one')).toEqual({ flowKey: 'sig_1', isSignal: true });
  });

  it('falls back to __default__ for unmatched input', () => {
    expect(resolveFlowKey(config, 'zxcvbnm qwerty').flowKey).toBe('__default__');
  });

  it('returns null when nothing matches and no default exists', () => {
    const noDefault: ChatFlowConfig = { ...config, chatFlows: { turn_1: config.chatFlows.turn_1 } };
    expect(resolveFlowKey(noDefault, 'zxcvbnm qwerty').flowKey).toBeNull();
  });
});

describe('resolveNextSignal', () => {
  it('returns the signal at the index, then null past the end', () => {
    expect(resolveNextSignal(config, 0)).toBe('sig_1');
    expect(resolveNextSignal(config, 1)).toBe('sig_2');
    expect(resolveNextSignal(config, 2)).toBeNull();
  });
});

/**
 * `strictMatch` — opt-in, and OFF everywhere it is not declared.
 *
 * The default ladder deliberately fails open, which is right for a scripted demo
 * whose chips are the intended path. It is wrong for a persona that would rather
 * say it did not understand: rung 3 matches a stored user_query that merely
 * CONTAINS the input, and rung 4 accepts a single shared word, so three
 * characters of noise land on a real answer. These tests pin both behaviours so
 * the tenants relying on the loose one cannot be changed by accident.
 */
describe('strictMatch', () => {
  const strict: ChatFlowConfig = { ...config, strictMatch: true };

  it('falls through to __default__ on input the loose ladder would place', () => {
    // "members" is contained by turn_2's user_query, so rung 3 claims it.
    expect(resolveFlowKey(config, 'members').flowKey).toBe('turn_2');
    expect(resolveFlowKey(strict, 'members').flowKey).toBe('__default__');
  });

  it('still resolves a full question the user typed out', () => {
    expect(resolveFlowKey(strict, 'Who are these members?').flowKey).toBe('turn_2');
    expect(resolveFlowKey(strict, 'so who are these members?').flowKey).toBe('turn_2');
  });

  it('sends gibberish to __default__ rather than the nearest keyword', () => {
    expect(resolveFlowKey(strict, 'zxqw plork frobnitz').flowKey).toBe('__default__');
  });

  it('needs two matching keywords, not one', () => {
    // One shared word ("mortgage") is enough for the loose ladder, not the strict one.
    expect(resolveFlowKey(config, 'mortgage').flowKey).toBe('turn_1');
    expect(resolveFlowKey(strict, 'mortgage').flowKey).toBe('__default__');
    expect(resolveFlowKey(strict, 'mortgage drop-off').flowKey).toBe('turn_1');
  });

  it('leaves the chip map and exact-match rungs untouched', () => {
    expect(resolveFlowKey(strict, 'Next signal')).toEqual({ flowKey: NEXT_SIGNAL_TOKEN, isSignal: true });
    expect(resolveFlowKey(strict, "What's driving the mortgage drop-off?").flowKey).toBe('turn_1');
  });
});

describe('matchUtterance (opt-in parser, rung 2b)', () => {
  const parsed = {
    ...config,
    strictMatch: true,
    matchUtterance: (t: string) => (/clarity at long beach/i.test(t) ? 'turn_2' : /bogus/i.test(t) ? 'no_such_flow' : null),
  };

  it('routes free text the persona recognises', () => {
    expect(resolveFlowKey(parsed, "what's next-step clarity at Long Beach").flowKey).toBe('turn_2');
  });

  it('falls through when it returns null or an unknown key', () => {
    expect(resolveFlowKey(parsed, 'zxqw plork frobnitz').flowKey).toBe('__default__');
    expect(resolveFlowKey(parsed, 'bogus words here').flowKey).toBe('__default__');
  });

  it('never overrides the chip map', () => {
    expect(resolveFlowKey(parsed, 'Next signal')).toEqual({ flowKey: NEXT_SIGNAL_TOKEN, isSignal: true });
  });

  it('is absent by default, so nothing changes for other personas', () => {
    expect(config).not.toHaveProperty('matchUtterance');
  });
});

/**
 * `exactOnly`: opt-in, and OFF everywhere it is not declared.
 *
 * `strictMatch` still lets two shared words select a turn, and rung 4 scores
 * the answer text as well as the question. A persona whose turns have side
 * effects cannot afford that: a sentence that mentions an action, or asks not
 * to take it, would run it. With `exactOnly` the ladder ends at the exact rungs
 * (1, 2, 2b) and everything else falls to `__default__`. These tests pin both
 * sides, so the tenants on the fuzzy ladder cannot be changed by accident.
 */
describe('exactOnly', () => {
  const exact: ChatFlowConfig = { ...config, exactOnly: true };
  const strictExact: ChatFlowConfig = { ...config, strictMatch: true, exactOnly: true };
  const both = [['exactOnly alone', exact], ['exactOnly with strictMatch', strictExact]] as const;

  it.each(both)('%s: still resolves the chip map, the next-signal token and an exact user_query', (_name, cfg) => {
    expect(resolveFlowKey(cfg, 'Who are these members?')).toEqual({ flowKey: 'turn_2', isSignal: false });
    expect(resolveFlowKey(cfg, 'Next signal')).toEqual({ flowKey: NEXT_SIGNAL_TOKEN, isSignal: true });
    expect(resolveFlowKey(cfg, "What's driving the mortgage drop-off?")).toEqual({ flowKey: 'turn_1', isSignal: false });
  });

  it.each(both)('%s: still flags a signal reached through an exact rung', (_name, cfg) => {
    const chipped: ChatFlowConfig = { ...cfg, chipToFlowKey: { ...cfg.chipToFlowKey, 'Open signal one': 'sig_1' } };
    expect(resolveFlowKey(chipped, 'Open signal one')).toEqual({ flowKey: 'sig_1', isSignal: true });
  });

  it.each(both)('%s: sends substring-only input to __default__', (_name, cfg) => {
    // Rung 3, loose direction: a stored user_query contains the input.
    expect(resolveFlowKey(config, 'members').flowKey).toBe('turn_2');
    expect(resolveFlowKey(cfg, 'members').flowKey).toBe('__default__');
    // Rung 3, the direction strictMatch keeps: the input contains a whole known question.
    expect(resolveFlowKey({ ...config, strictMatch: true }, 'so who are these members?').flowKey).toBe('turn_2');
    expect(resolveFlowKey(cfg, 'so who are these members?').flowKey).toBe('__default__');
    expect(resolveFlowKey(cfg, "Don't tell me what's driving the mortgage drop-off?").flowKey).toBe('__default__');
  });

  it.each(both)('%s: sends keyword-only input to __default__', (_name, cfg) => {
    // Rung 4: three shared words clear even the strictMatch bar of two.
    expect(resolveFlowKey(config, 'mortgage drop-off').flowKey).toBe('turn_1');
    expect(resolveFlowKey({ ...config, strictMatch: true }, 'mortgage drop-off').flowKey).toBe('turn_1');
    expect(resolveFlowKey(cfg, 'mortgage drop-off').flowKey).toBe('__default__');
    // Words that only appear in an answer (ai_message) no longer select its turn.
    expect(resolveFlowKey({ ...config, strictMatch: true }, 'never run the mortgage funnel analysis').flowKey).toBe('turn_1');
    expect(resolveFlowKey(cfg, 'never run the mortgage funnel analysis').flowKey).toBe('__default__');
    expect(resolveFlowKey(cfg, 'tell me about member segments').flowKey).toBe('__default__');
  });

  it.each(both)('%s: a keyword match on a signal is no longer a signal', (_name, cfg) => {
    expect(resolveFlowKey(config, 'Signal one')).toEqual({ flowKey: 'sig_1', isSignal: true });
    expect(resolveFlowKey(cfg, 'Signal one')).toEqual({ flowKey: '__default__', isSignal: false });
  });

  it.each(both)('%s: returns null when the input is not a known label and there is no default', (_name, cfg) => {
    const noDefault: ChatFlowConfig = { ...cfg, chatFlows: { turn_1: config.chatFlows.turn_1 } };
    expect(resolveFlowKey({ ...noDefault, exactOnly: false }, 'mortgage drop-off').flowKey).toBe('turn_1');
    expect(resolveFlowKey(noDefault, 'mortgage drop-off')).toEqual({ flowKey: null, isSignal: false });
    expect(resolveFlowKey(noDefault, "What's driving the mortgage drop-off?").flowKey).toBe('turn_1');
  });

  it('still runs the persona parser (rung 2b), and nothing after it', () => {
    const parsed: ChatFlowConfig = {
      ...exact,
      matchUtterance: (t: string) => (/^who are these members$/i.test(t) ? 'turn_2' : /bogus/i.test(t) ? 'no_such_flow' : null),
    };
    expect(resolveFlowKey(parsed, 'WHO ARE THESE MEMBERS').flowKey).toBe('turn_2');
    // The parser returns an unknown key, then null: neither reaches a fuzzy rung.
    expect(resolveFlowKey(parsed, 'bogus mortgage drop-off').flowKey).toBe('__default__');
    expect(resolveFlowKey(parsed, 'mortgage drop-off').flowKey).toBe('__default__');
  });

  it('is absent by default, and false is the same as absent', () => {
    expect(config).not.toHaveProperty('exactOnly');
    const probes = [
      'Who are these members?',
      'Next signal',
      "What's driving the mortgage drop-off?",
      'so who are these members?',
      'members',
      'mortgage',
      'mortgage drop-off',
      'tell me about member segments',
      'Signal one',
      'zxcvbnm qwerty',
      '',
    ];
    for (const base of [config, { ...config, strictMatch: true }] as ChatFlowConfig[]) {
      for (const p of probes) {
        expect(resolveFlowKey({ ...base, exactOnly: false }, p), `"${p}"`).toEqual(resolveFlowKey(base, p));
      }
    }
  });
});
