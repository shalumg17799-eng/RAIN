/**
 * Data status colours, used identically on scorecard, registry and answers.
 * Every status also carries its word (STATUS_LABEL), so colour is never the
 * only cue. No status is red: red is kept for something that changed or
 * crossed a threshold, and a missing source is a starting condition.
 */
export const STATUS_STYLE = {
  Exists: 'bg-success-50 text-success-800 ring-1 ring-success-200',
  Partial: 'bg-info-50 text-info-800 ring-1 ring-info-200',
  'Access needed': 'bg-category1-50 text-category1-800 ring-1 ring-category1-200',
  'Not collected': 'bg-warning-50 text-warning-900 ring-1 ring-warning-300',
  Unknown: 'bg-bg text-text ring-1 ring-border',
};

export const STATUS_DOT = {
  Exists: 'bg-success-600',
  Partial: 'bg-info-600',
  'Access needed': 'bg-category1-600',
  'Not collected': 'bg-warning-600',
  Unknown: 'bg-text-muted',
};

/** Fill for a status in charts and bars (SVG needs a literal). */
export const STATUS_FILL = {
  Exists: 'var(--color-success-600)',
  Partial: 'var(--color-info-600)',
  'Access needed': 'var(--color-chart-4)', // SCLAC's chart-4 is this same violet
  'Not collected': 'var(--color-warning-600)',
  Unknown: 'var(--color-text-muted)',
};
