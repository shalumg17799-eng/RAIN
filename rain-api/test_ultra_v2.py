"""Version 2 (care management) at /api/v4/ui2 and its write-backs at /api/v4/flow.

Checks that the payload has the Version 2 keys in the export's shapes, that the six contracts have the Version 2 steps
and none of the removed ones, that operator contract text and persona copy say "member", that constants.LINDA is a
superset and no key of today's payload is dropped, that the care plan's values come from its stored definition, and
that the flows the UI posts (hand-offs previsit and checkin7, visit, followup; each twice) change what the payload
shows and /flow/reset restores it. Needs rain_v4 with Version 2 applied (deploy/scripts/apply_ultra_v2.py); the
database checks are skipped otherwise. Every test that writes goes back through /flow/reset.
Run from rain-api/:  python -m pytest test_ultra_v2.py -q
"""
import json
import re
from pathlib import Path

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

import flow_v4
import metrics_personas_v4
import templating_v4
import ui2_v4
import ui_data_v4

app = FastAPI()
app.include_router(ui_data_v4.router, prefix="/api/v4/ui")
app.include_router(ui2_v4.router, prefix="/api/v4/ui2")
app.include_router(flow_v4.router, prefix="/api/v4/flow")
client = TestClient(app)

SEED = Path(__file__).resolve().parent / "seed"
EXPORT = json.loads((SEED / "ultra_v2_ui_export.json").read_text(encoding="utf-8"))["sections"]
OVERLAY = json.loads((SEED / "ultra_v2_overlay.json").read_text(encoding="utf-8"))
ADDITIONS = json.loads((SEED / "ultra_v2_target_additions.json").read_text(encoding="utf-8"))
OPERATORS = ("cmo", "cio", "chw", "access")
# Keys of today's payload that Version 2 removes on purpose (the target does not have them either).
REMOVED_BY_VERSION_2 = [r"^contracts\.cmo\.steps\.(cmo_coding|cmo_ctx_gap|cmo_ctx_segment)$",
                        r"^contracts\.cmo\.viz\.(v_coding|v_ctx_gap|v_ctx_segment)$", r"^datasets\.lv_top5\.rows\[\d+\]\.spend$"]
NEW_CONSTANTS = ("CEO_HANDOFF", "CLINICIAN", "CARE_PLAN", "FOLLOW_UP_READING")
NEW_DATASETS = ("ceo_handoff", "rising_300", "cm_call", "care_plan")
# Clinical or proper terms that may keep the word in operator text. None is needed today.
PATIENT_ALLOWED: tuple = ()


def _db_ready() -> bool:
    try:
        with ui_data_v4._conn() as conn, conn.cursor() as cur:
            cur.execute("SELECT count(*) FROM ui_v4.dataset WHERE client_id = %s", (ui2_v4.OVERLAY_CLIENT_ID,))
            rows = cur.fetchone()[0]
            cur.execute("SELECT to_regclass('synthetic.care_plan') IS NOT NULL AND to_regclass('synthetic.flow_event') IS NOT NULL")
            return rows > 0 and cur.fetchone()[0]
    except Exception:
        return False


def _flow_ready() -> bool:
    """The write-back flow needs to read its own log (synthetic.flow_event) with the role these tests connect as."""
    try:
        with flow_v4._conn() as conn, conn.cursor() as cur:
            cur.execute("SELECT count(*) FROM synthetic.flow_event")
            return True
    except Exception:
        return False


DB, FLOW = _db_ready(), _flow_ready()
needs_db = pytest.mark.skipif(not DB, reason="rain_v4 without Version 2: run deploy/scripts/apply_ultra_v2.py")
needs_flow = pytest.mark.skipif(not (DB and FLOW), reason="this database role cannot read synthetic.flow_event, so no write-back works: "
                                "run deploy/scripts/apply_ultra_v2.py --grant-flow-log, or the tests as PG_USER=postgres")


def data() -> dict:
    r = client.get("/api/v4/ui2/data", params={"clientId": "rain"})
    assert r.status_code == 200, r.text
    return r.json()


def sections() -> dict:
    return data()["sections"]


def post(action: str, body: dict | None = None, status: int = 200) -> dict:
    r = client.post(f"/api/v4/flow/{action}", json=body or {})
    assert r.status_code == status, r.text
    return r.json()


def ask(persona: str, text: str) -> dict:
    r = client.post("/api/v4/ui2/ask", json={"clientId": "rain", "personaId": persona, "input": text})
    assert r.status_code == 200, r.text
    return r.json()


def one(sql: str, args=()):
    with flow_v4._conn() as conn, conn.cursor() as cur:
        cur.execute(sql, args)
        return cur.fetchone()


def shape(v):
    """Keys and types without the values: what "the same shape" means."""
    if isinstance(v, dict):
        return {k: shape(x) for k, x in v.items()}
    if isinstance(v, list):
        return [shape(x) for x in v]
    return "number" if isinstance(v, (int, float)) and not isinstance(v, bool) else type(v).__name__


def strings(obj, path=""):
    if isinstance(obj, str):
        yield path, obj
    elif isinstance(obj, dict):
        for k, v in obj.items():
            yield from strings(v, f"{path}/{k}")
    elif isinstance(obj, list):
        for i, v in enumerate(obj):
            yield from strings(v, f"{path}/{i}")


def dropped_keys(base, payload, path="", out=None) -> list:
    """Every key `base` has and `payload` lacks (list items matched by position)."""
    out = [] if out is None else out
    if isinstance(base, dict) and isinstance(payload, dict):
        for k, v in base.items():
            if k not in payload:
                out.append(f"{path}.{k}".lstrip("."))
            else:
                dropped_keys(v, payload[k], f"{path}.{k}".lstrip("."), out)
    elif isinstance(base, list) and isinstance(payload, list):
        for i, (a, b) in enumerate(zip(base, payload)):
            dropped_keys(a, b, f"{path}[{i}]", out)
    return out


@pytest.fixture()
def clean():
    """The generated morning before and after. Without a usable flow log nothing can have been written."""
    if FLOW:
        client.post("/api/v4/flow/reset")
    yield
    if FLOW:
        client.post("/api/v4/flow/reset")


# ─── no database: the seed and the plan definition ──────────────────────────────────────────────────────────

def test_the_plan_definition_gives_the_exports_constants():
    d = OVERLAY["definition"]
    provider = {"provider_id": d["care_plan"][0]["provider_id"], "first_name": "Ana", "last_name": "Ruiz"}
    view = metrics_personas_v4.care_view(d["care_plan"][0], d["medication"][0], d["care_plan_reading"], "Dr. Ana Ruiz", provider)
    assert view["CARE_PLAN"] == EXPORT["constants"]["CARE_PLAN"]
    assert view["FOLLOW_UP_READING"] == EXPORT["constants"]["FOLLOW_UP_READING"]
    assert ui2_v4.clinician(view["CLINICIAN"], OVERLAY["sections"]["config"]["clinician"]) == EXPORT["constants"]["CLINICIAN"]
    # nothing has happened in a definition
    state = view["CARE_PLAN_STATE"]
    assert state["status"] == "draft" and not state["visitDone"] and state["readingsRecorded"] == 0
    # the gap closes on the first follow-up reading under 140/90, which is not the first reading
    first, closing = view["CARE_PLAN"]["followUp"][0], view["FOLLOW_UP_READING"]
    assert not metrics_personas_v4.under_goal(first["sys"], first["dia"]) and metrics_personas_v4.under_goal(closing["sys"], closing["dia"])


def test_the_definition_stores_no_event_and_invents_no_code():
    d = OVERLAY["definition"]
    assert set(d) == {"about", "medication", "care_plan", "care_plan_reading"}
    for row in d["medication"]:
        assert "rxnorm_code" not in row and not {"start_date", "end_date", "adherence_ratio"} & set(row)
    assert not {"status", "activated_at", "active_medication_id"} & set(d["care_plan"][0])
    assert all("recorded_reading_id" not in r for r in d["care_plan_reading"])


def test_templates_take_clinical_values_from_the_plan_not_from_text():
    patient = OVERLAY["sections"]["templates"]["contracts"]["patient"]["steps"]
    plan = EXPORT["constants"]["CARE_PLAN"]
    for key in ("pt_after", "pt_meds", "pt_followup"):
        for _path, text in strings({k: v for k, v in patient[key].items() if k.startswith("ai")}):
            rest = templating_v4.PLACEHOLDER.sub(" ", text)
            assert not re.search(rf"\b({plan['before']['mg']}|{plan['after']['mg']}) mg\b", rest), (key, rest)          # the doses
            assert not re.search(r"\b1[34]\d (over|sobre) \d\d\b", rest), (key, rest)                                    # the readings
            assert not re.search(r"Nov \d+|\d+ de nov", rest), (key, rest)                                                # the dates
    assert "constants.CARE_PLAN.after.mg" in patient["pt_after"]["ai"]["en"]
    assert "constants.FOLLOW_UP_READING.sys" in patient["pt_followup"]["ai"]["es"]


def test_new_template_filters():
    ctx = {"n": 2, "t": "After 5 PM"}
    assert templating_v4.render("a {{ n + 1 | ordinal }} goal, best {{ t | uncap }}", ctx) == "a third goal, best after 5 PM"
    assert templating_v4.render("{{ n + 20 | ordinal }}", ctx) == "22nd"


# ─── the payload ──────────────────────────────────────────────────────────────────────────────────────────

@needs_db
def test_payload_has_the_version_2_keys_in_the_exports_shapes(clean):
    body = data()
    s, c = body["sections"], body["sections"]["constants"]
    assert body["meta"]["database"]["uiClientId"] == "rain_ultra_v2"
    for key in NEW_CONSTANTS:
        assert shape(c[key]) == shape(EXPORT["constants"][key]), key
    for key in NEW_DATASETS:
        assert shape(s["datasets"][key]) == shape(EXPORT["datasets"][key]), key
    # every section and key of the export is served (the worklist is derived by the UI from campaignMembers)
    for name in ("constants", "records", "governance", "sources", "capabilities", "geo", "datasets", "contracts"):
        missing = set(EXPORT[name]) - set(s[name]) - {"teresaWorklist"}
        assert not missing, (name, missing)
    # nothing the backend served before is gone: the financial keys stay in the data, Version 2 does not show them
    assert {"GAP", "CODING", "PMPM_TREND", "PATIENTS", "TASKS", "SCOPES"} <= set(c)
    assert {"site_lowvalue", "pmpm_trend", "lg_visits", "lg_readings"} <= set(s["datasets"])
    assert c["LINDA"]["memberId"] == c["CARE_PLAN_STATE"]["memberId"] == "M-40107"
    assert list(c["PERSONAS"]) == ["cmo", "cio", "state", "chw", "access"] and c["PATIENT_PERSONA_ID"] == "rain_patient"
    assert "{{" not in json.dumps(s, ensure_ascii=False)


@needs_db
def test_care_plan_values_are_the_stored_definition(clean):
    c = sections()["constants"]
    plan, state = c["CARE_PLAN"], c["CARE_PLAN_STATE"]
    dose, schedule, drug = one("SELECT m.dose_mg, m.schedule, m.drug_name FROM synthetic.care_plan p JOIN synthetic.medication m "
                               "ON m.medication_id = p.medication_id WHERE p.care_plan_id = %s", (state["carePlanId"],))
    new_dose, days, checkin, lab = one("SELECT new_dose_mg, daily_reading_days, checkin_date, lab_date FROM synthetic.care_plan "
                                       "WHERE care_plan_id = %s", (state["carePlanId"],))
    assert (plan["drug"], plan["before"]["mg"], plan["before"]["when"]["en"]) == (drug, int(dose), schedule)
    assert (plan["after"]["mg"], plan["dailyReadingDays"]) == (int(new_dose), days)
    assert plan["checkIn"]["date"] == f"{checkin:%b} {checkin.day}" and plan["lab"]["date"] == f"{lab:%b} {lab.day}"
    with flow_v4._conn() as conn, conn.cursor() as cur:
        cur.execute("SELECT systolic, diastolic FROM synthetic.care_plan_reading WHERE care_plan_id = %s ORDER BY seq", (state["carePlanId"],))
        assert [(r["sys"], r["dia"]) for r in plan["followUp"]] == cur.fetchall()
    first, last = one("SELECT pr.first_name, pr.last_name FROM synthetic.care_plan p JOIN synthetic.provider pr ON pr.provider_id = p.provider_id "
                      "WHERE p.care_plan_id = %s", (state["carePlanId"],))
    assert c["CLINICIAN"]["name"] == f"Dr. {first} {last}" and c["CLINICIAN"]["shortEs"].endswith(last)
    # the CEO's message carries computed numbers
    k = c["CONTRACT"]
    assert f"{k['gateMet']} of {k['gateMeasures']} quality goals with {k['daysLeft']} days left" in c["CEO_HANDOFF"]["summary"]
    assert str(c["COHORT"]["topRanked"]) in c["CEO_HANDOFF"]["goals"][1]


@needs_db
def test_contracts_have_the_version_2_steps_and_none_of_the_removed(clean):
    s = sections()
    con = s["contracts"]
    assert set(con) == {"cmo", "cio", "state", "chw", "access", "patient"}
    for key in con:      # the same steps, visuals and hand-offs as the export, by id (jsonb does not keep the order of keys)
        assert set(con[key]["steps"]) == set(EXPORT["contracts"][key]["steps"]), key
        assert set(con[key]["viz"]) == set(EXPORT["contracts"][key]["viz"]), key
        assert [h["id"] for h in con[key]["handoffs"]] == [h["id"] for h in EXPORT["contracts"][key]["handoffs"]], key
        assert con[key]["workbenches"] == EXPORT["contracts"][key]["workbenches"], key
    cmo, chw, patient = con["cmo"], con["chw"], con["patient"]
    # CMO: opens on the CEO's hand-off; the rising-risk list; no financial content
    assert {"cmo_brief", "cmo_rising"} <= set(cmo["steps"])
    assert not {"cmo_coding", "cmo_ctx_gap", "cmo_ctx_segment"} & set(cmo["steps"])
    assert not {"v_coding", "v_ctx_gap", "v_ctx_segment"} & set(cmo["viz"])
    assert cmo["steps"]["cmo_brief"]["viz"][0] == "v_ceo_handoff" and cmo["viz"]["v_ceo_handoff"] == {"type": "stack", "props": {"dataset": "ceo_handoff"}}
    assert cmo["steps"]["cmo_approve"]["action"] == "approve:bp412,outreach300"
    assert [h["id"] for h in cmo["handoffs"]] == ["bp412", "outreach300"] and cmo["handoffs"][1]["count"] == s["constants"]["COHORT"]["topRanked"]
    kpis = {k["id"]: k for k in cmo["kpis"]}
    assert kpis["rising"]["label"] == "Rising-Risk Care Management" and "coding" not in kpis
    titles = [x["title"] for x in cmo["signals"]]
    assert "Care Management Hand-off from the CEO" in titles and not any("Coding" in t for t in titles)
    assert "valueInsights" not in [w["id"] for w in cmo["workbenches"]]
    assert not [t for _p, t in strings(cmo) if "$" in t]
    # CHW: the care-management steps and their actions
    assert {"chw_cm_call", "chw_previsit", "chw_careplan", "chw_checkin", "chw_before_visit"} <= set(chw["steps"])
    assert chw["steps"]["chw_previsit"]["action"] == "approve:previsit" and chw["steps"]["chw_checkin"]["action"] == "approve:checkin7"
    assert chw["steps"]["chw_careplan"]["untilVisit"] == chw["steps"]["chw_checkin"]["untilVisit"] == "chw_before_visit"
    assert chw["viz"]["v_cm_call"]["props"] == {"dataset": "cm_call"} and chw["viz"]["v_care_plan"]["props"] == {"dataset": "care_plan"}
    # Linda: English and Spanish, her medicines and the follow-up, the care plan hand-off
    assert {"pt_meds", "pt_followup", "pt_week", "pt_after", "pt_visit", "pt_next", "pt_refill"} <= set(patient["steps"])
    assert all(set(patient["steps"][k]["ai"]) == {"en", "es"} for k in ("pt_meds", "pt_followup", "pt_after"))
    plan, clin = s["constants"]["CARE_PLAN"], s["constants"]["CLINICIAN"]
    assert f"{plan['drug']} {plan['after']['mg']} mg {plan['after']['when']['en']}" in patient["steps"]["pt_after"]["ai"]["en"]
    assert clin["nameEs"] in patient["steps"]["pt_after"]["ai"]["es"]
    assert next(h for h in patient["handoffs"] if h["id"] == "c_plan")["title"] == f"Care plan from {clin['short']}"
    closing = s["constants"]["FOLLOW_UP_READING"]
    assert f"{closing['sys']} over {closing['dia']} home reading" in next(h for h in patient["handoffs"] if h["id"] == "c_gap")["detail"]


@needs_db
def test_operator_contract_text_says_member_not_patient(clean):
    s = sections()
    found = []
    for key in OPERATORS:
        for path, text in strings(s["contracts"][key]):
            rest = text
            for term in PATIENT_ALLOWED:
                rest = rest.replace(term, "")
            if re.search(r"patient", rest, re.I):
                found.append((key, path, text))
    assert not found, found
    # and in the tables those contracts draw
    for name in ("teresa_top5", "teresa_noreply", "reminders_unconfirmed", "reminders_r", "cm_call", "care_plan", "rising_300", "ceo_handoff"):
        assert not [t for _p, t in strings(s["datasets"][name]) if re.search(r"patient", t, re.I)], name
    assert "spend" not in json.dumps(s["datasets"]["lv_top5"])


@needs_db
def test_persona_copy_is_version_2_wording_with_computed_numbers(clean):
    s = sections()
    p, c = s["personas"], s["constants"]
    assert set(p) == {"cmo", "cio", "state", "chw", "access", "patient"}
    wanted = ADDITIONS["personas"]["set"]
    assert p["cmo"]["inputPlaceholder"] == wanted["cmo.inputPlaceholder"] and p["cmo"]["greetingSubtitle"] == wanted["cmo.greetingSubtitle"]
    assert [n["id"] for n in p["cmo"]["notifications"]] == ["rm-n0", "rm-n1", "rm-n2"]
    assert p["cmo"]["notifications"][0] == {
        "id": "rm-n0", "unread": True, "tone": "info", "at": c["CEO_HANDOFF"]["at"], "title": f"Contract review from {c['CEO_HANDOFF']['from']}",
        "detail": f"Goals for the care team: BP control and {c['COHORT']['topRanked']} rising-risk members."}
    assert p["cio"]["inputPlaceholder"] == wanted["cio.inputPlaceholder"]
    assert p["cio"]["notifications"][0]["detail"] == f"Frontier ZIPs ranked {c['MODEL']['frontierGapPct']}% lower than similar members in town."
    assert p["chw"]["inputPlaceholder"] == wanted["chw.inputPlaceholder"]
    assert p["chw"]["notifications"][0]["detail"] == (f"From Dr. Castellanos: {c['BP']['nearControl']} members, {c['CARE']['teresaTop']} "
                                                      "top priority at your sites.")
    assert p["access"]["identity"]["role"] == "Member Access Coordinator"
    assert p["access"]["notifications"][0]["title"] == f"{c['CARE']['brandonRReplies']} members replied R"
    assert p["patient"]["identity"]["role"] == "Rural member"
    # with the spec's numbers this is the wording the front-end side asked for
    spec = {"cmo.notifications[0].detail": ADDITIONS["personas"]["prepend"]["cmo.notifications"]["detail"], **wanted}
    mask = lambda t: re.sub(r"\d+", "#", t)      # noqa: E731
    assert mask(p["chw"]["notifications"][0]["detail"]) == mask(spec["chw.notifications[0].detail"])
    assert mask(p["access"]["notifications"][0]["title"]) == mask(spec["access.notifications[0].title"])
    assert mask(p["cmo"]["notifications"][0]["detail"]) == mask(spec["cmo.notifications[0].detail"])
    # the state persona's copy is the v0.4 copy; no operator copy says "patient"; nothing is left unrendered
    v4 = client.get("/api/v4/ui/data", params={"clientId": "rain"}).json()["sections"]["personas"]
    assert p["state"] == v4["state"]
    assert not [(k, t) for k in OPERATORS for _path, t in strings(p[k]) if re.search(r"patient", t, re.I)]
    assert "{{" not in json.dumps(p, ensure_ascii=False)
    # the conversation's context carries the same identity
    ctx = client.get("/api/v4/ui2/context", params={"clientId": "rain", "personaId": "rain_access"}).json()
    assert ctx["persona"]["role"] == "Member Access Coordinator"
    assert {x["id"]: x["role"] for x in ctx["personas"]}["rain_patient"] == "Rural member"


@needs_db
def test_linda_is_a_superset_and_no_key_of_todays_payload_is_dropped(clean):
    s = sections()
    linda, spec = s["constants"]["LINDA"], EXPORT["constants"]["LINDA"]
    assert set(spec) <= set(linda) and set(spec["visit"]) <= set(linda["visit"])                # the Version 2 shape
    assert linda["memberId"] == "M-40107" and linda["visit"]["esDay"] and linda["visit"]["esDate"]   # what the backend already served
    assert linda["visit"]["es"].startswith(f"el {linda['visit']['esDay']} {linda['visit']['esDate']}")
    for path in ADDITIONS["linda"]["present"]:
        node = linda
        for part in path.split("."):
            assert part in node, path
            node = node[part]
    assert set(ADDITIONS["constantsPresent"]) <= set(s["constants"])
    # today's payload is the previous overlay (client_id rain_ui2, still stored) on the same data
    extra: dict = {}
    with ui_data_v4._conn() as conn, conn.cursor() as cur:
        cur.execute("SELECT section, key, payload FROM ui_v4.dataset WHERE client_id = %s", (ui2_v4.PREVIOUS_OVERLAY_CLIENT_ID,))
        for section, key, payload in cur.fetchall():
            extra.setdefault(section, {})[key] = payload
    if not extra:
        pytest.skip("the previous UI's rain_ui2 rows are not loaded")
    v4 = client.get("/api/v4/ui/data", params={"clientId": "rain"}).json()["sections"]
    today = json.loads(json.dumps(ui2_v4.apply_overlay(v4, extra)[0], default=str))
    gone = dropped_keys(today, s)
    unexplained = [k for k in gone if not any(re.search(pattern, k) for pattern in REMOVED_BY_VERSION_2)]
    assert not unexplained, unexplained
    assert len(gone) == 11, gone      # three CMO steps, their three visuals, the spend of five low-value rows


@needs_db
def test_the_v04_ui_is_unchanged(clean):
    v4 = client.get("/api/v4/ui/data", params={"clientId": "rain"}).json()["sections"]
    assert not set(NEW_CONSTANTS) & set(v4["constants"]) and "CARE_PLAN_STATE" not in v4["constants"]
    assert not set(NEW_DATASETS) & set(v4["datasets"])
    assert "cmo_coding" in v4["contracts"]["cmo"]["steps"] and "linda" in v4["contracts"]
    assert v4["datasets"]["teresa_top5"]["caption"] == "Your five patients closest to control"
    assert [c["key"] for c in v4["datasets"]["lv_top5"]["columns"]] == ["measure", "basis", "services", "spend"]


# ─── the write-backs ──────────────────────────────────────────────────────────────────────────────────────

@needs_flow
def test_care_plan_flows_change_the_payload_and_reset_restores_it(clean):
    before = sections()
    c0 = before["constants"]
    member, plan = c0["CARE_PLAN_STATE"]["memberId"], c0["CARE_PLAN"]
    assert c0["CARE_PLAN_STATE"]["status"] == "draft"
    assert ask("rain_chw", "Show Linda's care plan")["id"] == "chw_before_visit"      # the care plan waits for the visit
    # nothing of the plan can be logged before the visit
    post("handoff", {"handoffId": "checkin7"}, status=409)
    post("followup", {"memberId": member}, status=409)

    # Teresa sends the pre-visit summary to the clinician
    sent = post("handoff", {"handoffId": "previsit"})["result"]
    assert sent["status"] == "sent" and sent["to"] == c0["CLINICIAN"]["name"] and sent["member"] == member
    assert post("handoff", {"handoffId": "previsit"})["result"].get("alreadySent") is True
    assert sections()["constants"]["CARE_PLAN_STATE"]["previsitSent"] is True

    # the visit happened: the plan is active, the dose changed, the check-in is a task
    res = post("visit", {"memberId": member})
    assert res["ok"] and res["flow"] == "visit"
    visit = res["result"]
    assert visit["status"] == "active" and visit["medicine"]["toMg"] == plan["after"]["mg"] and visit["checkIn"]["task"]
    assert post("visit", {"memberId": member})["result"].get("alreadyActive") is True
    s = sections()
    state = s["constants"]["CARE_PLAN_STATE"]
    assert state["status"] == "active" and state["visitDone"] and state["medicine"]["mg"] == plan["after"]["mg"]
    assert state["medicine"]["when"] == plan["after"]["when"]
    assert s["constants"]["CARE_PLAN"] == plan                                                  # the definition itself does not move
    assert s["constants"]["CARE"]["teresaOpen"] == c0["CARE"]["teresaOpen"] + 1                # the check-in task is hers
    assert s["constants"]["CARE"]["controlled"] == c0["CARE"]["controlled"]                    # the visit does not close the gap
    steps = s["contracts"]["chw"]["steps"]
    assert "untilVisit" not in steps["chw_careplan"] and "untilVisit" not in steps["chw_checkin"]
    assert ask("rain_chw", "Show Linda's care plan")["id"] == "chw_careplan"
    active = s["datasets"]["care_plan"]["children"][0]
    assert active["type"] == "callout" and f"{plan['after']['mg']} mg" in active["props"]["body"]

    # the day-7 check-in: the task closes and that day's reading (not yet under the goal) is stored
    check = post("handoff", {"handoffId": "checkin7"})["result"]
    assert check["status"] == "logged" and check["task"] == visit["checkIn"]["task"]
    assert [r["bp"] for r in check["readings"]] == [f"{plan['followUp'][1]['sys']}/{plan['followUp'][1]['dia']}"]
    assert check["controlled"] is False and check["gapsClosed"] == []
    assert post("handoff", {"handoffId": "checkin7"})["result"].get("alreadyLogged") is True
    s = sections()
    assert s["constants"]["CARE_PLAN_STATE"]["checkInLogged"] and s["constants"]["CARE_PLAN_STATE"]["readingsRecorded"] == 1
    assert s["constants"]["CARE"]["teresaOpen"] == c0["CARE"]["teresaOpen"]
    assert s["constants"]["CARE"]["controlled"] == c0["CARE"]["controlled"]

    # two weeks later: the other readings are stored on their own dates; the first one under 140/90 closes the gap
    follow = post("followup", {"memberId": member})["result"]
    assert len(follow["readings"]) == len(plan["followUp"]) - 1 and follow["controlled"] and len(follow["gapsClosed"]) == 1
    closed_at, closed_by = one("SELECT closed_at, closed_by FROM synthetic.care_gap WHERE care_gap_id = %s", (follow["gapsClosed"][0],))
    assert f"{closed_at:%A}, {closed_at:%b} {closed_at.day}" == plan["closedOn"]["en"] and closed_by == "reading"
    s = sections()
    assert s["constants"]["CARE"]["controlled"] == c0["CARE"]["controlled"] + 1
    assert next(k for k in s["contracts"]["chw"]["kpis"] if k["id"] == "controlled")["value"] == str(c0["CARE"]["controlled"] + 1)
    state = s["constants"]["CARE_PLAN_STATE"]
    assert state["gapClosed"] and state["readingsRecorded"] == state["readingsPlanned"] == len(plan["followUp"])
    assert s["constants"]["LINDA"]["readingRecorded"] is True
    again = post("followup", {"memberId": member})["result"]
    assert again["alreadyRecorded"] is True and again["readings"] == []
    assert sections()["constants"]["CARE"]["controlled"] == c0["CARE"]["controlled"] + 1

    # reset: back to the definition, and the payload is what it was
    undone = client.post("/api/v4/flow/reset").json()
    assert undone["ok"] and undone["eventsUndone"] >= 6
    after = sections()
    for name in ("constants", "records", "datasets", "contracts", "governance"):
        assert after[name] == before[name], name
    assert one("SELECT status, activated_at, active_medication_id FROM synthetic.care_plan WHERE patient_id = %s", (member,)) == ("draft", None, None)
    assert one("SELECT count(recorded_reading_id) FROM synthetic.care_plan_reading")[0] == 0
    assert one("SELECT count(*) FROM synthetic.medication WHERE patient_id = %s AND end_date IS NOT NULL", (member,))[0] == 0


@needs_flow
def test_followup_without_the_checkin_stores_every_plan_reading(clean):
    before = sections()["constants"]
    member, plan = before["CARE_PLAN_STATE"]["memberId"], before["CARE_PLAN"]
    post("visit", {"memberId": member})
    follow = post("followup", {"memberId": member})["result"]
    assert [r["bp"] for r in follow["readings"]] == [f"{r['sys']}/{r['dia']}" for r in plan["followUp"]]
    assert [r["controlled"] for r in follow["readings"]] == [False, False, True] and len(follow["gapsClosed"]) == 1
    with flow_v4._conn() as conn, conn.cursor() as cur:      # each reading is a fact on its own date, for the cuff and the quality engine
        cur.execute("SELECT reading_time::date FROM synthetic.remote_bp_reading WHERE reading_id = ANY(%s) ORDER BY reading_time",
                    ([r["reading"] for r in follow["readings"]],))
        assert [d.isoformat() for (d,) in cur.fetchall()] == [r["date"] for r in follow["readings"]]
    assert sections()["constants"]["CARE"]["controlled"] == before["CARE"]["controlled"] + 1
    client.post("/api/v4/flow/reset")
    assert sections()["constants"]["CARE"] == before["CARE"]


@needs_flow
def test_existing_handoffs_and_bad_input(clean):
    assert post("handoff", {"handoffId": "bp412"})["result"]["status"] == "approved"
    top = post("handoff", {"handoffId": "outreach300"})["result"]
    assert top["handoff"] == "HO-TOP300" and top["status"] == "approved"
    post("visit", {"memberId": "NOPE"}, status=404)
    post("followup", {"memberId": "NOPE"}, status=404)
    post("visit", {}, status=422)
    other = one("SELECT patient_id FROM synthetic.patient WHERE patient_id <> 'M-40107' ORDER BY patient_id LIMIT 1")[0]
    post("visit", {"memberId": other}, status=404)      # a member without a care plan


@needs_flow
def test_previsit_does_not_need_the_visit_booked_and_every_handoff_can_be_posted_twice(clean):
    before = sections()
    member = before["constants"]["CARE_PLAN_STATE"]["memberId"]
    # her visit with the clinician is released (she moves to the mobile clinic): the summary is still sent, for the visit she has
    mobile = next((x for x in before["records"]["slots"] if x["mode"] == "Mobile clinic" and x.get("status") == "open"), None)
    if mobile:
        moved = post("book", {"memberId": member, "slotId": mobile["id"]})["result"]
    sent = post("handoff", {"handoffId": "previsit"})["result"]
    assert sent["status"] == "sent" and sent["to"] == before["constants"]["CLINICIAN"]["name"] and sent["summary"]
    if mobile:
        assert sent["appointment"] == moved["appointment"]
    again = post("handoff", {"handoffId": "previsit"})["result"]
    assert again["alreadySent"] is True and again["summary"] == sent["summary"]
    assert one("SELECT count(*) FROM synthetic.previsit_summary WHERE previsit_summary_id = %s", (sent["summary"],))[0] == 1
    assert one("SELECT status, member_count FROM synthetic.handoff WHERE handoff_id = %s", (f"HO-PREVISIT-{member}",)) == ("sent", 1)
    assert sections()["constants"]["CARE_PLAN_STATE"]["previsitSent"] is True
    # the other hand-offs the UI posts, each twice: no error, nothing counted twice
    assert post("handoff", {"handoffId": "bp412"})["result"]["status"] == post("handoff", {"handoffId": "bp412"})["result"]["status"] == "approved"
    first, second = post("handoff", {"handoffId": "outreach300"})["result"], post("handoff", {"handoffId": "outreach300"})["result"]
    assert first["tasksCreated"] == before["constants"]["COHORT"]["topRanked"] and second["tasksCreated"] == 0
    share, share2 = post("handoff", {"handoffId": "shareNetworks"})["result"], post("handoff", {"handoffId": "shareNetworks"})["result"]
    assert share == {"handoff": "shareNetworks", "status": "approved", "created": True}      # as it behaves today
    assert share2 == {"handoff": "shareNetworks", "status": "approved"}
    for note in ("note", "adt"):
        assert post("note", {"noteId": note})["ok"] and post("note", {"noteId": note})["ok"]
    client.post("/api/v4/flow/reset")
    after = sections()
    for name in ("constants", "records", "datasets", "contracts", "personas"):
        assert after[name] == before[name], name
    assert one("SELECT count(*) FROM synthetic.handoff WHERE handoff_id IN (%s, 'shareNetworks')", (f"HO-PREVISIT-{member}",))[0] == 0


@needs_flow
def test_a_goal_reading_and_the_followup_count_her_once(clean):
    before = sections()["constants"]
    member = before["CARE_PLAN_STATE"]["memberId"]
    sys_, dia = map(int, before["LINDA"]["reading"].split("/"))      # the reading the UI still posts: {memberId, systolic, diastolic, source}
    res = post("reading", {"memberId": member, "systolic": sys_, "diastolic": dia, "source": "home cuff"})["result"]
    assert res["controlled"] and res["gapsClosed"]
    assert sections()["constants"]["CARE"]["controlled"] == before["CARE"]["controlled"] + 1
    post("visit", {"memberId": member})
    post("visit", {"memberId": member})
    follow = post("followup", {"memberId": member})["result"]
    assert follow["controlled"] and follow["gapsClosed"] == []      # her gap was closed already
    post("followup", {"memberId": member})
    s = sections()["constants"]
    assert s["CARE"]["controlled"] == before["CARE"]["controlled"] + 1      # one member, counted once
    assert s["CARE"]["teresaOpen"] == before["CARE"]["teresaOpen"] + 1      # one check-in task, not two
    assert one("SELECT count(*) FROM synthetic.medication WHERE patient_id = %s", (member,))[0] == 3      # one new prescription, not two
    client.post("/api/v4/flow/reset")
    assert sections()["constants"]["CARE"] == before["CARE"]
