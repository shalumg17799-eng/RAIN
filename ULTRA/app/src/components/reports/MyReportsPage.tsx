import { motion } from 'framer-motion';
import type { ComponentType, ReactNode } from 'react';
import SavedReportsPanel from './SavedReportsPanel';

/** What a persona's My Reports page says, and whose reports it lists. */
export interface MyReportsPageOptions {
  personaId: string;
  subtitle?: ReactNode;
  emptyHint?: ReactNode;
}

/**
 * My Reports — where a saved report actually goes.
 *
 * The "save to my reports" chip used to be a sentence saying it had happened,
 * with no reports surface anywhere in the app. This page is the destination.
 * Each persona that saves reports declares one as `pages.myReports`, built
 * here with its own wording; `/my-reports` shows an empty state to anyone else.
 */
export function myReportsPage({ personaId, subtitle, emptyHint }: MyReportsPageOptions): ComponentType {
  function MyReportsPage() {
    return (
      <div className="flex-1 overflow-y-auto scrollbar-sleek px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h2 className="mb-1 text-lg font-semibold text-text">My Reports</h2>
          <p className="text-sm text-text-subtle">{subtitle}</p>
        </div>

        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
          <SavedReportsPanel personaId={personaId} emptyHint={emptyHint} />
        </motion.div>
      </div>
    );
  }
  return MyReportsPage;
}
