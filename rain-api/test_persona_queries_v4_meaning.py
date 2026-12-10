"""The persona query pack gives the right business answer, not only rows.

test_persona_queries_v4.py proves that every pack query runs and returns rows. That is not enough: four queries ran,
returned rows and answered wrongly (0 open slots at every site; a quality gap of -64.41 because a 0-1 rate was
subtracted from a percent target; two clinicians of another network as the top orderers of low-value care; 11.4%
social needs screening over all four networks). Here each of the four is run through persona_queries_v4 and its key
value is checked against

  (a) the figure the screens show for the same thing: ui_data_v4.load_sections, computed by metrics_v4, and
  (b) a small SQL written in this file, which goes through neither the pack nor metrics_v4.

  ACCESS-S1  open slots by site                 records.slots (status open)        upcoming slots with status 'open'
  CMO-S1     rate and gap to target, CMS165     constants.MEASURES, BP, CONTRACT   numerator / denominator and the target
  CMO-S4     who orders low back pain imaging   constants.LOCUMS                   LV01 findings ordered at our sites
  CIO-S5     social needs screening coverage    constants.MODEL, CONTRACT          screened members / members

The operator personas work in one network (metrics_v4.CONFIG "network"); the pack queries that aggregate over
members name it, and the first test keeps that name the same as the one the screens use.

Read-only. Needs the rain_v4 database with the UI templates loaded; the database checks are skipped without it.
Run from rain-api/:  python -m pytest test_persona_queries_v4_meaning.py -q
"""
import math
import re
from collections import Counter
from datetime import date, timedelta

import pytest

import metrics_v4
import persona_queries_v4 as pq
import ui_data_v4

NETWORK = metrics_v4.CONFIG["network"]
# The pack queries whose answer is an aggregate over one network's members.
NETWORK_SCOPED = ("CMO-S1", "CMO-S4", "CIO-S5")


def sql(statement: str, args=()) -> list[tuple]:
    """Rows of an independent statement, read-only, as the backend login."""
    with pq._conn() as conn, conn.cursor() as cur:
        cur.execute("SET TRANSACTION READ ONLY")
        cur.execute(statement, args)
        return cur.fetchall()


def _db_ready() -> bool:
    try:
        return sql("SELECT count(*) FROM synthetic.patient")[0][0] > 0 and \
            sql("SELECT count(*) FROM ui_v4.dataset WHERE client_id = 'rain' AND section = 'templates'")[0][0] > 0
    except Exception:
        return False


needs_db = pytest.mark.skipif(not _db_ready(), reason="rain_v4 synthetic data or ui_v4 templates not loaded")


def run(query_id: str) -> list[dict]:
    """The rows the backend returns for one pack query (GET /api/v4/queries/{id} and the chat run the same call)."""
    return pq.execute(pq._pack()[query_id])["rows"]


def half_up(x: float) -> int:
    return math.floor(x + 0.5)


@pytest.fixture(scope="module")
def ui() -> dict:
    """What the screens show: the computed constants and records, and the time frame they were computed for."""
    sections, overlay, _rows, _loaded_at = ui_data_v4.load_sections("rain")
    frame = overlay[0]
    return {"C": sections["constants"], "R": sections["records"],
            "as_of": date.fromisoformat(frame["asOf"]), "period_end": date.fromisoformat(frame["periodEnd"])}


# ─── no database: the pack file only ───────────────────────────────────────────────────────────────────────

@pytest.mark.parametrize("query_id", NETWORK_SCOPED)
def test_a_query_over_members_is_scoped_to_the_operators_network(query_id):
    statement = pq._pack()[query_id]["sql"]
    assert re.search(rf"\bnetwork_id\s*=\s*'{re.escape(NETWORK)}'", statement), \
        f"{query_id} is not limited to network {NETWORK!r} (metrics_v4.CONFIG): it would aggregate every network's members"


# ─── ACCESS-S1: open slots ─────────────────────────────────────────────────────────────────────────────────

@needs_db
def test_access_s1_counts_the_slots_that_are_open(ui):
    rows = run("ACCESS-S1")
    by_site = Counter()
    for r in rows:
        by_site[r["site_name"]] += r["open_slots"]
    by_site = {site: n for site, n in by_site.items() if n}
    # the screens: the slots the coordinator can offer (records.slots also carries the patient's own booked visit)
    on_screen = [s for s in ui["R"]["slots"] if s["status"] == "open"]
    assert sum(by_site.values()) == len(on_screen), f"ACCESS-S1 says {by_site}, the screens list {len(on_screen)} open slots"
    # independent: slots whose status is 'open', after the data's as-of day ("today" on the screens), by site
    independent = dict(sql("""SELECT cs.site_name, count(*) FROM synthetic.slot s
                              JOIN synthetic.schedule sc ON sc.schedule_id = s.schedule_id
                              JOIN synthetic.clinic_site cs ON cs.clinic_site_id = sc.clinic_site_id
                              WHERE s.status = 'open' AND s.slot_start::date > %s GROUP BY 1""", (ui["as_of"],)))
    assert by_site == independent
    # a site and mode with an open slot says when the first one is, and it is still to come
    for r in rows:
        assert (r["first_open_slot"] is not None) == (r["open_slots"] > 0), r
        assert r["first_open_slot"] is None or r["first_open_slot"].date() > ui["as_of"], r


# ─── CMO-S1: rate against target ───────────────────────────────────────────────────────────────────────────

@needs_db
def test_cmo_s1_rate_and_gap_are_our_networks_in_percent(ui):
    C = ui["C"]
    rows = {r["measure_code"]: r for r in run("CMO-S1")}
    on_screen = {m["id"]: m for m in C["MEASURES"]}
    assert set(rows) == set(on_screen)
    # the screens: each measure's current rate and target (whole percents), and which way is better
    for code, m in on_screen.items():
        r = rows[code]
        assert float(r["rate"]) == m["current"], f"{code}: rate {r['rate']}, the screens show {m['current']}%"
        assert float(r["target_rate"]) == m["target"], code
        ahead = (m["current"] - m["target"]) * (1 if m["higherIsBetter"] else -1)      # negative = short of the target
        assert float(r["gap_to_target"]) == ahead, f"{code}: gap {r['gap_to_target']}, the screens imply {ahead} points"
        assert r["lower_is_better"] == (not m["higherIsBetter"]), code
        assert r["target_met"] == (ahead >= 0), code
        assert metrics_v4.pct(r["patients_in_numerator"], r["patients_in_denominator"]) == m["current"], code
    assert sum(1 for r in rows.values() if r["gate_flag"] and r["target_met"]) == C["CONTRACT"]["gateMet"]
    # CMS165, blood pressure control: the campaign's measure
    bp = rows["CMS165"]
    assert bp["patients_in_denominator"] == C["BP"]["hypertensive"]
    assert -float(bp["gap_to_target"]) == C["BP"]["shortPts"]
    # independent: our network's members in the measure this year, and the stored target (a percent)
    den, num = sql("""SELECT count(*) FILTER (WHERE r.denominator_flag), count(*) FILTER (WHERE r.denominator_flag AND r.numerator_flag)
                      FROM synthetic.quality_measure_result r JOIN synthetic.patient p ON p.patient_id = r.patient_id
                      WHERE r.measure_code = 'CMS165' AND p.network_id = %s AND r.period_year = %s""", (NETWORK, ui["as_of"].year))[0]
    target = float(sql("SELECT target_rate FROM synthetic.quality_measure WHERE measure_code = 'CMS165'")[0][0])
    assert (bp["patients_in_numerator"], bp["patients_in_denominator"]) == (num, den)
    assert float(bp["rate"]) == half_up(100 * num / den)
    assert float(bp["gap_to_target"]) == half_up(100 * num / den) - target
    assert 1 < target <= 100 and 0 <= float(bp["rate"]) <= 100, "rate and target must both be percents"


# ─── CMO-S4: low back pain imaging by ordering provider ────────────────────────────────────────────────────

@needs_db
def test_cmo_s4_low_back_pain_imaging_is_led_by_the_locums_at_the_imaging_site(ui):
    rows = run("CMO-S4")
    # the screens: the imaging orders of each locum at the outlier site (constants.LOCUMS, in provider order)
    locums = ui["C"]["LOCUMS"]
    site_name, site_network = sql("SELECT site_name, grantee_id FROM synthetic.clinic_site WHERE clinic_site_id = %s",
                                  (metrics_v4.CONFIG["imaging_site"],))[0]
    assert site_network == NETWORK and locums
    top = rows[:len(locums)]
    assert all(r["locum_flag"] and r["site_name"] == site_name for r in top), \
        f"the top {len(locums)} should be the locums at {site_name}: {[(r['provider'], r['locum_flag'], r['site_name']) for r in top]}"
    assert sorted(r["low_value_findings"] for r in top) == sorted(x["orders"] for x in locums)
    # nobody on the list works for another network (a site belongs to a network through clinic_site.grantee_id)
    our_sites = {name for (name,) in sql("SELECT site_name FROM synthetic.clinic_site WHERE grantee_id = %s", (NETWORK,))}
    assert {r["site_name"] for r in rows} <= our_sites, sorted({r["site_name"] for r in rows} - our_sites)
    # independent: LV01 findings ordered at our sites, not classed necessary, in the 12 months to the claims-through
    # quarter end, by provider and site. The pack reaches the network through the member on the claim instead.
    start = (ui["period_end"] + timedelta(days=1)).replace(year=ui["period_end"].year - 1)
    independent = {(provider, site): (n, locum) for provider, site, locum, n in sql(
        """SELECT f.ordering_provider_id, cs.site_name, pr.locum_flag, count(*)
           FROM synthetic.low_value_finding f
           JOIN synthetic.provider pr ON pr.provider_id = f.ordering_provider_id
           JOIN synthetic.clinic_site cs ON cs.clinic_site_id = f.clinic_site_id
           WHERE cs.grantee_id = %s AND f.measure_id = 'LV01' AND f.classification <> 'necessary'
             AND f.service_date BETWEEN %s AND %s
           GROUP BY 1, 2, 3""", (NETWORK, start, ui["period_end"]))}
    for r in rows:
        assert independent.get((r["provider_id"], r["site_name"])) == (r["low_value_findings"], r["locum_flag"]), r
    counts = sorted((n for n, _locum in independent.values()), reverse=True)
    assert [r["low_value_findings"] for r in rows] == counts[:len(rows)], "the list is not the top of the ranking"


# ─── CIO-S5: social needs screening coverage ───────────────────────────────────────────────────────────────

@needs_db
def test_cio_s5_screening_coverage_is_our_networks(ui):
    C = ui["C"]
    (r,) = run("CIO-S5")
    # the screens: the network's members, and the share of them with a screening (a whole percent)
    assert r["attributed_members"] == C["CONTRACT"]["members"], \
        f"CIO-S5 counts {r['attributed_members']:,} members, the network has {C['CONTRACT']['members']:,}"
    assert metrics_v4.pct(r["screened"], r["attributed_members"]) == C["MODEL"]["socialScreenedPct"]
    # independent: our network's patients, and those of them with any screening
    members, screened = sql("""SELECT count(*), count(*) FILTER (WHERE EXISTS (SELECT 1 FROM synthetic.sdoh_screening s
                                                                              WHERE s.patient_id = p.patient_id))
                               FROM synthetic.patient p WHERE p.network_id = %s""", (NETWORK,))[0]
    assert (r["attributed_members"], r["screened"], r["missing_screening"]) == (members, screened, members - screened)
    assert abs(float(r["coverage_pct"]) - 100 * screened / members) <= 0.05
