/**
 * The Comptroller cards drawn by shared catalog blocks (stack, grid, text,
 * callout, data_table, target_bar, illustrative_note) instead of bespoke
 * components. Every figure is computed
 * from the client's data files, never retyped, so a card and the chat cannot
 * disagree.
 *
 * Only cards that read nothing from the demo stores live here: a card that
 * changes during the demo (the warehouse or stage store, a confirm, a
 * what-if) stays a bespoke component, because a spec is fixed at answer time.
 *
 * Each card keeps its shell's parts: the eyebrow and title become the stack's
 * own, the dashed system chips become one source line, and the illustrative
 * chip becomes an `illustrative_note`.
 */
import type { ContractSpec } from '@core/contract/spec';
import { SHARED_SUMMARY, V3_SOURCES } from '@/data/md-comptroller/_shared/warehouse';
import { QUALITY_RULES } from '@/data/md-comptroller/fraud/data';
import { PROTECTION_PIECES, PROTECTION_REVIEWERS, PROTECTION_ROUTED, PROTECTION_ROUTING } from '@/data/md-comptroller/_shared/protection';
import { block, card, group, illustrative, muted, text } from '@/markets/sled/clients/md-comptroller/answers.lib';

export * from '@/markets/sled/clients/md-comptroller/answers.revops';

// ─── Faye (fraud detection and BI) ──────────────────────────────────────────

/** Side question: the data quality rules on every feed. */
export function qualityRules(): ContractSpec {
  return card({ eyebrow: 'Data quality rules' }, [
    block('data_table', {
      caption: 'The data quality rules every feed is checked against',
      columns: [
        { key: 'label', label: 'Rule' },
        { key: 'rule', label: 'What it checks' },
      ],
      rows: QUALITY_RULES.map((q) => ({ label: q.label, rule: q.rule })),
    }),
    illustrative(),
  ]);
}

// ─── Stella (communications), Act 3: the protection story ───────────────────

const publicSource = V3_SOURCES[SHARED_SUMMARY.source];

/** S2a: who reviews which piece, and why. Nothing is sent anywhere real. */
export function protectionRouted(): ContractSpec {
  return card(
    {
      eyebrow: 'Sent for approval',
      title: `${PROTECTION_ROUTED.pieces} pieces · ${PROTECTION_ROUTED.versions} language versions · ${PROTECTION_ROUTED.reviewers} reviewers`,
    },
    [
      muted(`Projected all clear: ${PROTECTION_ROUTED.projected.toLowerCase()}. Nothing publishes until each reviewer approves.`),
      block('data_table', {
        caption: 'Which reviewer each protection piece goes to, and why',
        columns: [{ key: 'piece', label: 'Piece' }, ...PROTECTION_REVIEWERS.map((r) => ({ key: r.id, label: `${r.name} · ${r.role}` }))],
        rows: PROTECTION_PIECES.map((p) => ({
          piece: p.title,
          ...Object.fromEntries(PROTECTION_REVIEWERS.map((r) => [r.id, PROTECTION_ROUTING[p.id][r.id] ?? null])),
        })),
      }),
      illustrative('Reviewers, routing, and timing are illustrative.'),
    ],
  );
}

/** Side question "Show the public release": the figure's public source, linked. */
export function publicReleaseCard(): ContractSpec {
  return card({ eyebrow: 'Public source' }, [
    text(`The office reported ${SHARED_SUMMARY.fraudStopped} in fraudulent refund attempts stopped this tax season. The shared summary matches it exactly.`),
    group('Cited', [block('text', { text: publicSource.label, href: publicSource.url })]),
  ]);
}

