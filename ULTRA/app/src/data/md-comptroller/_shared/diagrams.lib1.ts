/** Declarations split out of diagrams.ts to keep it under 400 lines; behaviour unchanged. */


/**
 * The capability diagrams' Comptroller content, per persona.
 *
 * The six shared diagrams (components/capabilities/*Diagram.jsx) each keep one
 * `isMdc` branch, which reads its content from here by persona: Stella's is
 * the v2 communications wording, moved here unchanged; Rhea's and Faye's are
 * the v3 warehouse wording. Vendor-agnostic: no platform is named.
 */
export type MdcDiagramKind = 'proactive' | 'converged' | 'friction' | 'predictive' | 'anomaly' | 'action';

// The diagrams read loose shapes (each kind has its own keys), so values stay untyped here.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type DiagramConfig = Record<string, any>;

export const COMMS: Record<MdcDiagramKind, DiagramConfig> = {
  "proactive": {
    "sourcesLabel": "COMMUNICATIONS DATA SOURCES",
    "primarySources": [
      "Case Study Repository",
      "Publishing Log",
      "Press Release Archive",
      "Program Metrics"
    ],
    "secondarySources": [
      "Slide Library",
      "Web & Email Engagement",
      "Review Queue",
      "Tax Calendar"
    ],
    "deployedAt": "Radiant Solutions Lab",
    "deployedDesc": "Multi-agent orchestration across agency content and data",
    "bodyText": "Your CMS reports what was published. This capability reads the case study repository against the publishing log, the press release archive, and the program metrics, surfacing the wins with no story yet, the figure that no longer reconciles, and the drafts that need a rewrite, before anyone asks.",
    "gapText": "Comms hears about a milestone in the hallway, days or weeks after it happens, and finds out a figure has gone stale only when someone quotes it back.",
    "withText": "One morning brief: three untold milestones, one figure that no longer matches, and two drafts flagged, each with the source behind it. Once a package is approved, new material arrives as drafts in the formats you chose.",
    "predictiveAI": [
      {
        "name": "Signal Correlation",
        "desc": "Matches milestones in the repository against what has actually been published, across every channel"
      },
      {
        "name": "Anomaly Scoring",
        "desc": "Scores how long a win has gone untold and how far a quoted figure has drifted from its system of record"
      },
      {
        "name": "Priority Ranking",
        "desc": "Ranks stories by taxpayer reach and timing, such as the run-up to filing season"
      }
    ],
    "responsibleAI": [
      "Data Observability",
      "Compliance & Regulation (plain language, Section 508, election-season rules)",
      "Role-Based Access Control",
      "Bias Removal"
    ]
  },
  "converged": {
    "sourcesLabel": "COMMUNICATIONS DATA SOURCES",
    "primarySources": [
      "Case Study Repository",
      "Press Release Archive",
      "Program Metrics",
      "Publishing Log"
    ],
    "secondarySources": [
      "Slide Library",
      "Web & Email Engagement",
      "Brand Templates",
      "Translation Service"
    ],
    "deployedAt": "Radiant Solutions Lab",
    "deployedDesc": "Multi-agent orchestration across agency content and data",
    "connectorDesc": "Headless CMS (JSON:API), program dashboards, release archive",
    "piiDesc": "Aggregates only: no individual taxpayer data is ever read",
    "bodyText": "Ask \"what are our biggest wins?\" and get a ranked, sourced answer drawn at once from the case study repository, the press release archive, and the program metrics, with each figure carrying its source and as-of date.",
    "gapText": "Facts live in program dashboards comms cannot query, so every question becomes an email to program and IT staff and a two-day wait.",
    "withText": "Plain-language questions answered across every source at once, in minutes, with the evidence attached."
  },
  "friction": {
    "sourcesLabel": "FIGURE SOURCES",
    "primarySources": [
      "Program Dashboards",
      "Case Study Record",
      "Press Release Archive",
      "Slide Library"
    ],
    "secondarySources": [
      "Agency Web Pages",
      "Legislative Decks",
      "Budget Hearing Materials",
      "Publishing Log"
    ],
    "deployedAt": "Radiant Solutions Lab",
    "deployedDesc": "Multi-agent orchestration across agency content and data",
    "bodyText": "Lays one figure side by side as every source states it, with its as-of date, and highlights the system of record. Figures quoted out of date or out of context are caught before they are republished, and one update to the record fixes every format drawn from it.",
    "adpSubtitle": "One view of every figure the agency quotes, wherever it is quoted",
    "ontologyDesc": "'Business accounts' means one count, from one system",
    "enrichmentDesc": "Adds as-of dates, owners, and the system of record",
    "gapText": "The same figure appears in a release, a deck, and a budget hearing with three different values, and settling which is right takes days of email.",
    "withText": "One authoritative figure, its source, and its date, and every asset inherits it.",
    "topLabel": "FIGURE TRUST",
    "topSubtitle": "One figure, every place it is quoted, reconciled to its source",
    "topCards": [
      {
        "name": "Figure Matching",
        "desc": "Finds every place a figure is quoted, in every format"
      },
      {
        "name": "Drift Scoring",
        "desc": "Scores how far each quote has drifted from the record"
      },
      {
        "name": "Source Mapping",
        "desc": "Links each quote to its system of record and as-of date"
      }
    ],
    "responsibleAI": [
      "Source Attribution on Every Figure",
      "Explainable Reconciliation",
      "Human Approval to Update",
      "Full Change Audit Trail"
    ]
  },
  "predictive": {
    "sourcesLabel": "ENGAGEMENT SOURCES",
    "primarySources": [
      "Web Analytics",
      "GovDelivery Engagement",
      "Social & Video Metrics",
      "Tax Calendar"
    ],
    "secondarySources": [
      "Publishing Log",
      "Case Study Repository",
      "Audience Sizes",
      "Past Filing Seasons"
    ],
    "deployedAt": "Radiant Solutions Lab",
    "deployedDesc": "Multi-agent orchestration across agency content and data",
    "bodyText": "Projects which story and which channel mix will reach the most taxpayers before filing season opens, from past seasonal traffic and email engagement, and shows its inputs so the recommendation can be checked rather than taken on trust.",
    "predCards": [
      {
        "name": "Reach Forecast",
        "desc": "Projected views and opens by story and by channel"
      },
      {
        "name": "Timing Model",
        "desc": "The weeks that matter before filing season opens"
      },
      {
        "name": "Audience Sizing",
        "desc": "Who each story reaches: every filer, or only people with a claim"
      }
    ],
    "signalSubtitle": "Publishing history extended with seasonal traffic, email engagement, and audience size",
    "existingCard": {
      "title": "Publishing Log (existing)",
      "desc": "What went live, where and when, across every channel"
    },
    "agenticCardDesc": "Extends publishing history with seasonal engagement and the tax calendar",
    "gapText": "Channels are chosen by habit, and nobody can say afterwards whether a story reached anyone.",
    "withText": "A ranked recommendation (which story, which channels, when) with the forecast inputs one click away."
  },
  "anomaly": {
    "sourcesLabel": "CONTENT SIGNAL SOURCES",
    "primarySources": [
      "Drafts in Review",
      "Agency Style Rules",
      "Plain-Language Rules",
      "Case Study Record"
    ],
    "secondarySources": [
      "Election-Season Rules",
      "Accessibility Checks",
      "Source Registry",
      "Translation Drafts"
    ],
    "deployedAt": "Radiant Solutions Lab",
    "deployedDesc": "Multi-agent orchestration across agency content and data",
    "bodyText": "Checks every draft before a person reviews it: sentences that center the officeholder, campaign language, claims with no source, reading level, and accessibility. Each flag comes with a rewrite that keeps the fact and puts the taxpayer first.",
    "monitorAgents": [
      {
        "name": "Officeholder Check",
        "desc": "Flags sentences that make the office the subject of credit"
      },
      {
        "name": "Campaign Language",
        "desc": "Blocks slogans, endorsements, calls to vote, and election references"
      },
      {
        "name": "Source Check",
        "desc": "Every figure and comparison must trace to a source with an as-of date"
      },
      {
        "name": "Plain Language",
        "desc": "Reading level at or below grade 8, short sentences, no unexplained jargon"
      },
      {
        "name": "Accessibility",
        "desc": "Section 508: alt text, captions, heading order, link text, and contrast"
      }
    ],
    "gapText": "In election season, every draft is read line by line for anything that could read as campaigning, and review takes days because no two reviewers apply the same rules.",
    "withText": "Every flag comes with a suggested rewrite, before review, against one written set of rules, so the human review clears in hours.",
    "predictiveAI": [
      {
        "name": "Draft Scoring",
        "desc": "Scores each sentence against the written content rules"
      },
      {
        "name": "Noise Reduction",
        "desc": "Flags only what a reviewer would change, with the rule it breaks"
      },
      {
        "name": "Priority Ranking",
        "desc": "Ranks flags by how far a piece would travel if published"
      }
    ],
    "responsibleAI": [
      "Officeholder and Campaign Guardrails",
      "Plain Language and Section 508",
      "Full Flag Audit Trail",
      "Explainable Rewrites"
    ]
  },
  "action": {
    "targetsLabel": "CONTENT EXECUTION TARGETS",
    "primaryTargets": [
      "Review Queue (drafts only)",
      "Brand Templates",
      "Translation Service",
      "Case Study Record"
    ],
    "secondaryTargets": [
      "Video Storyboard",
      "Slide Deck",
      "Legislator One-Pager",
      "Web Article"
    ],
    "deployedAt": "Radiant Solutions Lab",
    "deployedDesc": "Multi-agent orchestration across agency content and data",
    "bodyText": "Generates the full package from one record (a 60-second video, a slide deck, a legislator one-pager, and a web article, in English and Spanish) and routes every piece into the review queue as a draft assigned to a person. Nothing publishes on its own.",
    "gapText": "Every format is written from scratch in a separate document, so a correction in one never reaches the others, and a week passes between the facts and the first channel.",
    "withText": "Four formats in two languages from one sourced record, in minutes, each waiting for a person to approve it."
  }
};
