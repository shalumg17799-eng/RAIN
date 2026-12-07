/**
 * Riverside Health's figures have to agree with each other.
 *
 * The story Dana (Care Operations) is told: ED boarding has climbed to 18
 * patients, three times the baseline of 6, because inpatient beds are not
 * turning over — 22 discharge orders are written but not executed. The
 * bottleneck is pharmacy turnaround; 9 discharge-ready patients are waiting on
 * pharmacy (5 on 4 West, 3 on 3 East, 1 on 5 North), and clearing them is the
 * recommendation.
 *
 * Load-bearing figures: 18, 6 (and the 3× between them), 22, 9 and its unit
 * split, the two signals the greeting counts, and the five systems the
 * conversation cites. Every one of them is typed in more than one place
 * (prose, signal card, stat tile), so each is asserted here. These are tests of
 * the story, not of the code.
 */
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import careOpsData from './care-ops';

const { flows, signals, stats, dataSources } = careOpsData;
const turns = flows.chatFlows;
const stat = (id: string) => {
  const s = stats.find((x) => x.id === id);
  if (!s) throw new Error(`no stat ${id}`);
  return s;
};

describe('Riverside Health care-ops — ED boarding', () => {
  it('quotes 18 boarders and a baseline of 6 everywhere, and 18 is 3× 6', () => {
    expect(turns.ed_boarding.ai_message).toContain('18 patients');
    expect(turns.ed_boarding.ai_message).toContain('baseline of 6');
    expect(signals[0].title).toContain('18 Patients');
    expect(stat('boarding').value).toBe('18');
    expect(18 / 6).toBe(3);
    expect(signals[0].description).toContain('3× baseline');
    expect(stat('boarding').trend).toBe('3× baseline');
  });

  it('counts the same 22 unexecuted discharge orders in prose, signal and tile', () => {
    expect(turns.ed_boarding.ai_message).toContain('22 discharge orders');
    expect(signals[1].description).toContain('22 discharge orders');
    expect(stat('beds').trend).toContain('22 pending discharge');
  });
});

describe('Riverside Health care-ops — the 9 discharge-ready patients', () => {
  it('names 9 patients in every turn that mentions them', () => {
    for (const key of ['discharge_bottlenecks', 'recommendation', 'page_pharmacy', 'discharge_list'] as const) {
      expect(turns[key].ai_message, key).toMatch(/\b9 (beds|discharge-ready)/);
    }
  });

  it('splits the 9 by unit so the parts add up', () => {
    const msg = turns.discharge_list.ai_message ?? '';
    const parts = [...msg.matchAll(/(\d+) on (?:4 West|3 East|5 North)/g)].map((m) => Number(m[1]));
    expect(parts).toEqual([5, 3, 1]);
    expect(parts.reduce((n, p) => n + p, 0)).toBe(9);
  });

  it('projects boarding falling below the 18 it starts from', () => {
    const m = (turns.recommendation.ai_message ?? '').match(/ED boarding down to (\d+)/);
    expect(m).not.toBeNull();
    expect(Number(m![1])).toBeLessThan(18);
  });
});

describe('Riverside Health care-ops — counts and sources', () => {
  it('greets with the number of signals the feed holds', () => {
    expect(turns.greeting.ai_message).toContain(`${signals.length} signals`);
    expect(signals).toHaveLength(2);
  });

  it('maps every signal to a chip that leads to a turn', () => {
    for (const s of signals) {
      const chip = careOpsData.signalToChip[s.id];
      expect(chip, s.id).toBeTruthy();
      expect(turns[flows.chipToFlowKey[chip]], chip).toBeDefined();
    }
  });

  it('cites only systems listed on the Data Sources page', () => {
    const names = new Set(dataSources.map((d) => d.name));
    for (const [key, turn] of Object.entries(turns)) {
      for (const src of turn.data_sources_used ?? []) {
        expect(names.has(src), `${key} cites ${src}`).toBe(true);
      }
    }
  });

  it('gives every data source a unique id and a positive record count', () => {
    expect(new Set(dataSources.map((d) => d.id)).size).toBe(dataSources.length);
    for (const d of dataSources) expect(d.recordCount, d.id).toBeGreaterThan(0);
  });
});

describe('assets', () => {
  it('points the client’s logo and favicon at files that exist under public/', () => {
    const manifest = readFileSync(join(process.cwd(), 'src/markets/healthcare/clients/riverside-health/client.manifest.ts'), 'utf8');
    const paths = manifest.match(/'\/[\w./-]+\.(?:svg|png|webp|jpe?g|ico)'/g) ?? [];
    expect(paths.length).toBeGreaterThan(0);
    for (const p of paths) expect(existsSync(join(process.cwd(), 'public', p.slice(1, -1))), p).toBe(true);
  });
});
