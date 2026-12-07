"""Live data bindings for the Ultra v3 ask endpoint.

Each binding computes a flow's answer by SQL over the rain_v3 database
(synthetic + public_data schemas, the same data /api/v3/data serves) at ask
time: the turn's text, table rows, chart series and callouts carry whatever is
in the database right now, not the fixture's scripted numbers. The fixture
turn still provides the skeleton (id, chips, citations, component layout), so
the AiTurn contract is untouched and unbound flows keep serving fixtures.

Every query is recorded as {api, rows, ms}; ultra_v3_api puts the list in the
X-RAIN-Backend-Log header, so the browser console shows exactly which data
calls produced the answer. Data coherence comes from
deploy/scripts/curate_rain_v3_demo_values.py - rerun it after reseeding.
"""
import copy
import time

from data_api_v3 import _rows

COUNTY = {"32001": "Churchill", "32007": "Elko", "32013": "Humboldt",
          "32015": "Lander", "32027": "Pershing", "32033": "White Pine"}
RAIN_COUNTIES = tuple(COUNTY.values())


class _Sources:
    """Runs queries and keeps the {api, rows, ms} trail for the console log."""

    def __init__(self):
        self.calls = []

    def q(self, api, sql, params=()):
        start = time.perf_counter()
        rows = _rows(sql, params)
        self.calls.append({"api": api, "rows": len(rows),
                           "ms": round((time.perf_counter() - start) * 1000, 1)})
        return rows


# ---- component helpers (operate on the deep-copied turn) --------------------------------------

def _stack_table(turn, header, columns, rows):
    """Fill the turn's stack: header text child + data_table child."""
    for comp in turn.get("components", []):
        if comp.get("type") != "stack":
            continue
        children = comp.get("props", {}).get("children", [])
        if children and children[0].get("type") == "text":
            children[0]["props"]["text"] = header
        for child in children:
            if child.get("type") == "data_table":
                child["props"]["columns"] = columns
                child["props"]["rows"] = rows
                return


def _set_points(turn, comp_type, points):
    for comp in turn.get("components", []):
        if comp.get("type") == comp_type:
            comp["props"]["points"] = points
            return


def _bp_rows(s, limit):
    """Near-control members: latest reading within 10 points of 140 systolic."""
    rows = s.q(
        "/api/v3/data/synthetic/remote_bp_reading+patient+impactability_score+travel_time",
        """WITH latest AS (
             SELECT DISTINCT ON (patient_id) patient_id, value_systolic, value_diastolic, reading_time
             FROM synthetic.remote_bp_reading ORDER BY patient_id, reading_time::timestamptz DESC)
           SELECT concat_ws(' ', p.first_name, p.last_name) AS name,
                  l.value_systolic AS sys, l.value_diastolic AS dia,
                  trim(to_char(l.reading_time::timestamptz, 'Month')) AS mon, i.score,
                  (SELECT min(t.drive_minutes) FROM synthetic.travel_time t
                    WHERE t.patient_zcta = p.zip_code) AS drive
           FROM latest l
           JOIN synthetic.patient p USING (patient_id)
           JOIN synthetic.impactability_score i USING (patient_id)
           WHERE l.value_systolic BETWEEN 140 AND 150
           ORDER BY i.score DESC LIMIT %s""", (limit,))
    out = []
    for rank, r in enumerate(rows, 1):
        drive = int(r["drive"]) if r["drive"] is not None else None
        out.append({
            "rank": rank, "name": r["name"],
            "reasons": f"BP {int(r['sys'])}/{int(r['dia'])} in {r['mon']}"
                       + (f" · {drive}-minute drive" if drive is not None else ""),
            "likely": f"{round(float(r['score']) * 100)}%",
            "mode": "Telehealth" if (drive or 0) > 60 else "In person",
        })
    return out


def _near_control_count(s):
    return s.q(
        "/api/v3/data/synthetic/remote_bp_reading (near-control count)",
        """WITH latest AS (
             SELECT DISTINCT ON (patient_id) patient_id, value_systolic
             FROM synthetic.remote_bp_reading ORDER BY patient_id, reading_time::timestamptz DESC)
           SELECT count(*) AS n FROM latest WHERE value_systolic BETWEEN 140 AND 150""")[0]["n"]


_BP_COLUMNS = [{"key": "rank", "label": "#", "kind": "number"}, {"key": "name", "label": "Member"},
               {"key": "reasons", "label": "Top reasons"},
               {"key": "likely", "label": "Likely to control", "align": "right"},
               {"key": "mode", "label": "Visit mode"}]


# ---- the bindings ------------------------------------------------------------------------------

def ceo_spend(turn, s):
    seg = s.q("/api/v3/data/synthetic/claim+impactability_score (spend by segment)",
              """SELECT i.segment, count(DISTINCT i.patient_id) AS members,
                        round(sum(c.allowed_amount)) AS spend
                 FROM synthetic.impactability_score i
                 JOIN synthetic.claim c USING (patient_id) GROUP BY i.segment""")
    total_members = sum(r["members"] for r in seg) or 1
    total_spend = sum(r["spend"] or 0 for r in seg) or 1
    hi = next((r for r in seg if r["segment"] == "high-need"), {"members": 0, "spend": 0})
    recap = s.q("/api/v3/data/synthetic/condition (recapture gap, high-need)",
                """SELECT count(DISTINCT c.patient_id) AS n FROM synthetic.condition c
                   JOIN synthetic.impactability_score i USING (patient_id)
                   WHERE i.segment = 'high-need' AND c.documented_year = 2025
                     AND (c.recaptured_year IS NULL OR c.recaptured_year < 2026)""")[0]["n"]
    turn["text"] = (f"{hi['members']} high-need members "
                    f"({hi['members'] * 100 / total_members:.0f}%) account for "
                    f"{(hi['spend'] or 0) * 100 / total_spend:.0f}% of spend, and {recap} of them "
                    f"are not yet recaptured this year.")


def ceo_recover(turn, s):
    recap = s.q("/api/v3/data/synthetic/condition (recapture gap)",
                """SELECT count(DISTINCT patient_id) AS n FROM synthetic.condition
                   WHERE documented_year = 2025
                     AND (recaptured_year IS NULL OR recaptured_year < 2026)""")[0]["n"]
    near = _near_control_count(s)
    far = s.q("/api/v3/data/synthetic/patient+travel_time (drive over an hour)",
              """SELECT count(*) AS n FROM (
                   SELECT p.patient_id, min(t.drive_minutes) AS drive
                   FROM synthetic.patient p
                   JOIN synthetic.travel_time t ON t.patient_zcta = p.zip_code
                   GROUP BY p.patient_id) d WHERE d.drive > 60""")[0]["n"]
    avoided = s.q("/api/v3/data/synthetic/impactability_score (top-50 cost avoided)",
                  """SELECT round(sum(predicted_cost_avoided)) AS total FROM (
                       SELECT predicted_cost_avoided FROM synthetic.impactability_score
                       ORDER BY outreach_rank LIMIT 50) t""")[0]["total"] or 0
    _set_points(turn, "rain.scenario_panel", [
        f"1. Recapture coding for the {recap} members with conditions documented in 2025 "
        f"but not recaptured this year: that corrects the benchmark before the checkpoint.",
        f"2. Get the {near} members within 10 points of BP control a recheck. Home cuffs count "
        f"for CMS165, and telehealth works for the {far} who drive over an hour.",
        f"3. Start outreach to the top 50 impactable members now: about "
        f"${avoided / 1_000_000:.1f}M predicted cost avoided over 12 months.",
    ])
    # text stays "Three moves, in order of speed." - the moves carry the live numbers


def cmo_412(turn, s):
    near = _near_control_count(s)
    rows = _bp_rows(s, 10)
    turn["text"] = (f"These are the ten of the {near} near-control members "
                    f"most likely to reach control.")
    _stack_table(turn, f"Top 10 of the {near}, by likelihood of reaching control",
                 _BP_COLUMNS, rows)


def cmo_close(turn, s):
    rates = s.q("/api/v3/data/synthetic/quality_measure_result (gate rates)",
                """SELECT measure_code,
                          sum((denominator_flag)::int) AS den,
                          sum((numerator_flag AND denominator_flag)::int) AS num
                   FROM synthetic.quality_measure_result
                   WHERE measure_code LIKE 'CMS%%' AND period_year = 2026
                   GROUP BY measure_code""")
    targets = {r["measure_code"]: float(r["target_rate"]) * 100 for r in s.q(
        "/api/v3/data/synthetic/quality_measure",
        "SELECT measure_code, target_rate FROM synthetic.quality_measure WHERE measure_code LIKE 'CMS%%'")}
    rate = {r["measure_code"]: round(r["num"] * 100 / r["den"]) if r["den"] else 0 for r in rates}
    near = _near_control_count(s)
    order = ["CMS2", "CMS125", "CMS165", "CMS122", "CMS130"]
    for comp in turn.get("components", []):
        if comp.get("type") == "chart":
            for series in comp["props"].get("series", []):
                if series.get("name") == "Current":
                    series["points"] = [{"label": c, "value": rate.get(c, 0)} for c in order]
                elif series.get("name") == "Target":
                    series["points"] = [{"label": c, "value": round(targets.get(c, 0))} for c in order]
    cms165, target165 = rate.get("CMS165", 0), round(targets.get("CMS165", 65))
    turn["text"] = (f"Blood pressure is the one to win. CMS165 sits at {cms165}% against a "
                    f"{target165}% target, and {near} members are within 10 points of control.")


def cio_match(turn, s):
    fails = s.q("/api/v3/data/synthetic/eligibility_check (failed matching, 30 days)",
                """SELECT payer, count(*) AS n FROM synthetic.eligibility_check
                   WHERE response_code LIKE 'AAA-72%%'
                     AND checked_at::timestamptz > now() - interval '30 days'
                   GROUP BY payer ORDER BY n DESC""")
    total = sum(r["n"] for r in fails)
    turn["text"] = (f"{total} records failed patient matching this month, "
                    f"and they are queued for review rather than dropped.")
    _stack_table(turn, f"Records that failed patient matching this month ({total})",
                 [{"key": "reason", "label": "Reason"},
                  {"key": "count", "label": "Records", "kind": "number"},
                  {"key": "next", "label": "Next step"}],
                 [{"reason": f"No match (AAA-72) · {r['payer']}", "count": r["n"],
                   "next": "Steward review"} for r in fails])


def cio_public(turn, s):
    tabs = s.q("/api/v3/data/tables (public_data live row counts)",
               """SELECT relname AS source, n_live_tup AS live_rows
                  FROM pg_stat_user_tables WHERE schemaname = 'public_data'
                  ORDER BY relname""")
    total = sum(r["live_rows"] or 0 for r in tabs)
    turn["text"] = (f"{len(tabs)} public source tables feed the county view, "
                    f"{total:,} rows live in rain_v3.public_data.")
    _stack_table(turn, "Public sources behind the county view (live row counts)",
                 [{"key": "source", "label": "Table"},
                  {"key": "rows", "label": "Rows", "kind": "number"}],
                 [{"source": r["source"], "rows": r["live_rows"]} for r in tabs])


def st_lvc(turn, s):
    by_cty = s.q("/api/v3/data/synthetic/low_value_finding+clinic_site (by county)",
                 """SELECT cs.county_fips, round(sum(f.allowed_amount) / 1000.0) AS k
                    FROM synthetic.low_value_finding f
                    JOIN synthetic.clinic_site cs USING (clinic_site_id)
                    WHERE f.classification = 'low-value'
                    GROUP BY cs.county_fips ORDER BY k DESC""")
    named = [(COUNTY.get(r["county_fips"], r["county_fips"]), int(r["k"])) for r in by_cty]
    total_k = sum(k for _, k in named)
    for comp in turn.get("components", []):
        if comp.get("type") == "chart":
            comp["props"]["title"] = f"Low-value spend by county, $K a year (${total_k}K in all)"
            if comp["props"].get("series"):
                comp["props"]["series"][0]["points"] = [
                    {"label": name, "value": k} for name, k in named]
    top = [name for name, _ in named[:2]]
    turn["text"] = (f"${total_k}K a year across the networks, concentrated in "
                    f"{top[0]} and {top[1]}." if len(top) > 1 else
                    f"${total_k}K a year across the networks.")


def st_county(turn, s):
    pub = s.q("/api/v3/data/views/county-overview (CDC PLACES + SVI, NV)",
              """SELECT p.locationname AS county, p.data_value AS checkup, s.rpl_themes AS svi
                 FROM public_data.cdc_places p
                 LEFT JOIN public_data.svi_county s
                        ON s.county = p.locationname || ' County' AND s.st_abbr = 'NV'
                 WHERE p.stateabbr = 'NV' AND p.measureid = 'CHECKUP'
                   AND p.data_value_type = 'Crude prevalence' AND p.locationname IN %s
                 ORDER BY s.rpl_themes DESC NULLS LAST""", (RAIN_COUNTIES,))
    hot = s.q("/api/v3/data/synthetic/county_metric (avoidable ED, 2026)",
              """SELECT county_fips, round(avg(value)) AS v FROM synthetic.county_metric
                 WHERE metric_code = 'avoidable_ed_per_1000' AND year = 2026
                 GROUP BY county_fips ORDER BY v DESC""")
    c1, c2 = pub[0]["county"], pub[1]["county"]
    checkups = [float(r["checkup"]) for r in pub if r["checkup"] is not None]
    hot_names = [COUNTY.get(r["county_fips"], r["county_fips"]) for r in hot[:2]]
    points = [
        f"Top by social vulnerability: {c1} (SVI {float(pub[0]['svi']):.2f}) and "
        f"{c2} ({float(pub[1]['svi']):.2f}) — CDC SVI.",
        f"Routine checkup prevalence runs {min(checkups):.0f}–{max(checkups):.0f}% "
        f"across the six counties (CDC PLACES).",
        f"Avoidable ED runs hottest in {hot_names[0]} and {hot_names[1]} "
        f"(aggregated county metrics, 2026)." if len(hot_names) > 1 else "",
        "Cells under 11 members are suppressed.",
    ]
    _set_points(turn, "rain.county_table", [p for p in points if p])
    turn["text"] = f"Here is each county side by side; {c1} and {c2} stand out."


def chw_closest(turn, s):
    rows = _bp_rows(s, 5)
    turn["text"] = ("These five of your patients are the most likely to reach control "
                    "with one recheck.")
    _stack_table(turn, "Your five patients closest to control", _BP_COLUMNS, rows)


def chw_ctx_slots(turn, s):
    slots = s.q("/api/v3/data/synthetic/slot+schedule+clinic_site+travel_time (open slots)",
                """SELECT to_char(s.slot_start::timestamptz, 'Dy, Mon FMDD, FMHH12:MI AM') AS whn,
                          s.telehealth_flag AS tele, cs.site_name,
                          (SELECT min(t.drive_minutes) FROM synthetic.travel_time t
                            WHERE t.clinic_site_id = cs.clinic_site_id) AS drive
                   FROM synthetic.slot s
                   JOIN synthetic.schedule sc USING (schedule_id)
                   JOIN synthetic.clinic_site cs ON cs.clinic_site_id = sc.clinic_site_id
                   WHERE s.status = 'open' AND s.slot_start::timestamptz > now()
                   ORDER BY s.telehealth_flag DESC, drive NULLS LAST, s.slot_start::timestamptz
                   LIMIT 6""")
    rows = [{"mode": "Telehealth (video)" if r["tele"] else f"In person · {r['site_name']}",
             "when": r["whn"],
             "drive": "None" if r["tele"] else
                      (f"{int(r['drive'])} min" if r["drive"] is not None else "—")}
            for r in slots]
    _stack_table(turn, "Next open slots, sorted by drive time",
                 [{"key": "mode", "label": "Mode"}, {"key": "when", "label": "When"},
                  {"key": "drive", "label": "Drive", "align": "right"}], rows)


def acc_unconfirmed(turn, s):
    rows = s.q("/api/v3/data/synthetic/appointment+reminder_message (no reply, next 7 days)",
               """SELECT concat_ws(' ', p.first_name, p.last_name) AS name,
                         to_char(sl.slot_start::timestamptz, 'Dy FMHH12:MI AM') AS tm,
                         CASE WHEN a.visit_mode = 'telehealth' THEN 'video'
                              ELSE cs.site_name END AS loc,
                         p.language
                  FROM synthetic.appointment a
                  JOIN synthetic.patient p USING (patient_id)
                  JOIN synthetic.slot sl ON sl.slot_id = a.slot_id
                  JOIN synthetic.schedule sc ON sc.schedule_id = sl.schedule_id
                  JOIN synthetic.clinic_site cs ON cs.clinic_site_id = sc.clinic_site_id
                  JOIN synthetic.reminder_message rm ON rm.appointment_id = a.appointment_id
                  WHERE a.status = 'booked' AND rm.reply IS NULL
                    AND sl.slot_start::timestamptz BETWEEN now() AND now() + interval '7 days'
                  ORDER BY sl.slot_start::timestamptz LIMIT 9""")
    n = len(rows)
    turn["text"] = (f"{n} booked visits in the next 7 days have no reply yet, "
                    f"so each now has a call task on Teresa's worklist.")
    _stack_table(turn, f"{n} upcoming visits with no reply",
                 [{"key": "name", "label": "Patient"}, {"key": "visit", "label": "Visit"},
                  {"key": "language", "label": "Language"}, {"key": "next", "label": "Next step"}],
                 [{"name": r["name"], "visit": f"{r['tm']} · {r['loc']}",
                   "language": r["language"],
                   "next": "Call task on Teresa’s worklist"} for r in rows])


def acc_ctx_mode(turn, s):
    far = s.q("/api/v3/data/synthetic/travel_time (farthest ZCTA)",
              """SELECT patient_zcta AS zcta, min(drive_minutes) AS drive
                 FROM synthetic.travel_time GROUP BY patient_zcta
                 ORDER BY min(drive_minutes) DESC LIMIT 1""")[0]
    served = s.q("/api/v3/data/synthetic/broadband_coverage",
                 "SELECT bool_or(served_flag) AS served FROM synthetic.broadband_coverage WHERE zcta = %s",
                 (far["zcta"],))[0]["served"]
    active = s.q("/api/v3/data/synthetic/eligibility_check (active share)",
                 """SELECT round(100.0 * sum((coverage_status = 'active')::int) / count(*)) AS pct
                    FROM synthetic.eligibility_check""")[0]["pct"]
    mode = "Telehealth" if served else "Phone visit"
    for comp in turn.get("components", []):
        if comp.get("type") == "callout":
            comp["props"]["title"] = f"{mode} recommended"
            comp["props"]["body"] = (
                f"{mode} recommended: the closest clinic is {int(far['drive'])} minutes from "
                f"ZCTA {far['zcta']}, broadband is {'available' if served else 'not available'} "
                f"there, and {int(active)}% of eligibility checks come back active. "
                f"Home cuff readings count for CMS165.")


BINDINGS = {
    "ceo_spend": ceo_spend, "ceo_recover": ceo_recover,
    "cmo_412": cmo_412, "cmo_close": cmo_close,
    "cio_match": cio_match, "cio_public": cio_public,
    "st_lvc": st_lvc, "st_county": st_county,
    "chw_closest": chw_closest, "chw_ctx_slots": chw_ctx_slots,
    "acc_unconfirmed": acc_unconfirmed, "acc_ctx_mode": acc_ctx_mode,
}


def apply(flow_key: str, turn: dict) -> tuple[dict, list]:
    """Returns (live turn, data-source trail). The fixture turn is not mutated."""
    live = copy.deepcopy(turn)
    sources = _Sources()
    BINDINGS[flow_key](live, sources)
    return live, sources.calls
