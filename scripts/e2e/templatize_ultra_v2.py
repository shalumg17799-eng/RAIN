"""Build the Version 2 (care management) seed for /api/v4/ui2: rain-api/seed/ultra_v2_overlay.json.

Reads (never modified)
  rain-api/seed/ultra_v2_ui_export.json        Version 2's own data, in the backend's section/key layout (UX spec numbers)
  rain-api/seed/ultra_v2_target_payload.json   the target payload (the context the templates must render against)
  rain-api/seed/rain_v4_ui_data.json           the v0.4 spec values the existing templates were made from
  rain-api/seed/rain_v4_ui_templates.json      the v0.4 contract templates (placeholders for every computed number)
  rain-api/seed/rain_v4_ui2_overlay.json       the previous UI's extras (patient contract template, visual overrides)
  rain-api/seed/ultra_v2_target_additions.json the front-end side's additions to the target (persona copy in Version 2 wording)

Writes  rain-api/seed/ultra_v2_overlay.json:
  sections.config        personas, Linda's configured facts, source wording, clinician wording, the CEO hand-off template
  sections.templates     the six Version 2 persona contracts (cmo, cio, state, chw, access, patient) as templates, and the
                         persona copy (identity, placeholder, subtitle, notifications) of cmo, cio, chw, access and the patient
  sections.capabilities  the Version 2 capability copy as templates
  definition             the care plan DEFINITION rows for rain_v4.synthetic (deploy/scripts/apply_ultra_v2.py loads them)

How a contract string becomes a template (first match wins):
  1. unchanged step: where the previous contract's template renders to the same text at the same place, it is kept as it is;
  2. a rule below (BY_PATH / BY_TEXT): Version 2 text with its numbers and illustrative clinical values as placeholders;
  3. the same text elsewhere in the previous contract of that persona keeps its template;
  4. text without any number is literal (the clinician's name still becomes a placeholder);
  anything else stops the script: every number is classified by a person, never guessed.

Checks before writing:
  - round trip: the templates rendered against the target payload equal the export's contracts, capabilities and CEO hand-off;
    the persona copy equals the target's with the additions applied (text; its numbers are the database's in the target file);
  - the plan definition reproduces the export's CARE_PLAN, FOLLOW_UP_READING and CLINICIAN (metrics_personas_v4.care_view);
  - every rule is used; digits left outside a placeholder in Version 2 text are listed with their reason.

Run (repo root):  python scripts/e2e/templatize_ultra_v2.py
"""
from __future__ import annotations

import copy
import json
import re
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
API = ROOT / "rain-api"
sys.path.insert(0, str(API))
import metrics_personas_v4 as mp  # noqa: E402
import templating_v4 as T  # noqa: E402
import ui2_v4  # noqa: E402

SEED = API / "seed"
OUT = SEED / "ultra_v2_overlay.json"
CLIENT_ID = "rain_ultra_v2"
PERSONAS = ("cmo", "cio", "state", "chw", "access", "patient")
MEMBER = "M-40107"                     # Linda Garcia, the patient persona (metrics_v4.CONFIG["linda"])
PLAN_ID = f"CP-{MEMBER}"
PRESCRIPTION = "MED-0002111"           # her blood pressure prescription, the row the plan changes
OTHER_MEDICINE = "MED-0002112"         # her second prescription (metformin in the story)
CLINICIAN_ID = "PRV-RUIZ"

NUMBER = re.compile(r"\d|\b(two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twice|third)\b", re.I)
IDENT = re.compile(r"[A-Za-z_][A-Za-z0-9_:,\-]*")       # outreach300, approve:bp412,outreach300, rising_300, v_2027

# ─── short names for the expressions the rules use ──────────────────────────────────────────────────────────
TOP = "{{ constants.COHORT.topRanked }}"
NEAR = "{{ constants.BP.nearControl }}"
TERESA = "{{ constants.CARE.teresaTop }}"
WIN_RATE = "{{ constants.SITES[id=winnemucca].imagingPct | pct }}"
NET_RATE = "{{ constants.LOW_VALUE.networkRatePct | pct }}"
UNMATCHED = "{{ constants.MODEL.unmatchedRecords }}"
V_DAY, V_DATE, V_TIME = "{{ constants.LINDA.visit.day }}", "{{ constants.LINDA.visit.date }}", "{{ constants.LINDA.visit.time }}"
V_ES, V_ES_DAY = "{{ constants.LINDA.visit.es }}", "{{ constants.LINDA.visit.esDay }}"
DRUG = "{{ constants.CARE_PLAN.drug }}"
MG0, WHEN0, WHEN0_ES = "{{ constants.CARE_PLAN.before.mg }}", "{{ constants.CARE_PLAN.before.when.en }}", "{{ constants.CARE_PLAN.before.when.es }}"
MG1, WHEN1, WHEN1_ES = "{{ constants.CARE_PLAN.after.mg }}", "{{ constants.CARE_PLAN.after.when.en }}", "{{ constants.CARE_PLAN.after.when.es }}"
WEEKS = "{{ constants.CARE_PLAN.dailyReadingDays / 7 | round | words }}"
CHECK_DAY, CHECK_DATE, CHECK_ES = "{{ constants.CARE_PLAN.checkIn.day }}", "{{ constants.CARE_PLAN.checkIn.date }}", "{{ constants.CARE_PLAN.checkIn.es }}"
CHECK_BP = "{{ constants.CARE_PLAN_STATE.checkIn.sys }} over {{ constants.CARE_PLAN_STATE.checkIn.dia }}"
CHECK_BP_ES = "{{ constants.CARE_PLAN_STATE.checkIn.sys }} sobre {{ constants.CARE_PLAN_STATE.checkIn.dia }}"
LAB = "{{ constants.CARE_PLAN.lab.where }} on {{ constants.CARE_PLAN.lab.day }}, {{ constants.CARE_PLAN.lab.date }}"
LAB_ES = "{{ constants.CARE_PLAN_STATE.lab.whereEs }} {{ constants.CARE_PLAN_STATE.lab.dateEs }}"
CLOSE_BP = "{{ constants.FOLLOW_UP_READING.sys }} over {{ constants.FOLLOW_UP_READING.dia }}"
CLOSE_BP_ES = "{{ constants.FOLLOW_UP_READING.sys }} sobre {{ constants.FOLLOW_UP_READING.dia }}"
GOAL = "{{ constants.LINDA.goal.sys }} over {{ constants.LINDA.goal.dia }}"
GOAL_ES = "{{ constants.LINDA.goal.sys }} sobre {{ constants.LINDA.goal.dia }}"
HOME = "{{ constants.LINDA.home.sys }} over {{ constants.LINDA.home.dia }}"
HOME_ES = "{{ constants.LINDA.home.sys }} sobre {{ constants.LINDA.home.dia }}"
URGENT = "{{ constants.LINDA.urgent.sys }} over {{ constants.LINDA.urgent.dia }}"
REFILL, ARRIVES = "{{ constants.LINDA.refill.drug }}", "{{ constants.LINDA.refill.arrives }}"

# ─── rules: Version 2 text -> template ──────────────────────────────────────────────────────────────────────
# Wording with the clinician's name is written as the spec has it; her name becomes a placeholder afterwards (NAMES).
BY_TEXT = {
    # CMO: the imaging signal without dollar amounts, and the CEO's second hand-off (the 300 rising-risk members)
    "Low back pain imaging at 27% of eligible visits since the April locum rotation; network 9%.":
        f"Low back pain imaging at {WIN_RATE} of eligible visits since the {{{{ constants.LOW_VALUE.rotationMonth }}}} locum rotation; network {NET_RATE}.",
    "27% · network 9%": f"{WIN_RATE} · network {NET_RATE}",
    "Gregory Haskins asked you to start care management for the 300 rising-risk members.":
        f"{{{{ constants.CEO_HANDOFF.from }}}} asked you to start care management for the {TOP} rising-risk members.",
    "300 members · new": f"{TOP} members · new",
    "Who are the 300 rising-risk members?": f"Who are the {TOP} rising-risk members?",
    "300 members": f"{TOP} members",
    "Gregory also asked you to start care management for the 300 rising-risk members.":
        f"Gregory also asked you to start care management for the {TOP} rising-risk members.",
    "Winnemucca orders this imaging at three times the network rate.":
        "Winnemucca orders this imaging at {{ constants.SITES[id=winnemucca].imagingPct / constants.LOW_VALUE.networkRatePct | round | words }} "
        "times the network rate.",
    "Approved: the 412-member BP campaign is on the care team's Worklist, with Teresa's 46 flagged as top priority this week, "
    "and the 300 rising-risk members are queued for care management after it.":
        f"Approved: the {NEAR}-member BP campaign is on the care team's Worklist, with Teresa's {TERESA} flagged as top priority this week, "
        f"and the {TOP} rising-risk members are queued for care management after it.",
    "Winnemucca has the highest low back pain imaging rate of the seven sites: 27% of eligible visits against 9% network-wide.":
        f"Winnemucca has the highest low back pain imaging rate of the {{{{ len(constants.SITES) | words }}}} sites: {WIN_RATE} of eligible visits "
        f"against {NET_RATE} network-wide.",
    "These are the 300 rising-risk members Gregory asked you to bring into care management, ranked by who can most improve.":
        f"These are the {TOP} rising-risk members Gregory asked you to bring into care management, ranked by who can most improve.",
    "Rising-risk care management (300) to the care team": f"Rising-risk care management ({TOP}) to the care team",
    "Top 300 rising-risk members, ranked, with reasons; worked after the BP campaign":
        f"Top {TOP} rising-risk members, ranked, with reasons; worked after the BP campaign",
    # CIO, CHW, access: "member" wording on the existing placeholders
    "214 records failed member matching this month, and they are queued for review rather than dropped.":
        f"{UNMATCHED} records failed member matching this month, and they are queued for review rather than dropped.",
    "Records that failed member matching this month (214)": f"Records that failed member matching this month ({UNMATCHED})",
    "Good morning, Teresa. Dr. Castellanos sent you the blood pressure campaign: 412 members, 46 of them at your two sites marked top "
    "priority this week.":
        f"Good morning, Teresa. Dr. Castellanos sent you the blood pressure campaign: {NEAR} members, {TERESA} of them at your "
        "{{ len(constants.TERESA_SITES) | words }} sites marked top priority this week.",
    "Opening your Worklist, filtered to your 46 top-priority members.": f"Opening your Worklist, filtered to your {TERESA} top-priority members.",
    "your 46 top-priority members": f"your {TERESA} top-priority members",
    "Nine members with visits tomorrow have not answered their reminder, and five you called yesterday have not called back, so call "
    "both groups today.":
        "{{ count(records.reminders[status=No reply yet]) | words | cap }} members with visits tomorrow have not answered their reminder, and "
        "{{ constants.CARE.teresaNoCallback | words }} you called yesterday have not called back, so call both groups today.",
    "Good morning, Brandon. 23 bookings are waiting from Teresa's worklist, 9 visits tomorrow are still unconfirmed, and 4 members replied R "
    "and need new slots.":
        "Good morning, Brandon. {{ constants.CARE.brandonBookings }} bookings are waiting from Teresa's worklist, "
        "{{ constants.CARE.brandonUnconfirmed }} visits tomorrow are still unconfirmed, and {{ constants.CARE.brandonRReplies }} members replied R "
        "and need new slots.",
    "4 members replied R, so each gets three new slots by SMS and the first reply books it.":
        "{{ constants.CARE.brandonRReplies }} members replied R, so each gets three new slots by SMS and the first reply books it.",
    # CHW: the care-management call, the pre-visit summary, the care plan and the check-in
    "Here is a care-management call guide for Linda Garcia: what to ask, what she said, and a note for Dr. Ana Ruiz before Thursday's video visit.":
        f"Here is a care-management call guide for {{{{ constants.LINDA.name }}}}: what to ask, what she said, and a note for Dr. Ana Ruiz before "
        f"{V_DAY}'s video visit.",
    "Barriers: an 81-minute drive and a shared family phone, best after 5 PM.":
        "Barriers: an {{ constants.LINDA.driveMin }}-minute drive and a shared family phone, best "
        "{{ records.campaignMembers[id=M-40107].bestTime | uncap }}.",
    "Medicines: losartan 25 mg in the evening, missed two or three times a week.":
        f"Medicines: {DRUG} {MG0} mg {WHEN0}, missed two or three times a week.",
    "Sent: Dr. Ana Ruiz has Linda's pre-visit summary for Thursday's video visit: her readings, the missed evening doses, the drive and the "
    "shared family phone.":
        f"Sent: Dr. Ana Ruiz has Linda's pre-visit summary for {V_DAY}'s video visit: her readings, the missed evening doses, the drive and the "
        "shared family phone.",
    "Here is Linda's care plan from Dr. Ana Ruiz after Thursday's visit, and who does what next.":
        f"Here is Linda's care plan from Dr. Ana Ruiz after {V_DAY}'s visit, and who does what next.",
    "Logged for Thursday, Nov 12: Linda takes losartan 50 mg every morning, feels no dizziness and reads 140 over 87, close to her goal.":
        f"Logged for {CHECK_DAY}, {CHECK_DATE}: Linda takes {DRUG} {MG1} mg every morning, feels no dizziness and reads {CHECK_BP}, close to her goal.",
    "Linda's care plan and her check-in start after her video visit with Dr. Ana Ruiz on Thursday, Nov 5. Before then, send Dr. Ruiz her "
    "pre-visit summary.":
        f"Linda's care plan and her check-in start after her video visit with Dr. Ana Ruiz on {V_DAY}, {V_DATE}. Before then, send Dr. Ruiz her "
        "pre-visit summary.",
    "It is in her visit notes for Thursday at 2:00 PM. Any change to Linda’s medicines is Dr. Ruiz’s decision.":
        f"It is in her visit notes for {V_DAY} at {V_TIME}. Any change to Linda’s medicines is Dr. Ruiz’s decision.",
    "No side effects reported. If a reading reaches 180 over 110, or she feels dizzy or faint, call Dr. Ruiz the same day.":
        f"No side effects reported. If a reading reaches {URGENT}, or she feels dizzy or faint, call Dr. Ruiz the same day.",
    # the patient's hand-offs
    "Keeping Thursday shows Confirmed by member. A mobile clinic switch or a ride waits for staff approval.":
        f"Keeping {V_DAY} shows Confirmed by member. A mobile clinic switch or a ride waits for staff approval.",
    "After the visit, Linda's care plan (losartan 50 mg every morning, daily readings) and her day-7 check-in show on her Worklist row.":
        f"After the visit, Linda's care plan ({DRUG} {MG1} mg every morning, daily readings) and her day-7 check-in show on her Worklist row.",
    "The 134 over 84 home reading, two weeks after Dr. Ruiz changed her medicine, closes Linda's CMS165 gap: Teresa's campaign and the quality "
    "tracker go up by one.":
        f"The {CLOSE_BP} home reading, {WEEKS} weeks after Dr. Ruiz changed her medicine, closes Linda's CMS165 gap: Teresa's campaign and the "
        "quality tracker go up by one.",
}

PT = "steps/pt_"
BY_PATH = {
    # the patient's phone view, English and Spanish
    ("patient", PT + "week/ai/en"):
        "Hi Linda! Here is what is coming up this week: 1) Take your blood pressure today. 2) Video visit with Dr. Ana Ruiz, your primary care "
        f"doctor, on {V_DAY} at {V_TIME}. No drive needed. 3) Your metformin refill is due Sunday. What would you like to do first?",
    ("patient", PT + "week/ai/es"):
        "¡Hola Linda! Esto es lo que tiene esta semana: 1) Tómese la presión hoy. 2) Cita por video con la Dra. Ana Ruiz, su doctora de cabecera, "
        f"el {V_ES_DAY} a las {V_TIME}. No tiene que manejar. 3) Su metformina se renueva el domingo. ¿Qué quiere hacer primero?",
    ("patient", PT + "after/ai/en"):
        "Thank you for your visit, Linda. Here is your care plan from Dr. Ana Ruiz: 1) Your blood pressure medicine changes: take "
        f"{DRUG} {MG1} mg {WHEN1}, instead of {MG0} mg {WHEN0}. The new dose comes by mail on {ARRIVES}; until then, keep taking your {MG0} mg. "
        f"2) Take your blood pressure every day for {WEEKS} weeks and add it here. 3) Use less salt. 4) A quick blood test at {LAB}. "
        f"If you feel dizzy or faint, call your care team. Teresa will call you on {CHECK_DAY}, {CHECK_DATE} to see how it is going.",
    ("patient", PT + "after/ai/es"):
        "Gracias por su cita, Linda. Este es su plan de cuidado de la Dra. Ana Ruiz: 1) Cambia su medicina para la presión: tome losartán de "
        f"{MG1} mg {WHEN1_ES}, en lugar de {MG0} mg {WHEN0_ES}. La nueva dosis le llega por correo el sábado; hasta entonces, siga tomando su "
        f"losartán de {MG0} mg. 2) Tómese la presión todos los días por dos semanas y anótela aquí. 3) Use menos sal. 4) Un análisis de sangre "
        f"rápido {LAB_ES} Si se siente mareada o siente que se va a desmayar, llame a su equipo de salud. Teresa le va a llamar {CHECK_ES} "
        "para ver cómo va.",
    ("patient", PT + "visit/ai/en"):
        f"Your video visit is {V_DAY}, {V_DATE} at {V_TIME} with Dr. Ana Ruiz, your primary care doctor. You can join from this phone. "
        "No drive needed. Have your blood pressure cuff with you.",
    ("patient", PT + "visit/ai/es"):
        f"Su cita por video es {V_ES} con la Dra. Ana Ruiz, su doctora de cabecera. Puede entrar desde este teléfono. No tiene que manejar. "
        "Tenga a mano su monitor de presión.",
    ("patient", PT + "next/ai/en"):
        f"Your next visit is a video visit with Dr. Ana Ruiz on {V_DAY}, {V_DATE} at {V_TIME}. You can join from this phone.",
    ("patient", PT + "next/ai/es"):
        f"Su próxima cita es por video con la Dra. Ana Ruiz {V_ES}. Puede entrar desde este teléfono.",
    ("patient", PT + "next/aiAfter/en"):
        f"Dr. Ruiz will look at your readings again in {WEEKS} weeks. Until then, take your blood pressure every day and add it here. "
        f"Teresa from your care team will call you on {CHECK_DAY}, {CHECK_DATE}.",
    ("patient", PT + "next/aiAfter/es"):
        "La Dra. Ruiz va a revisar sus lecturas otra vez en dos semanas. Mientras tanto, tómese la presión todos los días y anótela aquí. "
        f"Teresa, de su equipo de salud, le va a llamar {CHECK_ES}",
    ("patient", PT + "refill/aiAfter/en"):
        f"Your new {DRUG} {MG1} mg and your {REFILL} refill are on their way by mail and should arrive {ARRIVES}.",
    ("patient", PT + "refill/aiAfter/es"):
        f"Su nuevo losartán de {MG1} mg y su metformina ya van en camino por correo y deben llegar el sábado.",
    ("patient", PT + "followup/label/en"): f"{WEEKS[:-3]} | cap }}}} weeks later",
    ("patient", PT + "followup/ai/en"):
        f"Great news, Linda. Your blood pressure today is {CLOSE_BP}. That meets your goal of under {GOAL}. Since Dr. Ruiz changed your medicine, "
        f"your readings have come down: {HOME} before your visit, {CHECK_BP} last week, and {CLOSE_BP} today. Dr. Ruiz's plan stays the same: "
        f"{DRUG} {MG1} mg every morning. Dr. Ruiz and your care team can see your readings.",
    ("patient", PT + "followup/ai/es"):
        f"Buenas noticias, Linda. Su presión hoy es {CLOSE_BP_ES}. Eso cumple su meta de menos de {GOAL_ES}. Desde que la Dra. Ruiz cambió su "
        f"medicina, sus lecturas han bajado: {HOME_ES} antes de su cita, {CHECK_BP_ES} la semana pasada y {CLOSE_BP_ES} hoy. El plan de la "
        f"Dra. Ruiz sigue igual: losartán de {MG1} mg cada mañana. La Dra. Ruiz y su equipo de salud pueden ver sus lecturas.",
    ("patient", PT + "meds/ai/en"):
        f"You take {DRUG} {MG0} mg {WHEN0} for your blood pressure, and {REFILL} for your blood sugar. Your {REFILL} refill is due Sunday. "
        f"Bring your questions to Dr. Ruiz on {V_DAY}.",
    ("patient", PT + "meds/ai/es"):
        f"Usted toma losartán de {MG0} mg {WHEN0_ES} para la presión, y metformina para el azúcar. Su metformina se renueva el domingo. "
        f"Traiga sus preguntas a la Dra. Ruiz el {V_ES_DAY}.",
    ("patient", PT + "meds/aiAfter/en"):
        f"Dr. Ruiz changed your blood pressure medicine at your visit: {DRUG} {MG1} mg {WHEN1}, instead of {MG0} mg {WHEN0}. Dr. Ruiz says the "
        f"higher dose works better for you, and a morning dose is easier to remember. Keep taking {REFILL} the same way. If you feel dizzy or "
        "faint, call your care team.",
    ("patient", PT + "meds/aiAfter/es"):
        f"La Dra. Ruiz cambió su medicina para la presión en su cita: losartán de {MG1} mg {WHEN1_ES}, en lugar de {MG0} mg {WHEN0_ES}. "
        "La Dra. Ruiz dice que la dosis más alta le funciona mejor, y una dosis en la mañana es más fácil de recordar. Siga tomando la metformina "
        "igual. Si se siente mareada o siente que se va a desmayar, llame a su equipo de salud.",
    ("patient", PT + "meds/aiMobile/en"):
        f"You take {DRUG} {MG0} mg {WHEN0} for your blood pressure, and {REFILL} for your blood sugar. Your {REFILL} refill is due Sunday. "
        "Bring your questions to your visit at the mobile clinic on {{ constants.LINDA.mobileClinic.day }}.",
    ("patient", PT + "meds/aiMobile/es"):
        f"Usted toma losartán de {MG0} mg {WHEN0_ES} para la presión, y metformina para el azúcar. Su metformina se renueva el domingo. "
        "Traiga sus preguntas a su cita en la clínica móvil el martes.",
    # the second hand-off of the CMO carries its count as a number
    ("cmo", "handoffs/1/count"): "{{ constants.COHORT.topRanked | native }}",
}

# Version 2 text whose number stays as written, with the reason.
LITERAL = {
    "Most have uncontrolled hypertension or diabetes and no primary care visit in six months.": "rule: the lookback window",
    "These five of your members are the most likely to reach control with one recheck.": "not data: the list shows five rows",
    "Log the day-7 check-in": "not data: the name of the plan step (hand-off id checkin7)",
    "Day-7 check-in logged": "not data: the name of the plan step (hand-off id checkin7)",
    "Dr. Ruiz will see you by video in three months. Keep taking your blood pressure once a week and add it here. We will remind you.":
        "no source: the plan definition has no next-visit interval",
    ("patient", PT + "followup/step"): "not data: the order of the step on her phone",
    ("patient", "handoffs/6/count"): "not data: one member (as the other phone hand-offs)",
}

# Her clinician is a provider row: in Version 2 text her name and role are placeholders (constants.CLINICIAN).
NAMES = [("Dra. Ana Ruiz", "{{ constants.CLINICIAN.nameEs }}"), ("Dr. Ana Ruiz", "{{ constants.CLINICIAN.name }}"),
         ("Dra. Ruiz", "{{ constants.CLINICIAN.shortEs }}"), ("Dr. Ruiz", "{{ constants.CLINICIAN.short }}"),
         ("your primary care doctor", "{{ constants.CLINICIAN.role.en }}"), ("su doctora de cabecera", "{{ constants.CLINICIAN.role.es }}")]

# Digits that may stay outside a placeholder in Version 2 text (pattern, reason).
ALLOWED_DIGITS = [(r"\b[123456]\) ", "list numbering"), (r"day-7", "name of the plan step"), (r"Day-7", "name of the plan step"),
                  (r"CMS165", "eCQM measure code"), (r"FHIR R4", "standard version"), (r"December 31", "contract year end")]

# ─── capability copy: Version 2 text -> template ────────────────────────────────────────────────────────────
GATE = "{{ constants.CONTRACT.gateMet }} of {{ constants.CONTRACT.gateMeasures }}"
CAPABILITY_TEXT = {
    "Payer reports arrive 45 days late, and nobody can say which members are close enough to control to act on this year.":
        "Payer reports arrive {{ constants.CONTRACT.claimsLagDays }} days late, and nobody can say which members are close enough to control to "
        "act on this year.",
    "On day one: 2 of 5 measures, 412 members within 10 points of BP control, 58 days left.":
        f"On day one: {GATE} measures, {NEAR} members within {{{{ constants.BP.withinPoints }}}} points of BP control, "
        "{{ constants.CONTRACT.daysLeft }} days left.",
    "Small-cell suppression (under 11)": "Small-cell suppression (under {{ constants.STATE.suppressUnder }})",
    "Claims, EHR, eligibility, social needs screening, 19 public sources":
        "Claims, EHR, eligibility, social needs screening, {{ constants.MODEL.publicSources }} public sources",
    "\"Near control\" means a last reading within 10 points of target":
        "\"Near control\" means a last reading within {{ constants.BP.withinPoints }} points of target",
    "268 members routed to telehealth with a home cuff instead of an hour-plus drive.":
        "{{ constants.BP.telehealth }} members routed to telehealth with a home cuff instead of an hour-plus drive.",
    "Quarterly, 45 days late, no member detail": "Quarterly, {{ constants.CONTRACT.claimsLagDays }} days late, no member detail",
    "About 210 members projected to reach control; 180 passes the gate.":
        "About {{ constants.BP.projected }} members projected to reach control; {{ constants.BP.needed }} passes the gate.",
    "Winnemucca flagged at 27% against 9%, as a protocol gap, not a single provider.":
        f"Winnemucca flagged at {WIN_RATE} against {NET_RATE}, as a protocol gap, not a single provider.",
    "The 412-member BP campaign and the 300 rising-risk members for care management, ready for approval the same morning.":
        f"The {NEAR}-member BP campaign and the {TOP} rising-risk members for care management, ready for approval the same morning.",
    "Surfaces what needs care before anyone asks: the quality gate at 2 of 3, members close to blood pressure control, and model blind spots, "
    "each traced to its source.":
        "Surfaces what needs care before anyone asks: the quality gate at {{ constants.CONTRACT.gateMet }} of {{ constants.CONTRACT.gateNeeded }}, "
        "members close to blood pressure control, and model blind spots, each traced to its source.",
    "Finds outliers no single report shows: low-value imaging clustered at one site (27% against 9%), and a risk model ranking frontier "
    "members 18% too low.":
        f"Finds outliers no single report shows: low-value imaging clustered at one site ({WIN_RATE} against {NET_RATE}), and a risk model ranking "
        "frontier members {{ constants.MODEL.frontierGapPct | pct }} too low.",
}
CAPABILITY_LITERAL = {
    "Synthetic EHR (FHIR R4)": "not data: standard version",
    "Members who drive more than an hour miss visits at twice the rate, and nobody sees it until the slot is wasted.": "no source: narrative",
    "Where each quality measure lands by December 31 under each plan": "not data: contract year end",
}

# The CEO's hand-off message to the CMO (constants.CEO_HANDOFF): configuration, its numbers computed.
CEO_HANDOFF = {
    "from": "Gregory Haskins", "role": "Chief Executive Officer", "at": "Today, 6:05 AM",
    "summary": "Our Q3 contract review is done: cost is running {{ constants.CONTRACT.abovePct | pct }} above expected, and we meet "
               f"{GATE} quality goals with {{{{ constants.CONTRACT.daysLeft }}}} days left. Please lead the care response.",
    "goals": ["Reach a {{ constants.CONTRACT.gateMet + 1 | ordinal }} quality goal by December 31: blood pressure control is the closest.",
              f"Start care management for our {TOP} rising-risk members, ranked by who can most improve."],
}


# The persona copy: the v0.4 templates with "member" wording, and for the CMO the CEO's hand-off (PERSONA_RULES).
PERSONA_KEYS = ("cmo", "cio", "chw", "access")      # the state persona's copy is unchanged
MEMBER_WORDING = [("patients", "members"), ("patient", "member"), ("Patient", "Member")]
CEO_NOTIFICATION = {"id": "rm-n0", "unread": True, "title": "Contract review from {{ constants.CEO_HANDOFF.from }}",
                    "detail": f"Goals for the care team: BP control and {TOP} rising-risk members.",
                    "at": "{{ constants.CEO_HANDOFF.at }}", "tone": "info"}


# ─── helpers ────────────────────────────────────────────────────────────────────────────────────────────────
MISSING = object()
MASK = re.compile(r"\d[\d,]*(?:\.\d+)?")


def set_path(obj, path: str, value) -> None:
    """a.b[0].c = value"""
    parts = re.findall(r"[^.\[\]]+", path)
    for part in parts[:-1]:
        obj = obj[int(part)] if part.isdigit() else obj[part]
    obj[int(parts[-1]) if parts[-1].isdigit() else parts[-1]] = value


def apply_additions(personas: dict, additions: dict) -> dict:
    """The target's persona copy with the front-end side's Version 2 wording."""
    out = copy.deepcopy(personas)
    for path, value in additions["personas"]["set"].items():
        set_path(out, path, value)
    for path, value in additions["personas"]["prepend"].items():
        key, _, field = path.partition(".")
        out[key][field] = [copy.deepcopy(value), *out[key][field]]
    return out


def masked(v):
    if isinstance(v, str):
        return MASK.sub("#", v)
    if isinstance(v, dict):
        return {k: masked(x) for k, x in v.items()}
    if isinstance(v, list):
        return [masked(x) for x in v]
    return v


def load(name: str):
    return json.loads((SEED / name).read_text(encoding="utf-8"))


def get(obj, path):
    for k in path:
        try:
            obj = obj[k]
        except (KeyError, IndexError, TypeError):
            return MISSING
    return obj


def leaves(obj, path=()):
    if isinstance(obj, dict):
        for k, v in obj.items():
            yield from leaves(v, path + (k,))
    elif isinstance(obj, list):
        for i, v in enumerate(obj):
            yield from leaves(v, path + (i,))
    else:
        yield path, obj


def named(text: str) -> str:
    for name, placeholder in NAMES:
        text = text.replace(name, placeholder)
    return text


def diff(a, b, path="", out=None):
    out = [] if out is None else out
    if isinstance(a, dict) and isinstance(b, dict):
        for k in a.keys() | b.keys():
            if k not in a or k not in b:
                out.append(f"{path}.{k}: only in {'rendered' if k in a else 'export'}")
            else:
                diff(a[k], b[k], f"{path}.{k}", out)
    elif isinstance(a, list) and isinstance(b, list):
        if len(a) != len(b):
            out.append(f"{path}: {len(a)} items != {len(b)}")
        for i, (x, y) in enumerate(zip(a, b)):
            diff(x, y, f"{path}[{i}]", out)
    elif a != b or type(a) is not type(b):
        out.append(f"{path}: {a!r} != {b!r}")
    return out


# ─── the previous contracts: spec values and templates, the same shape ──────────────────────────────────────
def previous():
    seed, overlay, tpl = load("rain_v4_ui_data.json")["sections"], load("rain_v4_ui2_overlay.json")["sections"], load("rain_v4_ui_templates.json")
    spec, _ = ui2_v4.apply_overlay(seed, overlay)
    templates = copy.deepcopy(tpl["contracts"])
    for key, o in overlay["templates"]["contract_overrides"].items():
        for viz_id, viz in (o.get("viz") or {}).items():
            templates[key]["viz"][viz_id] = copy.deepcopy(viz)
        for kpi_id, kpi in (o.get("kpis") or {}).items():
            for k in templates[key]["kpis"]:
                if k.get("id") == kpi_id:
                    k.update(kpi)
    templates["patient"] = overlay["templates"]["patient_contract"]
    return spec, templates, seed, overlay


class Build:
    def __init__(self):
        self.export = load("ultra_v2_ui_export.json")["sections"]
        self.target = load("ultra_v2_target_payload.json")
        self.old_spec, self.old_tpl, self.old_seed, self.old_overlay = previous()
        # what each previous template renders to with the previous spec values: the text a Version 2 string is matched with
        self.old_text = {who: T.render_obj(self.old_tpl[who], self.old_spec) for who in PERSONAS if who in self.old_tpl}
        self.used, self.stats, self.problems, self.literals = set(), {}, [], []

    def count(self, kind):
        self.stats[kind] = self.stats.get(kind, 0) + 1

    # one persona's contract --------------------------------------------------------------------------------
    def contract(self, who: str) -> dict:
        spec, old_s, old_t = self.export["contracts"][who], self.old_text.get(who, {}), self.old_tpl.get(who, {})
        by_text: dict = {}
        for p, v in leaves(old_s):
            if isinstance(v, str):
                by_text.setdefault(v, set()).add(json.dumps(get(old_t, p), ensure_ascii=False, sort_keys=True))

        def conv(v, path):
            where = "/".join(map(str, path))
            # a KPI counted live from public data keeps its template whole (ui_data_v4 fills value and liveSource)
            if isinstance(v, dict) and len(path) == 2 and path[0] == "kpis":
                old_kpi = get(old_t, path)
                if isinstance(old_kpi, dict) and old_kpi.get("live") and old_kpi.get("id") == v.get("id"):
                    self.count("live kpi")
                    return copy.deepcopy(old_kpi)
            if isinstance(v, dict):
                return {k: conv(x, path + (k,)) for k, x in v.items()}
            if isinstance(v, list):
                return [conv(x, path + (i,)) for i, x in enumerate(v)]
            old_value, old_template = get(old_s, path), get(old_t, path)
            if old_template is not MISSING and old_value == v and type(old_value) is type(v):
                self.count("unchanged")
                return copy.deepcopy(old_template)
            if (who, where) in BY_PATH:
                self.used.add((who, where))
                self.count("rule")
                return named(BY_PATH[(who, where)])
            if (who, where) in LITERAL:
                self.used.add((who, where))
                self.literals.append((who, where, v, LITERAL[(who, where)]))
                return v
            if not isinstance(v, str):
                self.problems.append(f"{who} {where}: new non-text value {v!r} has no rule")
                return v
            if v in BY_TEXT:
                self.used.add(v)
                self.count("rule")
                return named(BY_TEXT[v])
            if v in LITERAL:
                self.used.add(v)
                self.literals.append((who, where, v, LITERAL[v]))
                return named(v)
            if v in by_text and len(by_text[v]) == 1:
                self.count("same text")
                return json.loads(next(iter(by_text[v])))
            if not NUMBER.search(v) or IDENT.fullmatch(v):
                self.count("literal")
                return named(v)
            self.problems.append(f"{who} {where}: no rule for {v!r}")
            return v
        return conv(spec, ())

    # capability copy -----------------------------------------------------------------------------------------
    def capabilities(self) -> dict:
        def conv(v):
            if isinstance(v, dict):
                return {k: conv(x) for k, x in v.items()}
            if isinstance(v, list):
                return [conv(x) for x in v]
            if not isinstance(v, str) or not NUMBER.search(v):
                return v
            if v in CAPABILITY_TEXT:
                self.used.add(v)
                return CAPABILITY_TEXT[v]
            if v in CAPABILITY_LITERAL:
                self.used.add(v)
                self.literals.append(("capabilities", "", v, CAPABILITY_LITERAL[v]))
                return v
            self.problems.append(f"capabilities: no rule for {v!r}")
            return v
        return conv(self.export["capabilities"])

    # persona copy --------------------------------------------------------------------------------------------
    def personas(self) -> tuple[dict, dict]:
        """(the operator personas' copy templates, the patient's): the v0.4 templates, their placeholders kept."""
        old = load("rain_v4_ui_templates.json")["personas"]
        additions = load("ultra_v2_target_additions.json")["personas"]

        def member(v):
            if isinstance(v, dict):
                return {k: member(x) for k, x in v.items()}
            if isinstance(v, list):
                return [member(x) for x in v]
            if not isinstance(v, str):
                return v
            parts = T.PLACEHOLDER.split(v)      # literal text and placeholder bodies alternate
            for i in range(0, len(parts), 2):
                for a, b in MEMBER_WORDING:
                    parts[i] = parts[i].replace(a, b)
            return "".join(t if i % 2 == 0 else "{{" + t + "}}" for i, t in enumerate(parts))
        out = {key: member(copy.deepcopy(old[key])) for key in PERSONA_KEYS}
        # Wording without a figure is set as given ("two quality signals" counts the signal cards: editorial, as "three" was
        # in v0.4). Wording with a figure keeps the v0.4 template's placeholders: the member wording above already made it.
        for path, value in additions["set"].items():
            key = path.partition(".")[0]
            if key in out and not re.search(r"\d", value):
                set_path(out, path, value)
        out["cmo"]["notifications"].insert(0, copy.deepcopy(CEO_NOTIFICATION))
        patient = copy.deepcopy(self.old_overlay["templates"]["patient_persona"])
        patient["identity"]["role"] = additions["set"]["patient.identity.role"]
        return out, patient

    # configuration -------------------------------------------------------------------------------------------
    def config(self) -> dict:
        exp, old = self.export, self.old_spec
        old_cfg = self.old_overlay["config"]
        # Linda's configured facts are the previous UI's, unchanged in Version 2 (her visit-day reading is no longer read)
        linda = copy.deepcopy(old_cfg["linda"])
        for k, v in linda.items():
            if k != "visitReading" and exp["constants"]["LINDA"].get(k) != v:
                self.problems.append(f"config.linda.{k}: export {exp['constants']['LINDA'].get(k)!r} != previous {v!r}")
        # sources: the four sources of her own Use Case C with Version 2 wording, and wording changes of the others by id
        text_fields = ("name", "provides", "usedFor", "description")
        extra_ids = [s["id"] for s in old_cfg["synthetic_sources"]]
        by_id = {s["id"]: s for group in exp["sources"].values() for s in group}
        old_by_id = {s["id"]: s for group in self.old_seed["sources"].values() for s in group}
        source_text = {}
        for sid, s in by_id.items():
            o = old_by_id.get(sid)
            if o is None:
                continue
            changed = {f: s[f] for f in text_fields if s.get(f) != o.get(f)}
            if changed:
                source_text[sid] = changed
        clin = exp["constants"]["CLINICIAN"]
        return {
            "personas": copy.deepcopy(old_cfg["personas"]),
            "linda": linda,
            "synthetic_sources": [copy.deepcopy(by_id[i]) for i in extra_ids],
            "source_text": source_text,
            "pc_trend": copy.deepcopy(old_cfg["pc_trend"]),
            "segment_actions": {s["id"]: s["action"] for s, o in zip(exp["constants"]["SEGMENTS"], old["constants"]["SEGMENTS"])
                                if s["action"] != o["action"]},
            "clinician": {"titleEs": clin["nameEs"].split()[0], "role": clin["role"]},
            "ceo_handoff": CEO_HANDOFF,
        }

    # the care plan definition (rows for rain_v4.synthetic) ---------------------------------------------------
    def definition(self) -> dict:
        plan = self.export["constants"]["CARE_PLAN"]
        year = int(self.target["meta"]["computed"]["asOf"][:4])
        months = {m: i for i, m in enumerate(mp.MON) if m}

        def day(label: str) -> str:
            mon, d = label.split()
            return date(year, months[mon], int(d)).isoformat()
        lab_es = plan["lab"]["es"]
        return {
            "about": "Illustrative synthetic data: the care plan DEFINITION of the Version 2 story. The visit, the dose change, the check-in "
                     "and the follow-up readings are not stored here: they are written by the flow (rain-api/flow_v4.py) during the demo.",
            "medication": [
                # rxnorm_code is left as generated: no code is invented for the story's drug names
                {"medication_id": PRESCRIPTION, "patient_id": MEMBER, "drug_name": plan["drug"], "dose_mg": plan["before"]["mg"],
                 "schedule": plan["before"]["when"]["en"], "schedule_es": plan["before"]["when"]["es"]},
                {"medication_id": OTHER_MEDICINE, "patient_id": MEMBER, "drug_name": self.export["constants"]["LINDA"]["refill"]["drug"],
                 "dose_mg": None, "schedule": None, "schedule_es": None},
            ],
            "care_plan": [{
                "care_plan_id": PLAN_ID, "patient_id": MEMBER, "provider_id": CLINICIAN_ID, "measure_code": "CMS165",
                "medication_id": PRESCRIPTION, "new_dose_mg": plan["after"]["mg"], "new_schedule": plan["after"]["when"]["en"],
                "new_schedule_es": plan["after"]["when"]["es"], "adherence_note": plan["before"]["missed"]["en"],
                "adherence_note_es": plan["before"]["missed"]["es"], "daily_reading_days": plan["dailyReadingDays"],
                "advice": plan["salt"]["en"], "advice_es": plan["salt"]["es"], "lab_date": day(plan["lab"]["date"]),
                "lab_where": plan["lab"]["where"], "lab_where_es": lab_es[lab_es.index(" en ") + 1:],
                "checkin_date": day(plan["checkIn"]["date"]), "checkin_assignee": "Teresa Lopez",
            }],
            "care_plan_reading": [
                {"care_plan_reading_id": f"CPR-{MEMBER}-{i}", "care_plan_id": PLAN_ID, "seq": i, "reading_date": day(r["label"]["en"]),
                 "systolic": r["sys"], "diastolic": r["dia"]} for i, r in enumerate(plan["followUp"], start=1)],
        }


def main() -> int:
    b = Build()
    contracts = {who: b.contract(who) for who in PERSONAS}
    capabilities = b.capabilities()
    personas, patient_persona = b.personas()
    config = b.config()
    definition = b.definition()

    # the plan definition must give the export's constants
    plan, med = definition["care_plan"][0], definition["medication"][0]
    provider = {"provider_id": CLINICIAN_ID, "first_name": "Ana", "last_name": "Ruiz"}      # synthetic.provider PRV-RUIZ
    view = mp.care_view(plan, med, definition["care_plan_reading"], "Dr. Ana Ruiz", provider)
    clinician = ui2_v4.clinician(view["CLINICIAN"], config["clinician"])
    exp_c = b.export["constants"]
    checks = diff(view["CARE_PLAN"], exp_c["CARE_PLAN"], "CARE_PLAN") + diff(view["FOLLOW_UP_READING"], exp_c["FOLLOW_UP_READING"], "FOLLOW_UP_READING") \
        + diff({k: clinician[k] for k in exp_c["CLINICIAN"]}, exp_c["CLINICIAN"], "CLINICIAN")

    # round trip: the templates rendered against the target payload are the export
    ctx = copy.deepcopy(b.target["sections"])
    ctx["constants"]["LINDA"] = ui2_v4._linda(ctx["constants"]["LINDA"], {})      # the Spanish day and date the endpoint derives
    ctx["constants"]["CARE_PLAN_STATE"] = view["CARE_PLAN_STATE"]
    rendered = T.render_obj(contracts, ctx)
    for who in PERSONAS:
        for kpi in rendered[who].get("kpis", []):      # live KPIs: the endpoint fills these from public_data
            if kpi.get("live"):
                live = next(k for k in b.export["contracts"][who]["kpis"] if k["id"] == kpi["id"])
                kpi.update({k: live[k] for k in ("value", "liveSource") if k in live})
        checks += diff(rendered[who], b.export["contracts"][who], f"contracts.{who}")
    checks += diff(T.render_obj(capabilities, ctx), b.export["capabilities"], "capabilities")
    checks += diff(T.render_obj(config["ceo_handoff"], ctx), exp_c["CEO_HANDOFF"], "CEO_HANDOFF")
    # the persona copy: the target's with the additions; the target file carries database numbers there, so numbers are masked
    wanted = apply_additions(b.target["sections"]["personas"], load("ultra_v2_target_additions.json"))
    got = {**T.render_obj(personas, ctx), "patient": T.render_obj(patient_persona, ctx)}
    for key in (*PERSONA_KEYS, "patient"):
        checks += diff(masked(got[key]), masked(wanted[key]), f"personas.{key}")

    unused = [k for k in list(BY_TEXT) + list(BY_PATH) + list(LITERAL) + list(CAPABILITY_TEXT) + list(CAPABILITY_LITERAL) if k not in b.used]
    # digits a Version 2 rule left outside a placeholder
    residual = []
    for key, text in list(BY_TEXT.items()) + list(BY_PATH.items()) + list(CAPABILITY_TEXT.items()) + [("CEO_HANDOFF", json.dumps(CEO_HANDOFF))]:
        rest = T.PLACEHOLDER.sub(" ", text)
        for pattern, _why in ALLOWED_DIGITS:
            rest = re.sub(pattern, " ", rest)
        rest = re.sub(r"\b(Q3|6:05 AM|M-40107)\b", " ", rest)      # quarter label, message time, member id
        if re.search(r"\d", rest):
            residual.append(f"{key}: {rest.strip()[:160]}")

    print("Version 2 contract strings:", ", ".join(f"{k} {v}" for k, v in sorted(b.stats.items())))
    print(f"rules: {len(BY_TEXT)} by text, {len(BY_PATH)} by path, {len(CAPABILITY_TEXT)} capability; literal by decision: "
          f"{len(LITERAL) + len(CAPABILITY_LITERAL)}")
    for who, where, text, why in b.literals:
        print(f"  literal [{who}] {where or ''} {str(text)[:70]!r}: {why}")
    for title, items in (("no rule", b.problems), ("round trip differences", checks), ("unused rules", unused),
                         ("digits outside a placeholder", residual)):
        print(f"{title}: {len(items)}")
        for x in items[:60]:
            print("   ", x)
    if b.problems or checks or unused or residual:
        print("NOT written: fix the above")
        return 1

    seed = {
        "clientId": CLIENT_ID,
        "about": "Version 2 (care management) of the Ultra UI for RAIN, served by rain-api/ui2_v4.py at /api/v4/ui2 on top of the computed "
                 "v0.4 data. sections: configuration and templates only (every number a placeholder), loaded into rain_v4.ui_v4.dataset under "
                 f"client_id {CLIENT_ID}. definition: the illustrative care plan rows for rain_v4.synthetic. Built by "
                 "scripts/e2e/templatize_ultra_v2.py; loaded by deploy/scripts/apply_ultra_v2.py.",
        "sections": {
            "config": config,
            "templates": {"contracts": contracts, "personas": personas, "patient_persona": patient_persona},
            "capabilities": capabilities,
        },
        "definition": definition,
    }
    OUT.write_bytes((json.dumps(seed, ensure_ascii=False, indent=1) + "\n").encode("utf-8"))
    n = sum(len(T.PLACEHOLDER.findall(v)) for _p, v in leaves(seed["sections"]) if isinstance(v, str))
    print(f"wrote {OUT.relative_to(ROOT)}: {sum(len(v) for v in seed['sections'].values())} ui_v4 rows, {n} placeholders, "
          f"{len(definition['care_plan'])} care plan, {len(definition['care_plan_reading'])} plan readings, "
          f"{len(definition['medication'])} prescriptions described")
    return 0


if __name__ == "__main__":
    sys.exit(main())
