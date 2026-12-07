import type { ReactNode } from 'react';
import { Select, StatusBadge } from '@/components/kpi';
import type { Band } from '@/data/sclac/kpi/bands';
import type { Scope, Table } from '@/data/sclac/kpi/breakdowns';
import { statusOfBand } from './viz/kit';
import { DISTRICTS, DIVISIONS, SITES, divisionLabel } from '@/data/sclac/kpi/places';

/**
 * The building blocks of Ask AI. Every band carries its word and an icon
 * as well as a colour (WCAG 1.4.1); every chart has a one-line text summary
 * and a "View as table" toggle (requirements, Accessibility).
 */


/** The band word, its icon and its colour, together (the KPI kit's StatusBadge). */
export interface BandBadgeProps {
  /** A band, or 'none' / null for no band (neutral). */
  band: Band | 'none' | null | undefined;
  word: string;
  size?: 'sm' | 'lg';
}

export function BandBadge({ band, word, size = 'sm' }: BandBadgeProps) {
  return <StatusBadge status={statusOfBand(band)} label={word} size={size} />;
}

/**
 * The sparkline and the trend chart are the KPI kit's (components/kpi): a
 * soft area under the line, a target line, the trend's tone, and on the
 * chart a hover readout and "View as table". Re-exported under their old
 * names so every SCLAC screen picks them up.
 */
export { Sparkline as Spark, TrendChart } from '@/components/kpi';

/** A plain data table: visible, sortable by nothing, readable by everyone. */
export interface DataTableProps {
  caption: ReactNode;
  columns: string[];
  rows: ReactNode[][];
  captionHidden?: boolean;
  dense?: boolean;
}

export function DataTable({ caption, columns, rows, captionHidden = true, dense = false }: DataTableProps) {
  return (
    <div className="max-w-full overflow-x-auto rounded-lg border border-border-subtle">
      <table className="w-full min-w-[300px] border-collapse text-left text-[12px]">
        <caption className={captionHidden ? 'sr-only' : 'px-3 pt-2 text-left text-[12px] font-semibold text-text'}>{caption}</caption>
        <thead className="bg-surface-2">
          <tr>
            {columns.map((c) => (
              <th key={c} scope="col" className={`px-3 ${dense ? 'py-1.5' : 'py-2'} font-semibold text-text-muted`}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-border-subtle">
              {r.map((cell, j) =>
                j === 0 ? (
                  <th key={j} scope="row" className={`px-3 ${dense ? 'py-1.5' : 'py-2'} font-medium text-text`}>
                    {cell}
                  </th>
                ) : (
                  <td key={j} className={`px-3 ${dense ? 'py-1.5' : 'py-2'} tabular-nums text-text`}>
                    {cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** A breakdown table from the data layer. */
export interface BreakdownTableProps {
  table: Table;
}

export function BreakdownTable({ table }: BreakdownTableProps) {
  const rows = table.rows.map((r) => r.cells ?? [r.label, r.value, ...(r.extra != null ? [r.extra] : []), ...(r.n != null ? [`${r.n.toLocaleString('en-US')}${r.flag ? ` · ${r.flag}` : ''}`] : [])]);
  return (
    <div>
      <h4 className="mb-1.5 text-[12.5px] font-semibold text-text">{table.title}</h4>
      <DataTable caption={table.title} columns={table.columns} rows={rows} dense />
      {table.note && <p className="mt-1.5 text-[11.5px] text-text-muted">{table.note}</p>}
    </div>
  );
}

/** Court-wide, a division or a courthouse: the KPI kit's Select, grouped by division and district, searchable. */
export interface ScopeFilterProps {
  scope: Scope | null | undefined;
  onChange: (scope: Scope) => void;
  allowSites?: boolean;
  label?: string;
  width?: string;
}

export function ScopeFilter({ scope, onChange, allowSites = true, label = 'Show', width = 'w-64' }: ScopeFilterProps) {
  const value = !scope || scope.kind === 'court' ? 'court' : `${scope.kind}:${scope.id}`;
  const groups = [
    { label: null, options: [{ value: 'court', label: 'Court-wide' }] },
    { label: 'Divisions', options: DIVISIONS.map((d) => ({ value: `division:${d.id}`, label: divisionLabel(d.id) })) },
    ...(allowSites ? DISTRICTS.map((dist) => ({ label: `${dist} District`, options: SITES.filter((s) => s.district === dist).map((s) => ({ value: `site:${s.id}`, label: s.name })) })) : []),
  ];
  return (
    <Select
      label={label}
      value={value}
      width={width}
      groups={groups}
      onChange={(v: string) => {
        if (v === 'court') onChange({ kind: 'court' });
        else {
          const [kind, sid] = v.split(':');
          // The option values are built above as 'division:<id>' or 'site:<id>'.
          onChange({ kind, id: sid } as Scope);
        }
      }}
    />
  );
}

/** A section heading inside a page. */
export interface SectionTitleProps {
  children: ReactNode;
  right?: ReactNode;
  id?: string;
}

export function SectionTitle({ children, right, id }: SectionTitleProps) {
  return (
    <div className="mb-2 mt-1 flex flex-wrap items-end justify-between gap-2">
      <h3 id={id} className="text-[14px] font-bold text-text">
        {children}
      </h3>
      {right}
    </div>
  );
}

/** A small uppercase label. */
export interface EyebrowProps {
  children: ReactNode;
}

export const Eyebrow = ({ children }: EyebrowProps) => <p className="mb-1 text-[10.5px] font-bold uppercase tracking-wider text-text-muted">{children}</p>;
