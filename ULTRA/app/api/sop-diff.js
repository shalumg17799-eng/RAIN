// GET  /api/sop-diff                → { configured } — whether this deployment
//                                     can run the live comparison.
// POST /api/sop-diff { change }      → Claude's comparison of the two procedure
//                                     revisions and the course (see _sopDiff.js).
// The Anthropic key stays server-side (ANTHROPIC_API_KEY). A POST must come
// from a page on this host, and each instance runs Claude at most once per
// change every ten minutes (runComparison in _sopDiff.js).
import { sopDiffStatus, runComparison, isSameOrigin, SopDiffError } from './_sopDiff.js';

// The comparison takes tens of seconds; the platform default can be shorter.
// CALL_BUDGET_MS (50 s, retries included) keeps the call inside this limit.
export const config = { maxDuration: 60 };

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') {
    res.status(200).json(sopDiffStatus());
    return;
  }
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  if (!isSameOrigin(req.headers)) {
    res.status(403).json({ error: 'The comparison only runs from the demo itself' });
    return;
  }
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body ?? {});
    res.status(200).json(await runComparison(body.change));
  } catch (err) {
    const status = err instanceof SopDiffError ? err.status : 500;
    res.status(status).json({ error: err?.message || 'Comparison failed' });
  }
}
