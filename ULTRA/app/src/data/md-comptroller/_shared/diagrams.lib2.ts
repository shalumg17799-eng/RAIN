/** Declarations split out of diagrams.ts to keep it under 400 lines; behaviour unchanged. */
import type { MdcDiagramKind, DiagramConfig } from './diagrams.lib1';

export const REVOPS: Record<MdcDiagramKind, DiagramConfig> = {
  "proactive": {
    "sourcesLabel": "REVENUE OPERATIONS SOURCES",
    "primarySources": [
      "Revenue Mart",
      "Refund Mart",
      "Collections Mart",
      "Load Monitor"
    ],
    "secondarySources": [
      "COMStat Snapshot",
      "Revenue Estimates Forecast",
      "Adjudication Queue",
      "Division Reports"
    ],
    "deployedAt": "Radiant Solutions Lab",
    "deployedDesc": "One governed warehouse across legacy-era records and Tax Connect",
    "bodyText": "Reads the revenue, refund, and collections marts against the load monitor and the adjudication queue every morning, and surfaces the figure that disagrees across reports, the feed that failed, and the queue that grew, each with the division that owns it.",
    "gapText": "Six divisions report in six formats, and a refund backlog or a collections dip surfaces in the weekly meeting, after the fact.",
    "withText": "One executive brief before the 10 AM meeting: three items, each with its source, its owner, and the next step.",
    "predictiveAI": [
      {
        "name": "Signal Correlation",
        "desc": "Lines up the same measure across legacy-era reports, Tax Connect, and COMStat"
      },
      {
        "name": "Anomaly Scoring",
        "desc": "Scores how far a reported figure has drifted from the reconciled mart"
      },
      {
        "name": "Priority Ranking",
        "desc": "Ranks by revenue impact and the next reporting deadline"
      }
    ],
    "responsibleAI": [
      "Data Observability",
      "Compliance & Regulation (IRS Publication 1075, audit-ready reporting)",
      "Role-Based Access Control",
      "Bias Removal"
    ]
  },
  "converged": {
    "sourcesLabel": "REVENUE OPERATIONS SOURCES",
    "primarySources": [
      "Revenue Mart",
      "Refund Mart",
      "Legacy Extract",
      "Tax Connect Feed"
    ],
    "secondarySources": [
      "Revenue Estimates Forecast",
      "Collections Mart",
      "COMStat Snapshot",
      "Taxpayer Services Contacts"
    ],
    "deployedAt": "Radiant Solutions Lab",
    "deployedDesc": "One governed warehouse across legacy-era records and Tax Connect",
    "connectorDesc": "Conformed layer: one taxpayer and one return across legacy-era records and Tax Connect",
    "piiDesc": "Aggregates only: executive views never read an individual taxpayer's record",
    "bodyText": "Ask \"how are collections and refunds tracking against plan, by tax type?\" and get one answer drawn from both systems through the warehouse, with a source on every bar.",
    "gapText": "Legacy-era reports and Tax Connect dashboards answer the same question separately, and someone stitches them together in a spreadsheet.",
    "withText": "One question, one answer across both systems, with the evidence attached."
  },
  "friction": {
    "sourcesLabel": "FIGURE SOURCES",
    "primarySources": [
      "Refund Mart",
      "Legacy Extract",
      "Tax Connect Feed",
      "COMStat Snapshot"
    ],
    "secondarySources": [
      "Division Reports",
      "Load Monitor",
      "Data Catalog",
      "Audit Log"
    ],
    "deployedAt": "Radiant Solutions Lab",
    "deployedDesc": "One governed warehouse across legacy-era records and Tax Connect",
    "bodyText": "Lays one figure side by side as every report states it, with its as-of time and the basis of each count, calls out the deduplication step, and highlights the warehouse mart as the system of record. Publishing the reconciled figure takes a person's confirmation.",
    "adpSubtitle": "One view of every figure Revenue Operations reports, wherever it is reported",
    "ontologyDesc": "'Refunds issued' means one count, both systems, deduplicated",
    "enrichmentDesc": "Adds as-of times, owners, and the system of record",
    "gapText": "Three reports give three refund counts, and the briefing waits while someone works out which one is right.",
    "withText": "One reconciled figure, its source, and its time, published with a person's sign-off.",
    "topLabel": "FIGURE RECONCILIATION",
    "topSubtitle": "One reported figure across legacy-era reports, Tax Connect, and COMStat",
    "topCards": [
      {
        "name": "Count Matching",
        "desc": "Lines up every report's count of the same measure"
      },
      {
        "name": "Basis Detection",
        "desc": "Explains what each count includes, and what it leaves out"
      },
      {
        "name": "System of Record",
        "desc": "Names the governed mart each figure should come from"
      }
    ],
    "responsibleAI": [
      "Source and As-Of on Every Figure",
      "Explainable Deduplication",
      "Human Approval to Publish",
      "Full Change Audit Trail"
    ]
  },
  "predictive": {
    "sourcesLabel": "COLLECTIONS SOURCES",
    "primarySources": [
      "Collections Mart",
      "Payment History",
      "Taxpayer Services Contacts",
      "Revenue Estimates Forecast"
    ],
    "secondarySources": [
      "Refund Mart",
      "Adjudication Queue",
      "Prior Fiscal Years",
      "Delinquency Aging"
    ],
    "deployedAt": "Radiant Solutions Lab",
    "deployedDesc": "One governed warehouse across legacy-era records and Tax Connect",
    "bodyText": "Projects accounts receivable to June 30 with a confidence band, shows the levers that move it most, and lets the user test a change, such as reaching new delinquent balances within 30 days, before committing to it.",
    "predCards": [
      {
        "name": "Receivables Forecast",
        "desc": "Projected balance by month, with a confidence band"
      },
      {
        "name": "Driver Analysis",
        "desc": "What moves the curve: early contact, refund speed, payment plans"
      },
      {
        "name": "What-If",
        "desc": "The same forecast under a different contact rate"
      }
    ],
    "signalSubtitle": "Collections history extended with contact timing and refund speed",
    "existingCard": {
      "title": "Collections Mart (existing)",
      "desc": "Open balances, payment plans, and contact history"
    },
    "agenticCardDesc": "Extends collections history with contact timing and refund cycle time",
    "gapText": "Receivables are reported after the quarter closes, and the levers that would change them are argued from anecdote.",
    "withText": "A forecast with its band and its drivers, and a what-if the leadership team can test in the meeting."
  },
  "anomaly": {
    "sourcesLabel": "OPERATIONS SIGNAL SOURCES",
    "primarySources": [
      "Load Monitor",
      "Refund Mart",
      "Revenue Mart",
      "Adjudication Queue"
    ],
    "secondarySources": [
      "Collections Mart",
      "COMStat Snapshot",
      "ADPICS Payments",
      "Data Catalog"
    ],
    "deployedAt": "Radiant Solutions Lab",
    "deployedDesc": "One governed warehouse across legacy-era records and Tax Connect",
    "bodyText": "Watches the measures leadership reports against their own history and against each other, and the payments going out against each other, and flags a figure that moves without a reason, or a payment that looks paid twice, before it reaches a briefing or the next payment run.",
    "monitorAgents": [
      {
        "name": "Figure Drift",
        "desc": "The same measure disagrees across reports"
      },
      {
        "name": "Feed Health",
        "desc": "A failed or late feed behind a reported figure"
      },
      {
        "name": "Duplicate Payments",
        "desc": "Same vendor, amount, and invoice paid through two routes"
      },
      {
        "name": "Plan Variance",
        "desc": "A tax type moving away from the revenue estimate"
      },
      {
        "name": "Timing Shift",
        "desc": "Payments landing in a different period than planned"
      }
    ],
    "gapText": "A figure that moved for the wrong reason is found when someone questions it in a meeting.",
    "withText": "The figure that moved, the reason, and the owner, before the briefing.",
    "predictiveAI": [
      {
        "name": "Variance Scoring",
        "desc": "Scores each measure against its plan and its own history"
      },
      {
        "name": "Noise Reduction",
        "desc": "Separates timing shifts from real movement"
      },
      {
        "name": "Priority Ranking",
        "desc": "Ranks by revenue impact and the next reporting deadline"
      }
    ],
    "responsibleAI": [
      "IRS Publication 1075 Controls",
      "Audit-Ready Reporting",
      "Full Signal Audit Trail",
      "Explainable Variance Reasoning"
    ]
  },
  "action": {
    "targetsLabel": "EXECUTION TARGETS",
    "primaryTargets": [
      "Executive Dashboard",
      "Division Briefings",
      "COMStat",
      "Published Figures Register"
    ],
    "secondaryTargets": [
      "Audit Log",
      "Briefing Export",
      "Division Owners",
      "Data Catalog"
    ],
    "deployedAt": "Radiant Solutions Lab",
    "deployedDesc": "One governed warehouse across legacy-era records and Tax Connect",
    "bodyText": "Publishes the reconciled figure to the executive dashboard, the division briefings, and COMStat once a person confirms it, and records who approved it and where it came from.",
    "gapText": "A corrected number is emailed around, and the old one keeps turning up in decks.",
    "withText": "One confirmed figure, everywhere it is reported, with its approver and source on the record."
  }
};
