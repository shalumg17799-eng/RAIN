/**
 * Non-component helpers for the Strategy and Transformation tracker (kept out
 * of the .jsx files so fast refresh works).
 */

/** Project status colours, as CSS colours for bars. */
export const STATUS_FILL = {
  'On track': 'var(--color-success)',
  'At risk': 'var(--color-warning)',
  'Off track': 'var(--color-critical)',
};

/** Scroll a panel into view inside its own scroll container (never the app shell), then focus it. */
export function goToPanel(id) {
  const el = typeof document !== 'undefined' ? document.getElementById(id) : null;
  if (!el) return;
  let box = el.parentElement;
  while (box && !(box.scrollHeight > box.clientHeight && /(auto|scroll)/.test(getComputedStyle(box).overflowY))) box = box.parentElement;
  if (box) {
    const top = el.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - 12;
    box.scrollTo({ top, behavior: 'smooth' });
  }
  el.focus({ preventScroll: true });
  el.dataset.flash = 'true';
  setTimeout(() => {
    el.dataset.flash = 'false';
  }, 1600);
}
