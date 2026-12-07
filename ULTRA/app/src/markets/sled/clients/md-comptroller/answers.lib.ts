/**
 * The small builders the Comptroller's shared-block cards use (answers.ts,
 * answers.revops.ts): a block, the card shell as a stack, the source line and
 * the illustrative chip.
 */
import { spec } from '@core/catalog/bespoke';
import type { ContractSpec } from '@core/contract/spec';

export interface Block {
  type: string;
  props: Record<string, unknown>;
}

export const block = (type: string, props: Record<string, unknown>): Block => ({ type, props });
export const text = (t: string): Block => block('text', { text: t });
export const muted = (t: string): Block => block('text', { text: t, tone: 'muted', size: 'sm' });
export const illustrative = (note?: string): Block => block('illustrative_note', note ? { note, size: 'sm' } : { size: 'sm' });
/** The card's dashed system chips (a mart, a feed, the load monitor), as one source line. */
export const sources = (...chips: Array<[name: string, asOf?: string]>): Block =>
  muted(`${chips.length > 1 ? 'Sources' : 'Source'}: ${chips.map(([name, asOf]) => (asOf ? `${name} · ${asOf}` : name)).join('; ')}`);
/** A titled group inside a card: the small uppercase label over its blocks. */
export const group = (eyebrow: string, children: Block[]): Block => block('stack', { eyebrow, gap: 'sm', children });
/** The card itself: eyebrow, optional title, then its blocks. */
export const card = (head: { eyebrow: string; title?: string }, children: Block[], gap: 'sm' | 'md' | 'lg' = 'md'): ContractSpec =>
  spec('stack', { ...head, gap, children });

