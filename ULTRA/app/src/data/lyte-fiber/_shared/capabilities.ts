/**
 * The six capability tags (spec §1) for Lyte: the callout each answer's tag
 * opens, and the copy for each capability's deep-dive diagram. Every diagram
 * names the Azure layer that delivers it, so a tag leads to the architecture
 * (spec §15) through the deep-dive the other prototypes use.
 */
import { ACQ, KGV07, MARSHALL_COHORT, RECON, RISK, num } from './constants';

const PRIMARY = ['Salesforce', 'Billing system', 'Address Database', 'Vetro'];
const DEPLOYED = { deployedAt: 'Radiant Digital', deployedDesc: "Runs in Lyte's Azure tenant: Data Factory, Fabric and Azure-hosted language models" };

export const CAPABILITY_CALLOUTS = [
  { trigger: 'briefing', capabilityName: 'Proactive Intelligence', eyebrow: 'RADIANT AI CAPABILITY', description: `Each leader's morning opens with the signals that matter to them before any question: a promo roll-off cliff, a cable retention offer, a take-rate assumption drifting off plan. Delivered in the Intelligence and Experience layers, on Lyte's own Fabric models.` },
  { trigger: 'converged', capabilityName: 'Converged Conversation', eyebrow: 'RADIANT AI CAPABILITY', description: 'One question answered across Salesforce, the competitor offer tracker and the Address Database at once, in one reconciled answer. Delivered by the Sources and Semantic layers: one versioned semantic model shared by Power BI and the AI layer.' },
  { trigger: 'friction', capabilityName: 'Friction Observability', eyebrow: 'RADIANT AI CAPABILITY', description: `Where sources disagree, the reconciliation is shown, not hidden: ${RECON.salesforceOrders} Salesforce orders against ${RECON.billingStops} billing stops resolved to ${RECON.reconciled}, and ${ACQ.review} unmatched acquired addresses flagged. Delivered in the Ingestion and Storage layers, on the data contract and the Address Database.` },
  { trigger: 'predictive', capabilityName: 'Predictive Intelligence', eyebrow: 'RADIANT AI CAPABILITY', description: `Scores 90-day churn risk per subscriber (${num(RISK.highRisk)} high-risk today) and ranks candidate markets on modeled take rate, cost per passing and return, with take-rate curves that learn from actual churn and competition. Delivered in the Intelligence layer, from the Fabric feature store.` },
  { trigger: 'anomaly', capabilityName: 'Anomaly Detection', eyebrow: 'RADIANT AI CAPABILITY', description: `Flags what deviates from baseline at the address level: network-linked churn at cabinet ${KGV07.cabinet} (${KGV07.multiple} times baseline) and a fixed wireless spike in specific Uvalde block groups. Delivered in the Storage and Intelligence layers.` },
  { trigger: 'action', capabilityName: 'Automated Action', eyebrow: 'RADIANT AI CAPABILITY', description: `Drafts the response with its evidence attached: the save campaign for ${MARSHALL_COHORT.highRisk} Marshall customers, the field ticket, the service credit and the investment committee memo, each ready for approval. Delivered in the Experience layer; nothing runs until a person approves.` },
];

export const CAPABILITY_DIAGRAMS = {
  proactive: {
    sourcesLabel: 'LYTE DATA SOURCES',
    primarySources: PRIMARY,
    secondarySources: ['SolarWinds', 'GoCare', 'Competitor offer tracker', 'Fabric feature store'],
    ...DEPLOYED,
    bodyText: 'Each leader starts the day with three signals chosen for their role, read across billing, Salesforce, SolarWinds, the competitor offer tracker and the market model, every one traced to its source system.',
    gapText: 'A disconnect report that does not tie out, a cable mailer that arrives with a field rep, and a take-rate curve frozen at underwriting. Each team learns late, and separately.',
    withText: 'The promo cliff 60 days early, the cable offer the morning after it lands, the drifting assumption before the next market is chosen.',
    predictiveAI: [
      { name: 'Churn risk model', desc: '90-day risk per subscriber from tenure, plan, channel, promo end, payments, tickets and outages' },
      { name: 'Competitive signal join', desc: 'Competitor offers matched to Lyte addresses through the Address Database' },
      { name: 'Assumption drift', desc: 'Actual take rate against the underwriting curve, by market' },
    ],
    responsibleAI: ['Data contract versioning', 'Role-based access by leader', 'Illustrative-data labeling', 'Human approval before any action'],
  },
  converged: {
    sourcesLabel: 'LYTE DATA SOURCES',
    primarySources: PRIMARY,
    secondarySources: ['Competitor offer tracker', 'Census ACS', 'FCC National Broadband Map', 'Power BI datasets'],
    ...DEPLOYED,
    connectorDesc: 'Salesforce, billing, Vetro, Address Database, external sources',
    piiDesc: 'Subscriber and address identifiers masked in answers',
    bodyText: 'A plain-language question is answered from one versioned semantic model shared with Power BI, so the AI and the dashboards never disagree about what a subscriber, a passing or a disconnect is.',
    gapText: 'There is no single place that shows what each competitor offers at each Lyte address. The answer is assembled by hand from mailers, pricing pages and GM anecdotes.',
    withText: 'Cable\'s moves, Lyte\'s adds and losses, and the addresses targeted, in one answer with every source named.',
  },
  friction: {
    sourcesLabel: 'LYTE DATA SOURCES',
    primarySources: PRIMARY,
    secondarySources: ['Data contract registry', 'Azure Data Factory', 'Fabric semantic model', 'Acquired-company extracts'],
    ...DEPLOYED,
    bodyText: 'Where Salesforce and billing disagree, the bridge is shown line by line and the household match is made in the Address Database. Where an acquired company\'s addresses fail to match, they are queued and flagged rather than dropped.',
    adpSubtitle: 'One conformed view of subscribers, addresses and disconnects across Lyte and acquired sources',
    ontologyDesc: '"Churn" means one thing: reconciled disconnects, excluding in-footprint moves',
    enrichmentDesc: 'Adds household match, cabinet and market context to every record',
    gapText: 'Two to three days of Excel reconciliation every month, and acquired customers invisible in executive reporting for four to six months.',
    withText: `A figure leadership can defend, with its lineage and open items, and an acquired operator in the same views ${ACQ.daysToLand} days after the extracts land.`,
  },
  predictive: {
    sourcesLabel: 'LYTE DATA SOURCES',
    primarySources: PRIMARY,
    secondarySources: ['Sitetracker', 'NetSuite', 'Texas BEAD award data', 'Fabric feature store'],
    ...DEPLOYED,
    bodyText: 'Churn risk scored per subscriber, and candidate markets ranked on modeled take rate, cost per passing and return, with the take-rate curve recalibrated from what actually happened after launch.',
    predCards: [
      { name: 'Churn risk model', desc: '90-day risk per subscriber, with the drivers behind each score' },
      { name: 'Take-rate model', desc: 'Penetration curves by market type, learning from actual churn and cable response' },
      { name: 'Market attractiveness', desc: 'Return, cost per passing, hub adjacency and grant exposure blended into one rank' },
    ],
    signalSubtitle: 'Address Database passings, Salesforce subscribers and Sitetracker costs, extended with churn and competitive signals',
    existingCard: { title: 'Market model in Excel (existing)', desc: 'The underwriting take-rate curve, rarely updated after launch' },
    agenticCardDesc: 'Feeds actual churn and competitive results back into every new business case',
    gapText: 'Every new business case inherits the take-rate curve set at underwriting, because nobody feeds back what churn and cable did to actual penetration.',
    withText: 'The next market chosen on current evidence: three candidates clear the hurdle after recalibration, not five.',
  },
  anomaly: {
    sourcesLabel: 'LYTE SIGNAL SOURCES',
    primarySources: PRIMARY,
    secondarySources: ['SolarWinds', 'Census ACS', 'Public permit filings', 'Competitor offer tracker'],
    ...DEPLOYED,
    bodyText: 'Deviation from baseline at the address level: a cabinet whose churn runs three times its market, block groups where fixed wireless takes share, a permit filing that overlaps planned passings.',
    monitorAgents: [
      { name: 'Cabinet monitor', desc: 'Disconnect rate per serving area against the market baseline, joined to SolarWinds outages' },
      { name: 'Block-group monitor', desc: 'Loss reasons by block group, with Census ACS income alongside' },
      { name: 'Overbuild watch', desc: 'Permit filings and grant awards matched to planned passings in Vetro' },
      { name: 'Root cause', desc: 'Names the cause in plain language: outages, price position, a competitor build' },
    ],
    gapText: 'An outage cluster reaches customer experience days later, and cancellations are connected to it by hand, if at all.',
    withText: `${KGV07.cabinet} flagged at ${KGV07.multiple} times baseline the morning the pattern forms, with the field ticket already drafted.`,
  },
  action: {
    targetsLabel: 'LYTE EXECUTION TARGETS',
    primaryTargets: ['GoCare', 'Field operations ticketing', 'Billing system', 'Investment committee'],
    secondaryTargets: ['Salesforce campaigns', 'Regional teams', 'Data steward queue', 'Power BI'],
    ...DEPLOYED,
    bodyText: 'Drafts the save campaign, the field ticket, the service credit and the investment committee memo, each with its evidence attached. Nothing runs until a leader approves it.',
    gapText: 'Retention spend defaults to bill credits, and responses to cable take weeks to draft from scratch.',
    withText: 'A price-lock campaign with a 61% expected save rate, ready for approval the same morning the cliff is seen.',
  },
};
