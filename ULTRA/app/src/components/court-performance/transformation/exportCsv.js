import { DATA_MONTH } from '@/data/sclac/transformation/tables';
import { filterLabel, projectsIn, tiles } from '@/data/sclac/transformation/selectors';

/** The tracker's tiles and project records for the current filter, as CSV text. */
export function trackerCsv(filter) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [
    `# Strategy and Transformation KPIs: ${filterLabel(filter)}, ${DATA_MONTH}`,
    ['KPI', 'Value', 'Target', 'Status', 'Basis', 'Source'].map(esc).join(','),
    ...tiles(filter).map((t) => [t.meta.name, t.display, t.meta.targetLabel, t.status ?? 'No data', t.basis, t.meta.source].map(esc).join(',')),
    '',
    ['Project', 'Name', 'Goal', 'Lead office', 'Priority bucket', 'Status', 'Team size', 'Users involved before build', 'Sponsor'].map(esc).join(','),
    ...projectsIn(filter).map((p) => [p.id, p.name, p.subGoal, p.office, p.bucket, p.status, p.teamSize, p.usersInvolved ? 'Yes' : 'No', p.sponsor].map(esc).join(',')),
  ];
  return lines.join('\n');
}

export function downloadTrackerCsv(filter) {
  const blob = new Blob([trackerCsv(filter)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'strategy-transformation-kpis.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
