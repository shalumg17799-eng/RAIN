/**
 * The current-state process (spec §8) and the shared CX journey (spec §9), in
 * the shapes the catalog's current_state_diagram and journey_map draw.
 * Cycle times and the baseline satisfaction are the spec's.
 */
import { E07, KGV07 } from './constants';

export const CURRENT_STATE = {
  title: 'From a market signal to a planning decision, today',
  subtitle: 'How "why is Beeville softening, and should it change our next market?" gets answered now.',
  illustrative: true,
  cycleTimeNote: 'Email, 1 day · export, 2 to 3 days · NOC history, 3 to 5 days · competitor offers, 1 to 2 weeks · acquisition visibility, 4 to 6 months',
  steps: [
    { id: 's1', label: 'A regional GM or the COO notices softer adds or more cancellations', state: 'manual', detail: 'Email, 1 day' },
    { id: 's2', label: 'Analyst exports disconnects from Salesforce and stopped accounts from billing', state: 'system', system: 'Salesforce, billing system', detail: '2 to 3 days' },
    { id: 's3', label: 'Manual reconciliation in Excel; counts disagree', state: 'gap', detail: 'Excel' },
    { id: 's4', label: 'Is it network, price, or competition?', state: 'manual', isDecision: true },
    { id: 's5', label: 'Request outage history from the NOC', state: 'system', system: 'SolarWinds', detail: '3 to 5 days' },
    { id: 's6', label: 'Collect competitor offers from mailers and reps', state: 'gap', detail: '1 to 2 weeks' },
    { id: 's7', label: 'Build a Power BI page or slide', state: 'system', system: 'Power BI' },
    { id: 's8', label: 'Retention or pricing response, weeks after the signal', state: 'manual' },
    { id: 's9', label: 'Market model take-rate assumptions stay at underwriting values', state: 'gap', detail: 'Rarely fed back' },
    { id: 's10', label: 'An acquisition closes; acquired customers are invisible in executive reporting', state: 'gap', detail: '4 to 6 months' },
  ],
  gapSummary: 'Four of ten steps fall in a gap: the reconciliation, the competitor offers, the frozen market model and the dark acquisition.',
  interventions: [
    { id: 'i1', stepId: 's1', currentStep: 'GM notices a problem after the fact', intervention: 'Morning signals per leader, before anyone asks', capability: 'Proactive Intelligence', impact: 'Days of lag to the same morning' },
    { id: 'i2', stepId: 's3', currentStep: 'Manual reconciliation in Excel', intervention: 'Automated reconciliation across Salesforce, billing and the Address Database with lineage shown', capability: 'Friction Observability', impact: 'Two to three days to seconds, with a figure leadership can defend' },
    { id: 'i3', stepId: 's4', currentStep: 'Guess between network, price, or competition', intervention: 'Driver attribution joined at the address level, including outage and cabinet data', capability: 'Anomaly Detection', impact: 'Root cause in one query' },
    { id: 'i4', stepId: 's6', currentStep: 'Competitor offers collected by hand', intervention: 'Competitor offer tracker joined to Lyte addresses, answered in plain language', capability: 'Converged Conversation', impact: 'Weeks to the same day' },
    { id: 'i5', stepId: 's8', currentStep: 'Response drafted from scratch', intervention: 'Save campaigns, field tickets and memos drafted with evidence', capability: 'Automated Action', impact: 'Response in hours, not weeks' },
    { id: 'i6', stepId: 's9', currentStep: 'Take-rate assumptions never updated', intervention: 'Actual churn and competitive results recalibrate the market model', capability: 'Predictive Intelligence', impact: 'Next market decided on current evidence' },
    { id: 'i7', stepId: 's10', currentStep: 'Acquired customers invisible for months', intervention: 'Repeatable onboarding onto the same data contract and Address Database', capability: 'Friction Observability', impact: 'Acquired data in views within days of extract' },
  ],
};

export const JOURNEY = {
  scenario: 'A churn and competitive signal in a launched market changes how Lyte chooses and values its next market, including an acquisition target',
  timeframe: 'Today: weeks to months, and the loop often never closes. In the demo: one session.',
  baselineSatisfaction: 4,
  baselineNote: 'Out of 10, today',
  illustrative: true,
  phases: [
    { id: 'p1', index: 1, name: 'Detect (Cora)', emotion: 2, emotionLabel: 'Uneasy', touchpoints: ['Salesforce', 'Billing', 'GoCare', 'NOC emails'], action: 'Notice cancellations rising and try to size the problem', thought: 'Is this real, and how many customers are we about to lose?', painPoints: ['Signal arrives late', 'Counts disagree across systems'], opportunity: 'Morning signals with risk scored per subscriber and a reconciled count', momentOfTruth: true, momentLabel: 'The promo cliff seen 60 days early', demoStep: 'Steps 1, 2 and 4' },
    { id: 'p2', index: 2, name: 'Explain (Cora and Rowan)', emotion: 2, emotionLabel: 'Uncertain', touchpoints: ['Disconnect reasons', 'Outage reports', 'Competitor mailers', 'GM calls'], action: 'Separate promo roll-off, service issues, moves and cable win-backs', thought: 'Is it us, or is it cable?', painPoints: ['No address-level join between network, billing and competitor data'], opportunity: 'Driver attribution and anomaly detection at the cabinet and block-group level', demoStep: 'Steps 3, 6 and 7' },
    { id: 'p3', index: 3, name: 'Respond (Cora and Rowan)', emotion: 3, emotionLabel: 'Pressed', touchpoints: ['GoCare campaigns', 'Field tickets', 'Pricing decisions'], action: 'Choose save offers and a competitive response', thought: 'Which offer actually keeps them, and is a counter-offer worth it?', painPoints: ['Retention spend defaults to bill credits', 'Responses take weeks'], opportunity: 'Offer return by segment and drafted campaigns ready for approval', demoStep: 'Step 5' },
    { id: 'p4', index: 4, name: 'Recalibrate (Parker)', emotion: 3, emotionLabel: 'Cautious', touchpoints: ['Market model', 'Vetro', 'Sitetracker', 'NetSuite', 'Grant data'], action: 'Choose the next market, and build or buy', thought: 'Are my assumptions still true after what cable just did?', painPoints: ['Take-rate curve frozen at underwriting', 'Grant conflicts tracked separately'], opportunity: 'Recalibrated curves, grant overlay and a drafted investment committee memo', momentOfTruth: true, momentLabel: "A cable move changes the next market's business case on screen", demoStep: 'Steps 8 and 9' },
    { id: 'p5', index: 5, name: 'Integrate (all three, with the CTO\'s team)', emotion: 1, emotionLabel: 'Frustrated', touchpoints: ['Acquired company systems', 'Data warehouse', 'Address Database'], action: 'Bring the acquired customers into the same views', thought: 'When can we see the company we just bought?', painPoints: ['Months of custom integration before executive reporting includes the acquisition'], opportunity: 'Repeatable onboarding with match rates and gaps shown, in days', momentOfTruth: true, momentLabel: 'The acquired company in the same views, gaps flagged', demoStep: 'Step 10' },
  ],
  traceability: [
    { phase: 'Detect', painPoint: 'Signal arrives late', signal: 'Promo roll-off cliff in Marshall', demoStep: 'Steps 1 and 2' },
    { phase: 'Detect', painPoint: 'Counts disagree', signal: 'Churn count does not reconcile', demoStep: 'Step 4' },
    { phase: 'Explain', painPoint: 'No address-level join to network data', signal: `Network-linked churn at ${KGV07.cabinet}`, demoStep: 'Step 3' },
    { phase: 'Explain', painPoint: 'Is it cable?', signal: 'Cable retention offer in Beeville', demoStep: 'Step 6' },
    { phase: 'Explain', painPoint: 'Price-sensitive losses', signal: 'Fixed wireless pressure in Uvalde', demoStep: 'Step 7' },
    { phase: 'Respond', painPoint: 'Retention spend misdirected', signal: 'Promo roll-off cliff in Marshall', demoStep: 'Step 5' },
    { phase: 'Recalibrate', painPoint: 'Frozen assumptions, grant conflicts', signal: 'Take-rate assumption drifting; Grant conflict in C-03', demoStep: 'Step 8' },
    { phase: 'Recalibrate', painPoint: 'Build or buy assembled from scratch', signal: `Top candidate: ${E07.id}`, demoStep: 'Step 9' },
    { phase: 'Integrate', painPoint: 'Acquisition invisible for months', signal: '(shared data foundation view)', demoStep: 'Step 10' },
  ],
};
