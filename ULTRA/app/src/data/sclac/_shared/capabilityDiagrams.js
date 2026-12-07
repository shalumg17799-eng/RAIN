/**
 * SCLAC (Insights Factory) — content for the six capability deep-dive diagrams, by kind.
 *
 * The diagrams are shared; what each one says for this tenant is data, passed
 * in through the persona manifest's `capabilityDiagrams` (standard rule 9: no
 * client branches in shared code). Moved verbatim from the diagrams' former
 * per-tenant branches.
 */
const capabilityDiagrams = {
  proactive: {
    ...{
        "sourcesLabel": "COURT FEEDBACK AND KPI SOURCES",
        "primarySources": [
          "Kiosk feedback (S04)",
          "Post-visit text survey (S05)",
          "Public reviews (S16)",
          "KPI values"
        ],
        "secondarySources": [
          "KPI dictionary",
          "Risk register (S18)",
          "Field audits (S15)"
        ],
        "deployedAt": "Superior Court Microsoft tenant",
        "deployedDesc": "Insights Factory agents on Azure, with Entra ID sign-in",
        "bodyText": "Insights Factory reads the kiosk, the text survey and public reviews on a schedule, codes every comment by theme and sentiment, and raises the spike before anyone asks: status and next steps is the loudest Family Law theme of the last three weeks.",
        "gapText": "Feedback arrives through a kiosk nobody is known to monitor, a text survey and review sites, and sits unread with no owner until it becomes a complaint to leadership.",
        "withText": "One morning brief: the loudest theme, the KPIs below target and the feedback with no owner, each with the rows behind it."
      },
    predictiveAI: [
                    { name: 'Signal Correlation', desc: 'Codes kiosk, text and review comments into one theme set and links each to its courthouse and KPI' },
                    { name: 'Anomaly Scoring', desc: 'Scores a theme spike against the last three weeks and flags feedback with no owner' },
                    { name: 'Priority Ranking', desc: 'Ranks by the risk indicator each theme warns about, such as case delay risk' },
                  ],
    responsibleAI: ['Data Observability', 'Compliance & Regulation (Court data stays in the Court tenant; no names, groups under 30 suppressed)', 'Role-Based Access Control (Entra ID)', 'Bias Removal'],
  },
  converged: {
    "sourcesLabel": "COURT DATA SOURCES",
    "primarySources": [
      "KPI values",
      "KPI dictionary",
      "Strategic Plan map",
      "Data source registry"
    ],
    "secondarySources": [
      "Case management (S08)",
      "Self-help floor list (S10)",
      "EPMO portfolio (S17)"
    ],
    "deployedAt": "Superior Court Microsoft tenant",
    "deployedDesc": "Insights Factory agents on Azure, with Entra ID sign-in",
    "connectorDesc": "Connector agents into Azure or Fabric, ServiceNow and Microsoft 365",
    "piiDesc": "Hashed keys only: no names or case numbers, groups under 30 suppressed",
    "bodyText": "Ask \"which KPIs are below target this month?\" and get one answer across the KPI values, the KPI dictionary and the Strategic Plan map at once, grouped by focus area, with every figure citing its source.",
    "gapText": "Every cabinet update starts with emails to five units and ends with three spreadsheets that disagree on courthouses, periods and definitions.",
    "withText": "A cited answer in minutes, by focus area, that can be defended in the room."
  },
  friction: {
    "sourcesLabel": "RECONCILIATION SOURCES",
    "primarySources": [
      "Field audits (S15)",
      "Posted hours and directory",
      "Kiosk and text feedback",
      "Public reviews (S16)"
    ],
    "secondarySources": [
      "Data source registry",
      "KPI dictionary",
      "Self-help floor list (S10)",
      "Case management (S08)"
    ],
    "deployedAt": "Superior Court Microsoft tenant",
    "deployedDesc": "Insights Factory agents on Azure, with Entra ID sign-in",
    "bodyText": "Reconciles what the Court posts against what field audits and court users find, and reads the source registry to say plainly which measures the Court does not collect yet.",
    "adpSubtitle": "One view of every KPI, its source and its data status",
    "ontologyDesc": "One courthouse list, one period, one definition per KPI",
    "enrichmentDesc": "Adds the owner, the data status and the paired risk indicator",
    "gapText": "Posted hours and room listings drift from what people find, and nobody can say which KPIs have no data behind them.",
    "withText": "Accuracy by courthouse with the matching comments, and an honest list of what cannot be answered yet."
  },
  predictive: {
    "sourcesLabel": "RISK AND TREND SOURCES",
    "primarySources": [
      "KPI values (12 months)",
      "KPI dictionary",
      "Risk register (S18)",
      "Feedback signals"
    ],
    "secondarySources": [
      "Case management (S08)",
      "Self-help floor list (S10)",
      "Strategic Plan map",
      "EPMO portfolio (S17)"
    ],
    "deployedAt": "Superior Court Microsoft tenant",
    "deployedDesc": "Insights Factory agents on Azure, with Entra ID sign-in",
    "bodyText": "Pairs each KPI with a key risk indicator in the enterprise risk register and projects the pace to target, so next-step clarity reads as an early warning for case delay risk before a hearing is missed.",
    "predCards": [
      {
        "name": "KPI to KRI pairing",
        "desc": "The KPIs that move before each risk does"
      },
      {
        "name": "Pace to target",
        "desc": "Straight-line projection inside the plan window"
      },
      {
        "name": "Buyout caution",
        "desc": "Where staffing changes could slow a trend"
      }
    ],
    "signalSubtitle": "Twelve months of KPI values joined to the risk register",
    "existingCard": {
      "title": "Enterprise risk register (existing)",
      "desc": "The risks, owners and ratings the risk office already manages"
    },
    "agenticCardDesc": "Adds the leading KPIs for each risk, with current value and trend",
    "gapText": "Experience signals are not tied to risk, so a pattern like \"nobody told me what happens next\" turns into missed hearings before anyone sees it.",
    "withText": "Leading indicators beside the risks they warn about, with the pace to target shown."
  },
  anomaly: {
    "sourcesLabel": "COURTHOUSE SIGNAL SOURCES",
    "primarySources": [
      "KPI values by courthouse",
      "Feedback signals",
      "Self-help floor list (S10)",
      "Case management (S08)"
    ],
    "secondarySources": [
      "Field audits (S15)",
      "Loop status",
      "Theme coding"
    ],
    "deployedAt": "Superior Court Microsoft tenant",
    "deployedDesc": "Insights Factory agents on Azure, with Entra ID sign-in",
    "bodyText": "Reads every courthouse against every KPI, and every theme against its loop status, and flags what the roll-up hides: Stanley Mosk is the fastest to serve and rejects the fewest filings, yet the fewest people leave knowing what to do next.",
    "monitorAgents": [
      {
        "name": "Courthouse outlier",
        "desc": "Lowest or highest on a KPI against the other courthouses"
      },
      {
        "name": "Fast but unclear",
        "desc": "Throughput strong while next-step clarity lags"
      },
      {
        "name": "Unowned theme",
        "desc": "A theme whose signals are all still New"
      },
      {
        "name": "Praise not delivered",
        "desc": "Positive comments the named team has not heard"
      },
      {
        "name": "Small-group guard",
        "desc": "Suppresses any group under 30 responses"
      }
    ],
    "gapText": "Court-wide averages look like steady improvement; the courthouse where speed is not turning into clarity stays hidden in the roll-up.",
    "withText": "The off-pattern courthouse and the unowned themes, flagged with the evidence, before the cabinet meeting."
  },
  action: {
    "targetsLabel": "COURT EXECUTION TARGETS",
    "primaryTargets": [
      "ServiceNow (tickets)",
      "Outlook (email and invites)",
      "Teams (reports and recognition)",
      "PowerPoint (SET slides)"
    ],
    "secondaryTargets": [
      "Risk register review",
      "KPI project workspace",
      "Field audit tasks",
      "Data roadmap"
    ],
    "deployedAt": "Superior Court Microsoft tenant",
    "deployedDesc": "Insights Factory agents on Azure, with Entra ID sign-in",
    "bodyText": "Drafts the SET slide, the Family Law email, the meeting agenda, the field audit task and the ServiceNow ticket, each with its evidence attached and each waiting for approval. Every approval lands on an audit trail from signal to action, tied to a KPI.",
    "gapText": "Follow-up happens by email with no owner, no trail and no \"you said, we did\".",
    "withText": "Approval-gated actions in the tools each owner already uses, carrying the signals, the KPI and the approver."
  },
};

export default capabilityDiagrams;
