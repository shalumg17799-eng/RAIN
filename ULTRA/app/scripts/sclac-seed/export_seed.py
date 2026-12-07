"""
Export the SCLAC KPI data model workbook's seed tabs to the JSON the demo reads.

    python3 -I app/scripts/sclac-seed/export_seed.py ~/Downloads/SCLAC_CX_KPI_Data_Model_v1.xlsx

The workbook is the source of truth for every figure on screen (build spec,
acceptance criterion 1): nothing in src/data/sclac/_shared/seed is hand-typed.
Re-run this after any workbook revision; the seed tests then say whether the
scripted answers still hold.

What is deliberately NOT exported:
  - Data_Sources "Evidence" and KPI_Dictionary "Notes and evidence": they cite
    interview dates and the people who said things, which never belong in a demo.
  - Personal names in owner columns: an owner is shown as an office, not a person
    (OWNER_OVERRIDES below), so the registry reads correctly whoever presents it.

Needs openpyxl (`pip install openpyxl`).
"""

import json
import sys
from datetime import datetime
from pathlib import Path

import openpyxl

OUT = Path(__file__).resolve().parents[2] / "src" / "data" / "sclac" / "_shared" / "seed"

# Owning office as shown on screen. Only rows whose workbook text names a person.
OWNER_OVERRIDES = {
    "S01": "Strategy office (OCSI), via the polling vendor",
    "S02": "HR / Organizational Development",
    "S03": "Court Transformation Office",
    "S04": "Owner unknown; data likely with CTS",
    "S08": "CTS",
    "S09": "Research and data / Judicial Council",
    "S11": "CTS service desk",
    "S17": "EPMO",
    "S18": "Enterprise Risk Management",
    "S21": "CTS",
}


# Record counts on the Data Sources cards, for the sources the Court holds today.
# Illustrative system volumes (the banner covers them), anchored where a real
# figure exists: S17 is the 114 court-wide EPMO projects, S12 is about 5,000
# employees plus 580 judicial officers.
RECORD_COUNTS = {
    "S01": 1050, "S02": 3180, "S04": 1264, "S07": 41800, "S08": 186400,
    "S09": 432, "S10": 18600, "S11": 52400, "S12": 5580, "S13": 12900, "S14": 86200,
    "S16": 640, "S17": 114, "S18": 62, "S19": 140,
}

# Icon per source on the Data Sources screen (keys of its iconMap).
SOURCE_ICON = {
    "S01": "users", "S02": "users", "S04": "message-circle", "S05": "message-circle",
    "S06": "file-text", "S07": "users", "S08": "database", "S09": "database", "S10": "users",
    "S11": "cog", "S12": "users", "S13": "message-circle", "S14": "alert-triangle", "S15": "shield-check",
    "S16": "message-circle", "S17": "trending-up", "S18": "shield", "S19": "file-text", "S20": "headphones",
    "S21": "monitor", "S22": "route", "S23": "database", "S24": "cog", "S25": "users",
}


# ── Revisions after Beth's Oct 15 feedback ───────────────────────────────
# The workbook stays v1; these edits are applied on export so a re-export keeps
# them. Each one is a decision recorded in SCLAC-Beth-Feedback-Plan.md.

# The Idea Box leaves the demo (Jeff persona feedback, "Remove the Idea Box").
DROP_KPIS = {"K30", "K31"}
DROP_SOURCES = {"S03"}

PROVISIONAL_K05 = (
    "Provisional: a 2005 California self-help pilot found more than 80% knew what to do next "
    "after help at a center. It was measured after center help, not across all court touchpoints, "
    "so confirm it before using it court-wide."
)

KPI_REVISIONS = {
    "K03": {
        "definition": "Composite of three components, each shown on its own: ADA accommodation, language access and wayfinding.",
        "calculation": "Average of the three component scores on a 1 to 5 scale",
        "dataStatus": "Partial",
        "components": [
            {"name": "ADA accommodation", "source": "Access and Fairness survey (not yet run)", "status": "Not collected"},
            {"name": "Language access", "source": "Interpreter services scheduling records", "status": "Partial"},
            {"name": "Wayfinding", "source": "Accessibility and wayfinding assessment (baseline in progress)", "status": "Partial"},
        ],
    },
    "K05": {"benchmarkSource": PROVISIONAL_K05, "targetProvisional": True},
    "K11": {"dataStatus": "Exists", "grain": "Division; courthouse; month"},
    "K12": {"dataStatus": "Exists"},
    "K15": {"dataStatus": "Exists", "grain": "Division; courthouse; month"},
    "K19": {
        "definition": "Share of the information the Court gives the public (website, phone, counter and signage) that is correct and current.",
        "calculation": "Items found correct and current in a field audit / all items checked",
        "example": "In field observation, restroom signage contradicted itself and one room answered to five different service names.",
    },
    # Feedback-based KPIs: nothing systematic captures court user feedback today.
    "K32": {"sourceId": "S24"},
    "K33": {"sourceId": "S24"},
    "K34": {
        "sourceId": "S24",
        "dataStatus": "Not collected",
        "definition": "Count of court user feedback signals by coded theme. Channels are proposed: kiosk, a post-visit text survey and public reviews.",
    },
}

NEW_KPIS = [
    {
        "kpiId": "K40",
        "name": "Interpreter requests filled on time",
        "cxLayer": "Access and equity",
        "definition": "Share of interpreter requests filled by the time of the hearing or appointment.",
        "calculation": "Requests filled on time / all interpreter requests",
        "unit": "%",
        "betterWhen": "Higher",
        "grain": "Courthouse; language; month",
        "frequency": "Monthly",
        "target": None,
        "benchmarkSource": "Set after baseline",
        "sourceFramework": "Language access practice",
        "focusArea": "FA1",
        "secondaryFocusArea": None,
        "coreValue": "People Focused",
        "sourceId": "S13",
        "dataStatus": "Unknown",
        "familyLawBaseline": "Yes",
        "kri": "Language access compliance risk",
        "tier": "MVP",
    },
]

# The department that owns each source (the registry groups by it). Owners of
# individual systems are not known yet: they read "to be confirmed", under Mina.
SOURCE_DEPARTMENT = {
    "S01": "Strategy", "S02": "HR", "S04": "IT", "S05": "CX program", "S06": "EPMO", "S07": "Operations",
    "S08": "IT", "S09": "Judicial Council", "S10": "Operations", "S11": "IT", "S12": "HR", "S13": "Operations",
    "S14": "IT", "S15": "CX program", "S16": "CX program", "S17": "EPMO", "S18": "Strategy", "S19": "CX program",
    "S20": "Call centers", "S21": "IT", "S22": "Operations", "S23": "IT", "S24": "IT", "S25": "Judicial officers",
}

SOURCE_REVISIONS = {
    "S04": {"status": "Access needed", "owner": "IT controls the kiosk data; owner to be confirmed", "holds": "Feedback clicks and comments (exists, not shared)"},
    "S06": {"owner": "EPMO, once the survey launches"},
    "S08": {
        "name": "Division case management systems",
        "owner": "Each division; IT/CTS as data steward",
        "system": "Each division's case management system",
    },
    "S10": {"name": "Self-help queuing system", "status": "Exists", "system": "Self-help queuing system"},
    "S11": {
        "name": "IT Service Desk",
        "owner": "IT Service Desk",
        "system": "ServiceNow (workflow) and the call distribution system",
        "holds": "Calls per queue and agent, wait and handle time, incidents and requests",
    },
    "S15": {"feeds": ["K19"]},
    "S16": {"status": "Exists", "holds": "Public comments coded to themes (public commentary)"},
    # "KRI pairing" starts with K, so v1 read it as a KPI id.
    "S18": {"feeds": [], "feedsNote": "Risk indicator pairing"},
}

NEW_SOURCES = [
    {
        "sourceId": "S23", "name": "Court data warehouse", "owner": "IT controls access", "system": "Data warehouse",
        "holds": "Case system extracts and reporting tables", "grain": "Varies", "refresh": "Daily",
        "integrationPath": "Warehouse connector", "status": "Access needed", "feeds": [], "feedsNote": "Reporting layer",
    },
    {
        "sourceId": "S24", "name": "Feedback workflow (proposed)", "owner": "To be confirmed",
        "system": "ServiceNow (workflow), once court user feedback is collected",
        "holds": "Each feedback signal, its owner, review date and outcome", "grain": "Signal", "refresh": "Real time",
        "integrationPath": "ServiceNow API", "status": "Not collected", "feeds": ["K32", "K33", "K34"], "feedsNote": None,
    },
    {
        "sourceId": "S25", "name": "Judicial officer satisfaction survey (proposed)", "owner": "To be confirmed",
        "system": "Survey (not yet run); needs a liaison agreement", "holds": "Support from courtroom staff, technology, remote hearings",
        "grain": "Response", "refresh": "Annual", "integrationPath": "Survey export", "status": "Access needed",
        "feeds": [], "feedsNote": "Staff and judges voice",
    },
]


def apply_revisions(kpis, sources, values, scorecard):
    kpis = [dict(k, **KPI_REVISIONS.get(k["kpiId"], {})) for k in kpis if k["kpiId"] not in DROP_KPIS] + NEW_KPIS
    for k in kpis:
        k.setdefault("ownerRole", None)
    sources = [dict(s, **SOURCE_REVISIONS.get(s["sourceId"], {})) for s in sources if s["sourceId"] not in DROP_SOURCES] + NEW_SOURCES
    for s in sources:
        s["department"] = SOURCE_DEPARTMENT[s["sourceId"]]
    # A source feeds exactly the KPIs the revised dictionary assigns to it.
    by_source = {}
    for k in kpis:
        by_source.setdefault(k["sourceId"], []).append(k["kpiId"])
    for s in sources:
        if s["feedsNote"] is None:
            s["feeds"] = sorted(by_source.get(s["sourceId"], []))
    values = [v for v in values if v["kpiId"] not in DROP_KPIS]
    scorecard = [r for r in scorecard if r["kpiId"] not in DROP_KPIS]
    return kpis, sources, values, scorecard


def rows(wb, name):
    out = []
    for r in wb[name].iter_rows(values_only=True):
        if any(c is not None for c in r):
            out.append(r)
    return out


def num(v):
    if v is None or isinstance(v, str):
        return None
    return round(float(v), 6)


def month(v):
    return v.strftime("%Y-%m") if isinstance(v, datetime) else str(v)[:7]


def fa_code(v):
    return v.split(" ")[0] if v else None


def split_ids(v):
    if not v:
        return []
    return [s.strip() for s in str(v).split(",") if s.strip()]


def main(path):
    wb = openpyxl.load_workbook(path, data_only=True)
    OUT.mkdir(parents=True, exist_ok=True)

    # ── KPI dictionary (39 candidate KPIs) ──
    kd = rows(wb, "KPI_Dictionary")
    head = kd[0]
    assert head[0] == "KPI ID" and head[19] == "Demo tier", head
    kpis = []
    for r in kd[1:]:
        if not r[0]:
            continue
        kpis.append({
            "kpiId": r[0],
            "name": r[1],
            "cxLayer": r[2],
            "definition": r[3],
            "calculation": r[4],
            "unit": r[5],
            "betterWhen": r[6],
            "grain": r[7],
            "frequency": r[8],
            "target": num(r[9]),
            "benchmarkSource": r[10],
            "sourceFramework": r[11],
            "focusArea": fa_code(r[12]),
            "secondaryFocusArea": fa_code(r[13]),
            "coreValue": r[14],
            "sourceId": r[15],
            "dataStatus": r[16],
            "familyLawBaseline": r[17],
            "kri": r[18] if r[18] and r[18] != "None" else None,
            "tier": r[19],
        })

    # ── Data source registry (22) ──
    ds = rows(wb, "Data_Sources")
    assert ds[0][0] == "Source ID" and ds[0][8] == "Data status", ds[0]
    sources = []
    for r in ds[1:]:
        sources.append({
            "sourceId": r[0],
            "name": r[1],
            "owner": OWNER_OVERRIDES.get(r[0], r[2]),
            "system": r[3],
            "holds": r[4],
            "grain": r[5],
            "refresh": r[6],
            "integrationPath": r[7],
            "status": r[8],
            "feeds": split_ids(r[9]) if str(r[9]).startswith("K") else [],
            "feedsNote": None if str(r[9]).startswith("K") else r[9],
        })

    # ── Monthly KPI values (452 rows, 10 KPIs x 4 courthouses) ──
    kv = rows(wb, "Seed_KPI_Values")
    assert kv[0][0] == "KPI ID" and kv[0][5] == "Data flag", kv[0]
    values = []
    for r in kv[1:]:
        values.append({
            "kpiId": r[0],
            "period": month(r[1]),
            "courthouse": r[2],
            "value": num(r[3]),
            "n": int(r[4]) if r[4] is not None else None,
            "flag": r[5],
        })

    # ── Feedback signals (33) ──
    fb = rows(wb, "Seed_Feedback")
    assert fb[0][0] == "Signal ID" and fb[0][10] == "Loop status", fb[0]
    feedback = []
    for r in fb[1:]:
        feedback.append({
            "signalId": int(r[0]),
            "sourceId": r[1],
            "channel": r[2],
            "receivedAt": r[3].strftime("%Y-%m-%dT%H:%M"),
            "courthouse": r[4],
            "caseArea": r[5],
            "language": r[6],
            "theme": r[7],
            "sentiment": r[8],
            "text": r[9],
            "loopStatus": r[10],
            "flag": r[11],
        })

    # ── Strategic Plan: focus areas and core values ──
    sp = rows(wb, "Strategic_Plan")
    focus_areas, core_values, mode = [], [], None
    for r in sp:
        first = r[0] or ""
        if first == "Focus area":
            mode = "fa"
            continue
        if first == "Core values":
            mode = "cv"
            continue
        if first.startswith("CX objectives"):
            mode = None
            continue
        if mode == "fa" and first.startswith("FA"):
            code, _, name = first.partition(" ")
            focus_areas.append({
                "id": code,
                "name": name,
                "description": r[1],
                "kpisPrimary": r[2],
                "kpisSecondary": r[3],
                "mvpKpis": r[4],
            })
        elif mode == "cv" and first and r[1]:
            core_values.append({"name": first, "description": r[1], "kpis": r[2]})

    # ── Demo_Scorecard: the workbook's own roll-up, kept as the test oracle ──
    sc = rows(wb, "Demo_Scorecard")
    scorecard = []
    for r in sc:
        if r[0] and str(r[0]).startswith("K") and len(str(r[0])) == 3:
            scorecard.append({
                "kpiId": r[0],
                "name": r[1],
                "betterWhen": r[2],
                "baseline": num(r[3]),
                "latest": num(r[4]),
                "change": num(r[5]),
                "target": num(r[6]),
                "status": r[7],
                "direction": r[8],
            })

    kpis, sources, values, scorecard = apply_revisions(kpis, sources, values, scorecard)
    # Focus-area counts follow the revised dictionary.
    for fa in focus_areas:
        fa["kpisPrimary"] = sum(1 for k in kpis if k["focusArea"] == fa["id"])
        fa["mvpKpis"] = sum(1 for k in kpis if k["focusArea"] == fa["id"] and k["tier"] == "MVP")

    # ── The Data Sources screen's cards, in the platform's DataSource shape ──
    # Exists reads as connected; every other status keeps the registry's word.
    cards = []
    for s in sources:
        exists = s["status"] == "Exists"
        cadence = s["refresh"] or ""
        cards.append({
            "id": s["sourceId"],
            "name": f'{s["sourceId"]} {s["name"]}',
            "status": "connected" if exists else s["status"].lower(),
            "statusLabel": s["status"],
            "description": f'{s["holds"]}. {s["owner"] if s["owner"].startswith("Owner") else "Owner: " + s["owner"]}. {s["system"]}.',
            "icon": SOURCE_ICON.get(s["sourceId"], "database"),
            # Only sources the Court holds today carry a count.
            "recordCount": RECORD_COUNTS.get(s["sourceId"]) if s["status"] in ("Exists", "Partial") else None,
            "department": s["department"],
            "freshness": {"Exists": cadence, "Partial": f"{cadence}, partial"}.get(s["status"], s["status"]),
        })

    files = {
        "dataSources.json": cards,
        "kpiDictionary.json": kpis,
        "sources.json": sources,
        "kpiValues.json": values,
        "feedback.json": feedback,
        "strategicPlan.json": {"focusAreas": focus_areas, "coreValues": core_values},
        "demoScorecard.json": scorecard,
    }
    for name, data in files.items():
        (OUT.parent / name if name == "dataSources.json" else OUT / name).write_text(json.dumps(data, indent=1, ensure_ascii=False) + "\n")
        size = len(data) if isinstance(data, list) else {k: len(v) for k, v in data.items()}
        print(f"wrote {name}: {size}")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
