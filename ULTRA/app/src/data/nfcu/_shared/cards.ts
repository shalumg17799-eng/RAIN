/**
 * Figures the NFCU chat cards draw that no other NFCU data file holds.
 *
 * Each block below was typed inside one card component. The answers now draw
 * those cards with shared blocks, so the figures moved here unchanged and the
 * answers read them from data. Figures that already live elsewhere (the
 * signals, director_metrics.json, nfcuQualityData.json, the governance data)
 * are read from there by the answers and are not repeated here.
 */
import supervisorSignals from '../supervisor/signals.json';
import qualityData from '../nfcuQualityData.json';

/** Agents staffed on each queue, as the quality data records them. */
const agentsOn = (queue: string) => qualityData.agentQualityByQueue.find((q) => q.queue === queue)?.agents ?? 0;
const spike = supervisorSignals.find((s) => s.id === 'SIG-NFCU-SUP-001')?.metrics as { members_waiting: number; avg_wait_time: string };

// ── Member persona: Elena Ruiz's declined auto loan payment ───────────────

/** Available checking balance before the held credit posts. The rest comes from the member signals. */
export const MEMBER_CASE = { currentBalance: 1847.2 };

// ── Supervisor persona ────────────────────────────────────────────────────

/** The live queue snapshot. Waiting and wait on Auto Loans come from the queue-spike signal. */
export const QUEUE_SNAPSHOT = {
  overallSl: '71.3%',
  queues: [
    { name: 'Auto Loans', status: 'critical', waiting: spike.members_waiting, waitTime: spike.avg_wait_time, serviceLevel: '54%', agents: agentsOn('Auto Loans'), note: 'Intervention active' },
    { name: 'Mortgage Servicing', status: 'warning', waiting: 18, waitTime: '4:12', serviceLevel: '78%', agents: agentsOn('Mortgage Servicing'), note: 'Sentiment risk' },
    { name: 'General Banking', status: 'ok', waiting: 4, waitTime: '0:58', serviceLevel: '87%', agents: agentsOn('General Banking'), note: '' },
    { name: 'Member Onboarding', status: 'ok', waiting: 2, waitTime: '0:42', serviceLevel: '91%', agents: agentsOn('Member Onboarding'), note: '' },
    { name: 'Digital Support', status: 'ok', waiting: 6, waitTime: '1:14', serviceLevel: '83%', agents: agentsOn('Digital Support'), note: '' },
  ],
};

/** Mortgage-certified agents available for overtime: quality, AHT and overtime accepted in 60 days. */
export const OVERTIME_AGENTS = {
  certification: 'Mortgage Servicing',
  agents: [
    { name: 'Agent Torres', quality: 94, aht: '7:12', otCount: 3, fit: 'Best fit' },
    { name: 'Agent Williams', quality: 91, aht: '7:48', otCount: 2, fit: 'Strong fit' },
    { name: 'Agent Chen', quality: 89, aht: '8:05', otCount: 1, fit: 'Good fit' },
    { name: 'Agent Davis', quality: 87, aht: '8:22', otCount: 0, fit: '' },
    { name: 'Agent Martinez', quality: 85, aht: '8:41', otCount: 0, fit: '' },
  ],
};
