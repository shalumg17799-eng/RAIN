"""Curate the rain_v3 synthetic data into a coherent VBC demo dataset.

The factory's synthetic-data-generator fills columns with type-correct but
random values (segments like "retail", BP readings of 99510, county fips like
"quality"). The live ask layer (rain-api/ultra_v3_live.py) computes answers by
SQL over these tables, so this script rewrites ONLY the semantic columns those
queries read into PRD-coherent values: NV county geography, CMS gate measures,
plausible BP readings and drive times, 1:1 key pairings so joins line up.

Deterministic (values derive from each row's rank, no RNG) and idempotent:
rerunning overwrites the same columns with the same values. Row counts and
primary keys are never changed. Slot times are relative to now() so the
scheduling demos always have upcoming visits - rerun after long gaps.

Run against the host db, then the docker db:
    .venv\\Scripts\\python.exe deploy/scripts/curate_rain_v3_demo_values.py
    PG_PORT=55433 .venv\\Scripts\\python.exe deploy/scripts/curate_rain_v3_demo_values.py
"""
import os

import psycopg2

COUNTIES = {  # the six RAIN counties (PRD v0.3)
    "32001": "Churchill", "32007": "Elko", "32013": "Humboldt",
    "32015": "Lander", "32027": "Pershing", "32033": "White Pine",
}
ZCTAS = ["89445", "89820", "89801", "89406", "89301", "89419", "89823", "89418"]
SITES = ["Winnemucca Health Center", "Battle Mountain Clinic", "Elko Family Medicine",
         "Lovelock Community Clinic", "Ely Rural Health Center", "Fallon Primary Care",
         "Carlin Outreach Site", "Wells Mobile Clinic Base"]
GATE = [  # (code, name, target %) - the PRD's quality gate
    ("CMS2", "Preventive BP Screening", 80), ("CMS125", "Breast Cancer Screening", 60),
    ("CMS165", "Controlling High Blood Pressure", 65), ("CMS122", "Diabetes: Poor HbA1c Control", 25),
    ("CMS130", "Colorectal Cancer Screening", 50),
]
LVC = ["Imaging for uncomplicated low back pain", "Annual EKG in low-risk patients",
       "Pre-op testing before low-risk surgery", "PSA screening over age 70",
       "Antibiotics for viral URI"]


def arr(values):
    inner = ",".join(str(v).replace("'", "''") for v in values)
    return "ARRAY['" + inner.replace(",", "','") + "']"


FIPS = list(COUNTIES)
STATEMENTS = [
    # ---- geography + people -------------------------------------------------------------
    f"""WITH r AS (SELECT patient_id pk, row_number() OVER (ORDER BY patient_id) rn FROM synthetic.patient)
    UPDATE synthetic.patient t SET
      county_fips = ({arr(FIPS)})[1 + (r.rn % 6)],
      zip_code    = ({arr(ZCTAS)})[1 + (r.rn % 8)],
      language    = CASE WHEN r.rn % 10 < 3 THEN 'Spanish' ELSE 'English' END,
      first_name  = COALESCE(t.first_name, ({arr(['Alex', 'Maria', 'Sam', 'Dana'])})[1 + (r.rn % 4)]),
      last_name   = COALESCE(t.last_name, ({arr(['Rivera', 'Nguyen', 'Carter', 'Begay'])})[1 + (r.rn % 4)])
    FROM r WHERE t.patient_id = r.pk""",

    f"""WITH r AS (SELECT clinic_site_id pk, row_number() OVER (ORDER BY clinic_site_id) rn FROM synthetic.clinic_site)
    UPDATE synthetic.clinic_site t SET
      county_fips = ({arr(FIPS)})[1 + (r.rn % 6)],
      site_name   = ({arr(SITES)})[1 + (r.rn % 8)] || CASE WHEN r.rn > 8 THEN ' #' || r.rn::text ELSE '' END,
      site_type   = CASE WHEN r.rn % 5 = 0 THEN 'mobile' ELSE 'fixed' END,
      telehealth_capable = (r.rn % 3 <> 0)
    FROM r WHERE t.clinic_site_id = r.pk""",

    # ---- risk + spend (ceo_spend, ceo_recover, cmo_412, chw_closest) --------------------
    """WITH p AS (SELECT patient_id, row_number() OVER (ORDER BY patient_id) rn FROM synthetic.patient),
         r AS (SELECT score_id pk, row_number() OVER (ORDER BY score_id) rn FROM synthetic.impactability_score)
    UPDATE synthetic.impactability_score t SET
      patient_id = p.patient_id,
      segment    = CASE WHEN r.rn <= 24 THEN 'high-need' WHEN r.rn <= 142 THEN 'impactable' ELSE 'stable' END,
      outreach_rank = r.rn,
      score      = round((0.99 - r.rn * 0.004)::numeric, 3),
      predicted_cost_avoided = 15000 - r.rn * 40,
      model_version = 'v2.1'
    FROM r JOIN p ON p.rn = 1 + ((r.rn - 1) % 200) WHERE t.score_id = r.pk""",

    """WITH p AS (SELECT patient_id, row_number() OVER (ORDER BY patient_id) rn FROM synthetic.patient),
         r AS (SELECT claim_id pk, row_number() OVER (ORDER BY claim_id) rn FROM synthetic.claim)
    UPDATE synthetic.claim t SET
      patient_id = p.patient_id,
      allowed_amount = CASE WHEN r.rn % 7 = 0 THEN 1800 + r.rn * 11 ELSE 60 + r.rn * 4 END,
      ed_flag = (r.rn % 7 = 0),
      avoidable_ed_flag = (r.rn % 14 = 0)
    FROM r JOIN p ON p.rn = 1 + ((r.rn * 7) % 200) WHERE t.claim_id = r.pk""",

    # spend concentrates in high-need: re-point every 3rd claim at a high-need patient
    """WITH hi AS (SELECT patient_id, row_number() OVER (ORDER BY patient_id) rn
                   FROM synthetic.impactability_score WHERE segment = 'high-need'),
         r AS (SELECT claim_id pk, row_number() OVER (ORDER BY claim_id) rn FROM synthetic.claim)
    UPDATE synthetic.claim t SET patient_id = hi.patient_id,
      allowed_amount = 2600 + r.rn * 13
    FROM r JOIN hi ON hi.rn = 1 + (r.rn % 24) WHERE t.claim_id = r.pk AND r.rn % 3 = 0""",

    """WITH p AS (SELECT patient_id, row_number() OVER (ORDER BY patient_id) rn FROM synthetic.patient),
         r AS (SELECT condition_id pk, row_number() OVER (ORDER BY condition_id) rn FROM synthetic.condition)
    UPDATE synthetic.condition t SET
      patient_id = p.patient_id,
      documented_year = CASE WHEN r.rn % 2 = 0 THEN 2025 ELSE 2024 END,
      recaptured_year = CASE WHEN r.rn % 4 = 1 THEN 2026 ELSE NULL END,
      status = 'active'
    FROM r JOIN p ON p.rn = 1 + ((r.rn - 1) % 200) WHERE t.condition_id = r.pk""",

    # ---- blood pressure (cmo_412, cmo_close, chw_closest) -------------------------------
    """WITH p AS (SELECT patient_id, row_number() OVER (ORDER BY patient_id) rn FROM synthetic.patient),
         r AS (SELECT reading_id pk, row_number() OVER (ORDER BY reading_id) rn FROM synthetic.remote_bp_reading)
    UPDATE synthetic.remote_bp_reading t SET
      patient_id = p.patient_id,
      value_systolic  = 118 + (r.rn * 3) % 64,
      value_diastolic = 62 + (r.rn * 5) % 46,
      device_type = CASE WHEN r.rn % 3 = 0 THEN 'clinic' ELSE 'home cuff' END,
      counts_for_measure = (r.rn % 3 <> 0),
      reading_time = now() - ((r.rn % 90) || ' days')::interval
    FROM r JOIN p ON p.rn = 1 + ((r.rn - 1) % 200) WHERE t.reading_id = r.pk""",

    # ---- quality gate (cmo_close) --------------------------------------------------------
    # renames five PKs to the CMS gate codes - skipped once they exist (rerun safety)
    f"""WITH r AS (SELECT measure_code pk, row_number() OVER (ORDER BY measure_code) rn
                   FROM synthetic.quality_measure WHERE measure_code NOT LIKE 'CMS%')
    UPDATE synthetic.quality_measure t SET
      measure_code = ({arr([g[0] for g in GATE])})[r.rn],
      measure_name = ({arr([g[1] for g in GATE])})[r.rn],
      target_rate  = (({arr([g[2] for g in GATE])})[r.rn])::numeric / 100,
      lower_is_better = (r.rn = 4), gate_flag = true
    FROM r WHERE t.measure_code = r.pk AND r.rn <= 5
      AND NOT EXISTS (SELECT 1 FROM synthetic.quality_measure WHERE measure_code = 'CMS2')""",

    f"""WITH p AS (SELECT patient_id, row_number() OVER (ORDER BY patient_id) rn FROM synthetic.patient),
         r AS (SELECT result_id pk, row_number() OVER (ORDER BY result_id) rn FROM synthetic.quality_measure_result)
    UPDATE synthetic.quality_measure_result t SET
      patient_id = p.patient_id,
      measure_code = ({arr([g[0] for g in GATE])})[1 + (r.rn % 5)],
      period_year = 2026,
      denominator_flag = (r.rn % 10 < 8),
      numerator_flag = (r.rn % 10 < 8) AND ((r.rn * 13) % 100) <
        CASE 1 + (r.rn % 5) WHEN 1 THEN 74 WHEN 2 THEN 52 WHEN 3 THEN 58 WHEN 4 THEN 34 ELSE 33 END
    FROM r JOIN p ON p.rn = 1 + ((r.rn - 1) % 200) WHERE t.result_id = r.pk""",

    # ---- low-value care (st_lvc) ---------------------------------------------------------
    f"""WITH r AS (SELECT measure_id pk, row_number() OVER (ORDER BY measure_id) rn FROM synthetic.low_value_measure)
    UPDATE synthetic.low_value_measure t SET
      measure_name = ({arr(LVC)})[1 + ((r.rn - 1) % 5)], basis = 'Choosing Wisely'
    FROM r WHERE t.measure_id = r.pk""",

    """WITH cs AS (SELECT clinic_site_id, row_number() OVER (ORDER BY clinic_site_id) rn FROM synthetic.clinic_site),
         m  AS (SELECT measure_id, row_number() OVER (ORDER BY measure_id) rn FROM synthetic.low_value_measure),
         r  AS (SELECT finding_id pk, row_number() OVER (ORDER BY finding_id) rn FROM synthetic.low_value_finding)
    UPDATE synthetic.low_value_finding t SET
      clinic_site_id = cs.clinic_site_id,
      measure_id = m.measure_id,
      classification = CASE WHEN r.rn % 4 = 0 THEN 'appropriate' ELSE 'low-value' END,
      allowed_amount = 80 + (r.rn * 17) % 820,
      service_date = (now() - ((r.rn % 300) || ' days')::interval)::date
    FROM r JOIN cs ON cs.rn = 1 + ((r.rn * 3) % 200) JOIN m ON m.rn = 1 + (r.rn % 5)
    WHERE t.finding_id = r.pk""",

    # ---- access: drive times, broadband, eligibility (chw/acc flows) --------------------
    f"""WITH cs AS (SELECT clinic_site_id, row_number() OVER (ORDER BY clinic_site_id) rn FROM synthetic.clinic_site),
         r AS (SELECT travel_time_id pk, row_number() OVER (ORDER BY travel_time_id) rn FROM synthetic.travel_time)
    UPDATE synthetic.travel_time t SET
      patient_zcta = ({arr(ZCTAS)})[1 + (r.rn % 8)],
      clinic_site_id = cs.clinic_site_id,
      drive_minutes = 5 + (r.rn * 7) % 116
    FROM r JOIN cs ON cs.rn = 1 + ((r.rn - 1) % 200) WHERE t.travel_time_id = r.pk""",

    f"""WITH r AS (SELECT coverage_id pk, row_number() OVER (ORDER BY coverage_id) rn FROM synthetic.broadband_coverage)
    UPDATE synthetic.broadband_coverage t SET
      county_fips = ({arr(FIPS)})[1 + (r.rn % 6)],
      zcta = ({arr(ZCTAS)})[1 + (r.rn % 8)],
      technology = CASE WHEN r.rn % 3 = 0 THEN 'fixed wireless' ELSE 'fiber' END,
      max_down_mbps = CASE WHEN r.rn % 5 < 2 THEN 4 + r.rn % 18 ELSE 100 + (r.rn * 9) % 840 END,
      served_flag = (r.rn % 5 >= 2)
    FROM r WHERE t.coverage_id = r.pk""",

    """WITH p AS (SELECT patient_id, row_number() OVER (ORDER BY patient_id) rn FROM synthetic.patient),
         r AS (SELECT check_id pk, row_number() OVER (ORDER BY check_id) rn FROM synthetic.eligibility_check)
    UPDATE synthetic.eligibility_check t SET
      patient_id = p.patient_id,
      payer = CASE WHEN r.rn % 3 = 0 THEN 'High Desert Health Plan' ELSE 'Nevada Medicaid MCO' END,
      coverage_status = CASE WHEN r.rn % 8 = 0 THEN 'inactive' ELSE 'active' END,
      response_code = CASE WHEN r.rn % 7 = 0 THEN 'AAA-72 no match' ELSE '271 ok' END,
      checked_at = now() - ((r.rn % 28) || ' days')::interval
    FROM r JOIN p ON p.rn = 1 + ((r.rn - 1) % 200) WHERE t.check_id = r.pk""",

    # ---- scheduling (chw_ctx_slots, acc_unconfirmed) -------------------------------------
    """WITH cs AS (SELECT clinic_site_id, row_number() OVER (ORDER BY clinic_site_id) rn FROM synthetic.clinic_site),
         r AS (SELECT schedule_id pk, row_number() OVER (ORDER BY schedule_id) rn FROM synthetic.schedule)
    UPDATE synthetic.schedule t SET
      clinic_site_id = cs.clinic_site_id, service_category = 'primary care'
    FROM r JOIN cs ON cs.rn = 1 + ((r.rn - 1) % 200) WHERE t.schedule_id = r.pk""",

    """WITH sc AS (SELECT schedule_id, row_number() OVER (ORDER BY schedule_id) rn FROM synthetic.schedule),
         r AS (SELECT slot_id pk, row_number() OVER (ORDER BY slot_id) rn FROM synthetic.slot)
    UPDATE synthetic.slot t SET
      schedule_id = sc.schedule_id,
      slot_start = date_trunc('hour', now()) + ((r.rn % 14) || ' days')::interval + ((8 + r.rn % 9) || ' hours')::interval,
      slot_end   = date_trunc('hour', now()) + ((r.rn % 14) || ' days')::interval + ((8 + r.rn % 9) || ' hours')::interval + interval '30 minutes',
      status = CASE WHEN r.rn % 4 = 0 THEN 'open' WHEN r.rn % 4 = 1 THEN 'booked' ELSE 'blocked' END,
      telehealth_flag = (r.rn % 3 = 0)
    FROM r JOIN sc ON sc.rn = 1 + ((r.rn - 1) % 200) WHERE t.slot_id = r.pk""",

    # slot_start is a text column (generator typing) - cast to compare
    """WITH p AS (SELECT patient_id, row_number() OVER (ORDER BY patient_id) rn FROM synthetic.patient),
         s AS (SELECT slot_id, slot_start, telehealth_flag, row_number() OVER (ORDER BY slot_id) rn FROM synthetic.slot),
         r AS (SELECT appointment_id pk, row_number() OVER (ORDER BY appointment_id) rn FROM synthetic.appointment)
    UPDATE synthetic.appointment t SET
      patient_id = p.patient_id, slot_id = s.slot_id,
      visit_mode = CASE WHEN s.telehealth_flag THEN 'telehealth' ELSE 'in person' END,
      status = CASE WHEN s.slot_start::timestamptz > now() THEN 'booked' ELSE 'completed' END,
      booked_via = CASE WHEN r.rn % 2 = 0 THEN 'SMS' ELSE 'call' END,
      no_show_risk = round(((r.rn * 11) % 100)::numeric / 100, 2)
    FROM r JOIN p ON p.rn = 1 + ((r.rn - 1) % 200) JOIN s ON s.rn = 1 + ((r.rn - 1) % 200)
    WHERE t.appointment_id = r.pk""",

    """WITH a AS (SELECT appointment_id, patient_id, row_number() OVER (ORDER BY appointment_id) rn FROM synthetic.appointment),
         r AS (SELECT message_id pk, row_number() OVER (ORDER BY message_id) rn FROM synthetic.reminder_message)
    UPDATE synthetic.reminder_message t SET
      appointment_id = a.appointment_id, patient_id = a.patient_id,
      channel = 'SMS',
      language = CASE WHEN r.rn % 10 < 3 THEN 'Spanish' ELSE 'English' END,
      reply = CASE WHEN r.rn % 20 < 9 THEN 'C' WHEN r.rn % 20 < 11 THEN 'R'
                   WHEN r.rn % 20 = 11 THEN 'STOP' ELSE NULL END,
      delivery_status = CASE WHEN r.rn % 25 = 0 THEN 'failed' ELSE 'delivered' END,
      sent_at = now() - ((r.rn % 48) || ' hours')::interval
    FROM r JOIN a ON a.rn = 1 + ((r.rn - 1) % 200) WHERE t.message_id = r.pk""",

    # ---- campaign hand-offs (cmo_close stats) --------------------------------------------
    """WITH p AS (SELECT patient_id, row_number() OVER (ORDER BY patient_id) rn FROM synthetic.patient),
         r AS (SELECT campaign_member_id pk, row_number() OVER (ORDER BY campaign_member_id) rn FROM synthetic.campaign_member)
    UPDATE synthetic.campaign_member t SET
      patient_id = p.patient_id, outreach_rank = r.rn,
      recommended_visit_mode = CASE WHEN r.rn % 3 = 0 THEN 'in person' ELSE 'telehealth' END,
      cuff_on_file = (r.rn % 5 < 3), booked_flag = (r.rn % 4 = 0)
    FROM r JOIN p ON p.rn = 1 + ((r.rn - 1) % 200) WHERE t.campaign_member_id = r.pk""",

    # ---- county metrics (st_county context) ----------------------------------------------
    f"""WITH r AS (SELECT county_metric_id pk, row_number() OVER (ORDER BY county_metric_id) rn FROM synthetic.county_metric)
    UPDATE synthetic.county_metric t SET
      county_fips = ({arr(FIPS)})[1 + (r.rn % 6)],
      metric_code = ({arr(['avoidable_ed_per_1000', 'low_value_dollars_k', 'pcp_visits_per_1000'])})[1 + (r.rn % 3)],
      metric_name = ({arr(['Avoidable ED per 1,000', 'Low-value care ($K/yr)', 'Primary care visits per 1,000'])})[1 + (r.rn % 3)],
      value = CASE ({arr(FIPS)})[1 + (r.rn % 6)]
                WHEN '32015' THEN 240 + (r.rn * 7) % 120   -- Lander runs hot
                WHEN '32027' THEN 230 + (r.rn * 5) % 110   -- Pershing runs hot
                ELSE 120 + (r.rn * 3) % 90 END,
      year = 2026, suppressed_flag = (r.rn % 17 = 0)
    FROM r WHERE t.county_metric_id = r.pk""",
]


def main():
    conn = psycopg2.connect(
        host=os.getenv("PG_HOST", "127.0.0.1"), port=os.getenv("PG_PORT", "5432"),
        dbname=os.getenv("PG_DB_V3", "rain_v3"),
        user=os.getenv("PG_ADMIN_USER", "postgres"), password=os.getenv("PG_ADMIN_PASSWORD", "root"))
    conn.autocommit = False
    with conn, conn.cursor() as cur:
        for i, sql in enumerate(STATEMENTS, 1):
            cur.execute(sql)
            print(f"  [{i:2}/{len(STATEMENTS)}] {cur.rowcount} rows")
    conn.close()
    print("curated", os.getenv("PG_DB_V3", "rain_v3"), "on port", os.getenv("PG_PORT", "5432"))


if __name__ == "__main__":
    main()
