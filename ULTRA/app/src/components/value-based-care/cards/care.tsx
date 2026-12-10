/**
 * Use Case B visuals (Teresa and Brandon): the task briefing that lands them
 * on today's work and the button into their main workbench, and (v3) the
 * care-management steps for a member on Teresa's Worklist.
 */
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Circle, MessageSquare, PhoneCall, Sparkles } from 'lucide-react';
import { CARE, CARE_PLAN, CLINICIAN, LINDA, bpText } from '@/data/rain/_shared/constants';
import { getTeresaWorklist } from '@/data/rain/_shared/records';
import { Button, ValueBasedCareCard } from '@/components/value-based-care/shell/valueBasedCareKit';
import { useRainState } from '@/components/value-based-care/shell/store';
import { CampaignProgress } from './quality';

/** Today's work for the care team (no insights, no capability tags). */
export function TaskBriefing({ role }: { role: 'chw' | 'access' }) {
  const navigate = useNavigate();
  const { approved } = useRainState();
  if (role === 'chw') {
    const list = getTeresaWorklist();
    return (
      <ValueBasedCareCard eyebrow="Today's queue" title={`${CARE.teresaTop} top-priority members at Winnemucca and Battle Mountain`}>
        <ul className="space-y-2">
          <li className="flex items-start gap-2 text-[13px]">
            <PhoneCall className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand" aria-hidden="true" />
            <span>
              <b>Start with {list[0].name}:</b> {list[0].reasons.join(', ')}.
            </span>
          </li>
          <li className="flex items-start gap-2 text-[13px]">
            <MessageSquare className="mt-0.5 h-4 w-4 flex-shrink-0 text-warning-700" aria-hidden="true" />
            <span>
              <b>Needs attention:</b> {CARE.teresaNoCallback} members you called yesterday have not called back.
            </span>
          </li>
          {approved.outreach300 && (
            <li className="flex items-start gap-2 text-[13px]">
              <Sparkles className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand" aria-hidden="true" />
              <span>
                <b>New from Dr. Castellanos:</b> 300 rising-risk members for care management.
              </span>
            </li>
          )}
        </ul>
        <div className="mt-3">
          <CampaignProgress compact />
        </div>
        <div className="mt-3">
          <Button variant="primary" onClick={() => navigate('/worklist?filter=teresa46')}>
            Open my worklist <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>
      </ValueBasedCareCard>
    );
  }
  return (
    <ValueBasedCareCard eyebrow="Today's queue" title="Bookings, confirmations and replies">
      <ul className="grid gap-2 @lg:grid-cols-3">
        {[
          { n: CARE.brandonBookings, label: 'bookings waiting from Teresa’s worklist', tone: 'warning' as const },
          { n: CARE.brandonUnconfirmed, label: 'visits tomorrow still unconfirmed', tone: 'warning' as const },
          { n: CARE.brandonRReplies, label: 'members replied R and need new slots', tone: 'critical' as const },
        ].map((t) => (
          <li key={t.label} className="rounded-xl bg-surface-2/70 px-3 py-2">
            <p className="text-[20px] font-bold tabular-nums text-text">{t.n}</p>
            <p className="text-[12px] text-text-muted">{t.label}</p>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[13px]">
        <b>First booking:</b> {LINDA.name}, telehealth BP recheck ({LINDA.driveMin}-minute drive, {LINDA.languages}).
      </p>
      <div className="mt-3">
        <Button variant="primary" onClick={() => navigate('/scheduling?filter=next')}>
          Start bookings <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Button>
      </div>
    </ValueBasedCareCard>
  );
}



/**
 * v3 care management for Linda on Teresa's Worklist: the call, the pre-visit
 * summary to her clinician, the visit, the care plan, the day-7 check-in and
 * the follow-up readings. Each step reads the demo store, so it moves as the
 * story does.
 */
export function CareManagementSteps() {
  const s = useRainState();
  const l = s.linda;
  const steps = [
    { done: !!s.approved.previsit, text: `Pre-visit summary to ${CLINICIAN.name}` },
    { done: l.afterVisit, text: `Video visit with ${CLINICIAN.name}, ${LINDA.visit.day}, ${LINDA.visit.date}` },
    { done: l.afterVisit, text: l.afterVisit ? `Care plan: ${CARE_PLAN.drug} ${CARE_PLAN.before.mg} mg to ${CARE_PLAN.after.mg} mg every morning, daily readings` : 'Care plan from the visit' },
    { done: !!s.approved.checkin7, text: `Day-7 check-in call, ${CARE_PLAN.checkIn.day}, ${CARE_PLAN.checkIn.date}` },
    { done: !!s.lindaGap, text: s.lindaGap ? `BP gap closed: ${bpText(s.lindaGap.reading)} ${s.lindaGap.when.en}` : 'Two weeks of readings on the new dose' },
  ];
  return (
    <ol className="space-y-1">
      {steps.map((st) => (
        <li key={st.text} className="flex items-start gap-1.5 text-[12.5px]">
          {st.done ? <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-success-700" aria-hidden="true" /> : <Circle className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-text-subtle" aria-hidden="true" />}
          <span className={st.done ? 'text-text' : 'text-text-muted'}>{st.text}</span>
        </li>
      ))}
    </ol>
  );
}
