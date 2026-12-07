import { SOURCES } from '@/data/sclac/_shared/selectors';
import { STATUS_LABEL } from '@/data/sclac/_shared/constants';

/** CSV export of the registry. The prototype notice travels with it (criterion 11). */
export function exportRegistryCsv() {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [
    '# Illustrative prototype export. Insights Factory data source registry, statuses and owners as recorded in the KPI data model workbook; system owners to be confirmed. No Court data.',
    ['Department', 'Source ID', 'Source', 'Owner', 'System', 'Status', 'Feeds KPIs'].map(esc).join(','),
    ...[...SOURCES]
      .sort((a, b) => a.department.localeCompare(b.department) || a.sourceId.localeCompare(b.sourceId))
      .map((s) => [s.department, s.sourceId, s.name, s.owner, s.system, STATUS_LABEL[s.status] ?? s.status, s.feeds.join(' ') || s.feedsNote].map(esc).join(',')),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'insights-factory-source-registry-illustrative.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
