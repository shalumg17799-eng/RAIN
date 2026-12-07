/**
 * The capability diagrams' Comptroller content, per persona.
 *
 * The six shared diagrams (components/capabilities/*Diagram.jsx) each keep one
 * `isMdc` branch, which reads its content from here by persona: Stella's is
 * the v2 communications wording, moved here unchanged; Rhea's and Faye's are
 * the v3 warehouse wording. Vendor-agnostic: no platform is named.
 */

import { COMMS } from './diagrams.lib1';
import type { MdcDiagramKind, DiagramConfig } from './diagrams.lib1';
import { REVOPS } from './diagrams.lib2';
export type { MdcDiagramKind } from './diagrams.lib1';

const FRAUD: Record<MdcDiagramKind, DiagramConfig> = {
  "proactive": {
    "sourcesLabel": "FRAUD AND WAREHOUSE SOURCES",
    "primarySources": [
      "Adjudication Queue",
      "Fraud Vendor Scores",
      "Load Monitor",
      "Data-Match Feeds"
    ],
    "secondarySources": [
      "Triage Model",
      "Payment Data",
      "Device and Session Data",
      "Preparer Registry"
    ],
    "deployedAt": "Radiant Solutions Lab",
    "deployedDesc": "One governed warehouse across legacy-era records and Tax Connect",
    "bodyText": "Reads the adjudication queue, the vendor scores, and the load monitor together before the first case is opened, and leads with what needs a person first: a ring, a missed load, and the share of the queue that is likely legitimate.",
    "gapText": "Analysts start the day one return at a time, and a failed data-match load is found after refunds have gone out.",
    "withText": "One queue brief: the ring, the missed load already paused, and the low-risk share, each with its evidence.",
    "predictiveAI": [
      {
        "name": "Signal Correlation",
        "desc": "Links returns across bank accounts, devices, addresses, and preparers"
      },
      {
        "name": "Anomaly Scoring",
        "desc": "Scores clusters no single rule would flag, and feeds that arrive late or malformed"
      },
      {
        "name": "Priority Ranking",
        "desc": "Ranks by refunds at risk and how soon they would be released"
      }
    ],
    "responsibleAI": [
      "Data Observability",
      "Compliance & Regulation (IRS Publication 1075, masking, audit logging)",
      "Role-Based Access Control",
      "Bias Removal"
    ]
  },
  "converged": {
    "sourcesLabel": "FRAUD AND WAREHOUSE SOURCES",
    "primarySources": [
      "Return Data",
      "Payment Data",
      "Device and Session Data",
      "Preparer Registry"
    ],
    "secondarySources": [
      "Fraud Vendor Scores",
      "Data-Match Feeds",
      "Prior-Year Returns",
      "Case Management"
    ],
    "deployedAt": "Radiant Solutions Lab",
    "deployedDesc": "One governed warehouse across legacy-era records and Tax Connect",
    "connectorDesc": "Conformed layer: one taxpayer and one return across legacy-era records and Tax Connect",
    "piiDesc": "Identifiers masked by default; federal tax information visible only to cleared staff",
    "bodyText": "Ask for linked returns across every source at once, and get the cluster, the shared links, and the filing timeline in one answer.",
    "gapText": "Each system shows its own returns, so links that cross systems stay invisible.",
    "withText": "One search across returns, payments, devices, and preparers, with lineage on every field."
  },
  "friction": {
    "sourcesLabel": "WAREHOUSE HEALTH SOURCES",
    "primarySources": [
      "Load Monitor",
      "Data Catalog",
      "Lineage Metadata",
      "Data-Match Feeds"
    ],
    "secondarySources": [
      "Tax Connect Releases",
      "Access Policies",
      "Audit Log",
      "Quality Rules"
    ],
    "deployedAt": "Radiant Solutions Lab",
    "deployedDesc": "One governed warehouse across legacy-era records and Tax Connect",
    "bodyText": "Checks every feed for freshness and completeness, pauses the actions that depend on a failed load, and traces every score back through the warehouse layers to its sources, owners, and access tags.",
    "adpSubtitle": "Every table with its owner, its lineage, and its quality checks",
    "ontologyDesc": "One taxpayer and one return, whichever system filed it",
    "enrichmentDesc": "Adds owners, freshness, quality status, and access tags",
    "gapText": "A load fails over the weekend and nothing alerts anyone; a new Tax Connect release changes a column and a report breaks a week later.",
    "withText": "The failed load found and paused before refunds went out, and a score anyone can trace to its sources.",
    "topLabel": "DATA HEALTH",
    "topSubtitle": "Freshness, completeness, and lineage on every feed and table",
    "topCards": [
      {
        "name": "Feed Monitoring",
        "desc": "Checks every load for freshness, completeness, and contract"
      },
      {
        "name": "Dependency Holds",
        "desc": "Pauses the releases and reports that depend on a failed load"
      },
      {
        "name": "Lineage Mapping",
        "desc": "Traces every score and figure back to its sources"
      }
    ],
    "responsibleAI": [
      "IRS Publication 1075 Controls",
      "Role-Based Access and Masking",
      "Owners on Every Table",
      "Full Audit Logging"
    ]
  },
  "predictive": {
    "sourcesLabel": "TRIAGE SOURCES",
    "primarySources": [
      "Fraud Vendor Scores",
      "Adjudication History",
      "Prior-Year Returns",
      "Employer Withholding"
    ],
    "secondarySources": [
      "Bank Account History",
      "Return Data",
      "Data-Match Feeds",
      "Case Outcomes"
    ],
    "deployedAt": "Radiant Solutions Lab",
    "deployedDesc": "One governed warehouse across legacy-era records and Tax Connect",
    "bodyText": "Scores each flagged return as likely legitimate, standard, or high risk, shows the one reason it was flagged and what clears it, and routes likely-legitimate returns to a fast-review lane. A person confirms every release.",
    "predCards": [
      {
        "name": "Triage Score",
        "desc": "Likely legitimate, standard, or high risk"
      },
      {
        "name": "Reason Card",
        "desc": "Why it was flagged and what clears it"
      },
      {
        "name": "Hold-Time Forecast",
        "desc": "Days a legitimate refund waits, today and with the fast lane"
      }
    ],
    "signalSubtitle": "Vendor scores extended with prior-year and withholding matches",
    "existingCard": {
      "title": "Fraud Vendor Scores (existing)",
      "desc": "The detection vendor's score and rule hits per return"
    },
    "agenticCardDesc": "Extends vendor scores with adjudication outcomes and match history",
    "gapText": "About half of flagged returns turn out legitimate, and honest filers wait while analysts work the queue one return at a time.",
    "withText": "Three lanes with reasons, and legitimate refunds released days sooner, with a person deciding."
  },
  "anomaly": {
    "sourcesLabel": "LINK ANALYSIS SOURCES",
    "primarySources": [
      "Return Data",
      "Payment Data",
      "Device and Session Data",
      "Preparer Registry"
    ],
    "secondarySources": [
      "Address History",
      "Filing Timeline",
      "Fraud Vendor Scores",
      "Case Outcomes"
    ],
    "deployedAt": "Radiant Solutions Lab",
    "deployedDesc": "One governed warehouse across legacy-era records and Tax Connect",
    "bodyText": "Finds returns that share links no single rule sees, across Tax Connect returns and legacy-era accounts, and groups them into clusters with the evidence that ties them together.",
    "monitorAgents": [
      {
        "name": "Shared Accounts",
        "desc": "Refunds deposited to the same bank account"
      },
      {
        "name": "Shared Devices",
        "desc": "Returns filed from the same device fingerprint"
      },
      {
        "name": "Shared Preparer",
        "desc": "One preparer ID across unrelated filers"
      },
      {
        "name": "New Addresses",
        "desc": "Addresses with no filing history before this year"
      },
      {
        "name": "Filing Bursts",
        "desc": "Many linked returns in a short window"
      }
    ],
    "gapText": "Rings hide in links between returns, and one-at-a-time review clears each return on its own.",
    "withText": "The ring found in minutes, with every link it rests on, ready to hold and refer.",
    "predictiveAI": [
      {
        "name": "Cluster Scoring",
        "desc": "Scores linked returns by shared accounts, devices, and preparers"
      },
      {
        "name": "Noise Reduction",
        "desc": "Separates coincidence from coordinated filing"
      },
      {
        "name": "Risk Prioritization",
        "desc": "Ranks clusters by refunds at risk and release timing"
      }
    ],
    "responsibleAI": [
      "IRS Publication 1075 Controls",
      "Masked Identifiers by Default",
      "Full Signal Audit Trail",
      "Explainable Cluster Reasoning"
    ]
  },
  "action": {
    "targetsLabel": "EXECUTION TARGETS",
    "primaryTargets": [
      "Review Queue (drafts only)",
      "Case Management",
      "Analyst Assignments",
      "Executive Dashboard"
    ],
    "secondaryTargets": [
      "Referral Package",
      "Load Monitor Rerun",
      "Communications (aggregate only)",
      "Audit Log"
    ],
    "deployedAt": "Radiant Solutions Lab",
    "deployedDesc": "One governed warehouse across legacy-era records and Tax Connect",
    "bodyText": "Builds the referral package, assigns the fast-review lane, reruns a validated load, and shares the season's results with leadership and, in aggregate only, with Communications. Every step waits in review for a person.",
    "gapText": "Packaging a referral, splitting a lane, and rerunning a load are each a manual afternoon.",
    "withText": "The package built, the lane assigned, and the summary shared, each waiting for a person's sign-off."
  }
};

const BY_PERSONA: Record<string, Record<MdcDiagramKind, DiagramConfig>> = {
  md_comptroller_revops: REVOPS,
  md_comptroller_fraud: FRAUD,
  md_comptroller_comms: COMMS,
};

/** The diagram content for a Comptroller persona; Stella's for any other id. */
export function mdcDiagram(personaId: string, kind: MdcDiagramKind): DiagramConfig {
  return (BY_PERSONA[personaId] ?? COMMS)[kind];
}

/** All six diagrams' content for one Comptroller persona (the manifest's `capabilityDiagrams`). */
export function mdcCapabilityDiagrams(personaId: string): Record<MdcDiagramKind, DiagramConfig> {
  const kinds: MdcDiagramKind[] = ['proactive', 'converged', 'friction', 'predictive', 'anomaly', 'action'];
  return Object.fromEntries(kinds.map((k) => [k, mdcDiagram(personaId, k)])) as Record<MdcDiagramKind, DiagramConfig>;
}
