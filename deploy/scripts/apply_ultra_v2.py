"""Apply Version 2 (care management) to rain_v4: every database change it needs, in one idempotent script.

Reads rain-api/seed/ultra_v2_overlay.json (built by scripts/e2e/templatize_ultra_v2.py) and, in ONE transaction:

  schema (additive only: new nullable columns, new tables, new privileges; nothing is dropped or retyped)
    synthetic.medication          + drug_name, dose_mg, schedule, schedule_es   (illustrative; rxnorm_code is not touched)
    synthetic.care_plan           the care plan DEFINITION of a member (clinician, dose change, readings, lab, check-in)
                                  and its state (status draft -> active, written only by the flow)
    synthetic.care_plan_reading   the follow-up home readings the plan expects, each with its date; a reading becomes a
                                  fact (synthetic.remote_bp_reading) only when the flow stores it
    rain_app                      may read both tables, set the state columns, write a prescription and a pre-visit summary
  data
    synthetic.medication          the new columns of the member's two prescriptions, as the story states them before the visit
    synthetic.care_plan(_reading) the definition rows (state columns are never written here)
    ui_v4.dataset                 Version 2 configuration and templates under client_id rain_ultra_v2

What it never does: change or delete a ui_v4.dataset row of client_id 'rain' or 'rain_ui2' (checked before commit),
change an existing column of an existing row, or store an event of the story (the visit, the dose change, the
check-in, the follow-up readings, the pre-visit summary): those are written by POST /api/v4/flow/* during the demo
and undone by /flow/reset.

Re-running changes nothing: each step first looks at what is there and writes only a difference. A database that is
regenerated or restored from deploy/initdb does not have these objects: run this script again after loading it.

The flow log: every POST /api/v4/flow/* writes synthetic.flow_event and reads it back, so the application role needs
SELECT on it. A database loaded from deploy/initdb lacks that grant (scripts/e2e/synth/gen_load.py grants SELECT on all
tables before it creates flow_event), so the write-back flow fails there for the code that runs today as well. This
script reports it and leaves it alone: granting it switches the write-backs on for every backend on that database.
Pass --grant-flow-log to grant it.

Usage (repo root):   python deploy/scripts/apply_ultra_v2.py [--dry-run] [--grant-flow-log] [overlay.json]
Connection: PG_HOST / PG_PORT / PG_DB_V4 (default rain_v4) / PG_ADMIN_USER / PG_ADMIN_PASSWORD
(defaults 127.0.0.1 / 5432 / rain_v4 / postgres / root).
"""
import json
import os
import sys
from pathlib import Path

import psycopg2
from psycopg2.extras import Json, execute_values

ROOT = Path(__file__).resolve().parents[2]
ARGS = [a for a in sys.argv[1:] if not a.startswith("--")]
DRY_RUN = "--dry-run" in sys.argv[1:]
GRANT_FLOW_LOG = "--grant-flow-log" in sys.argv[1:]
SEED = Path(ARGS[0]) if ARGS else ROOT / "rain-api/seed/ultra_v2_overlay.json"
PROTECTED_CLIENTS = ("rain", "rain_ui2")       # what the running UIs read: never written here
APP_ROLE = "rain_app"

MEDICATION_COLUMNS = {
    "drug_name": ("text", "Illustrative drug name of the Version 2 story (synthetic). rxnorm_code is left as generated and may not match it."),
    "dose_mg": ("numeric", "Illustrative dose in mg (synthetic)."),
    "schedule": ("text", "Illustrative schedule, English (synthetic)."),
    "schedule_es": ("text", "Illustrative schedule, Spanish (synthetic)."),
}

TABLES = {
    "care_plan": ("""
        CREATE TABLE synthetic.care_plan (
            care_plan_id          text PRIMARY KEY,
            patient_id            text NOT NULL REFERENCES synthetic.patient(patient_id),
            provider_id           text NOT NULL REFERENCES synthetic.provider(provider_id),
            measure_code          text REFERENCES synthetic.quality_measure(measure_code),
            medication_id         text REFERENCES synthetic.medication(medication_id),
            new_dose_mg           numeric,
            new_schedule          text,
            new_schedule_es       text,
            adherence_note        text,
            adherence_note_es     text,
            daily_reading_days    integer,
            advice                text,
            advice_es             text,
            lab_date              date,
            lab_where             text,
            lab_where_es          text,
            checkin_date          date,
            checkin_assignee      text,
            status                text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active')),
            activated_at          timestamp,
            active_medication_id  text
        )""",
        "Illustrative synthetic data. A member's care plan DEFINITION (the clinician, the prescription it changes and the new dose, "
        "home readings, advice, lab, check-in). status/activated_at/active_medication_id are its state: written only by the "
        "write-back flow (POST /api/v4/flow/visit) and reset by /flow/reset."),
    "care_plan_reading": ("""
        CREATE TABLE synthetic.care_plan_reading (
            care_plan_reading_id  text PRIMARY KEY,
            care_plan_id          text NOT NULL REFERENCES synthetic.care_plan(care_plan_id),
            seq                   integer NOT NULL,
            reading_date          date NOT NULL,
            systolic              integer NOT NULL,
            diastolic             integer NOT NULL,
            device_type           text NOT NULL DEFAULT 'home cuff',
            recorded_reading_id   text,
            UNIQUE (care_plan_id, seq)
        )""",
        "Illustrative synthetic data. The follow-up home readings a care plan expects, each with its date. Not facts: a reading is "
        "stored in synthetic.remote_bp_reading only by the write-back flow (hand-off checkin7, /flow/followup), which sets "
        "recorded_reading_id; /flow/reset clears it."),
}
STATE_COLUMNS = {"care_plan": ("status", "activated_at", "active_medication_id"), "care_plan_reading": ("recorded_reading_id",)}

# (table, privilege, column or None): the least the flow needs
GRANTS = [
    ("care_plan", "SELECT", None), ("care_plan_reading", "SELECT", None),
    *[("care_plan", "UPDATE", c) for c in STATE_COLUMNS["care_plan"]],
    ("care_plan_reading", "UPDATE", "recorded_reading_id"),
    ("medication", "INSERT", None), ("medication", "DELETE", None), ("medication", "UPDATE", "end_date"),
    ("previsit_summary", "INSERT", None), ("previsit_summary", "DELETE", None),
]

_PROTECTED_SQL = """
SELECT client_id, count(*), max(loaded_at)::text,
       md5(string_agg(section || '/' || key || ':' || md5(payload::text), ',' ORDER BY section, key))
FROM ui_v4.dataset WHERE client_id IN %s GROUP BY client_id ORDER BY client_id"""
_MEDICATION_SQL = """
SELECT count(*), md5(string_agg(concat_ws('|', medication_id, patient_id, rxnorm_code, start_date, end_date, adherence_ratio), ','
                                ORDER BY medication_id))
FROM synthetic.medication"""


def one(cur, sql, args=()):
    cur.execute(sql, args)
    r = cur.fetchone()
    return r[0] if r else None


def schema(cur, did: list, notes: list) -> None:
    for column, (kind, comment) in MEDICATION_COLUMNS.items():
        if not one(cur, """SELECT 1 FROM information_schema.columns WHERE table_schema = 'synthetic' AND table_name = 'medication'
                           AND column_name = %s""", (column,)):
            cur.execute(f"ALTER TABLE synthetic.medication ADD COLUMN {column} {kind}")
            cur.execute(f"COMMENT ON COLUMN synthetic.medication.{column} IS %s", (comment,))
            did.append(f"added nullable column synthetic.medication.{column} ({kind})")
    for table, (ddl, comment) in TABLES.items():
        if not one(cur, "SELECT to_regclass(%s) IS NOT NULL", (f"synthetic.{table}",)):
            cur.execute(ddl)
            cur.execute(f"COMMENT ON TABLE synthetic.{table} IS %s", (comment,))
            did.append(f"created table synthetic.{table}")
    if not one(cur, "SELECT 1 FROM pg_roles WHERE rolname = %s", (APP_ROLE,)):
        return
    for table, privilege, column in GRANTS:
        name = f"synthetic.{table}"
        if column:
            has = one(cur, "SELECT has_column_privilege(%s, %s, %s, %s)", (APP_ROLE, name, column, privilege))
        else:
            has = one(cur, "SELECT has_table_privilege(%s, %s, %s)", (APP_ROLE, name, privilege))
        if not has:
            cur.execute(f"GRANT {privilege}{f' ({column})' if column else ''} ON {name} TO {APP_ROLE}")
            did.append(f"granted {privilege}{f' ({column})' if column else ''} on {name} to {APP_ROLE}")
    # the flow log (see the module text): reported, and granted only when asked
    if one(cur, "SELECT to_regclass('synthetic.flow_event') IS NOT NULL") and             not one(cur, "SELECT has_table_privilege(%s, 'synthetic.flow_event', 'SELECT')", (APP_ROLE,)):
        if GRANT_FLOW_LOG:
            cur.execute(f"GRANT SELECT ON synthetic.flow_event TO {APP_ROLE}")
            did.append(f"granted SELECT on synthetic.flow_event to {APP_ROLE} (the write-back flow now works for that role)")
        else:
            notes.append(f"{APP_ROLE} cannot read synthetic.flow_event: every POST /api/v4/flow/* fails for that role on this database "
                         "(today's code included). Not changed here; pass --grant-flow-log to grant it.")


def upsert(cur, table: str, key: str, rows: list, did: list, label: str) -> None:
    """Insert the definition rows, or update the definition columns that differ. State columns are never written."""
    for row in rows:
        row = {k: v for k, v in row.items() if k not in STATE_COLUMNS.get(table, ())}
        cols = [c for c in row if c != key]
        cur.execute(f"SELECT {', '.join(cols)} FROM synthetic.{table} WHERE {key} = %s", (row[key],))
        now = cur.fetchone()
        if now is None:
            cur.execute(f"INSERT INTO synthetic.{table} ({', '.join(row)}) VALUES ({', '.join(['%s'] * len(row))})", list(row.values()))
            did.append(f"inserted {label} {row[key]}")
            continue
        sets = ", ".join(f"{c} = %s" for c in cols)
        distinct = " OR ".join(f"{c} IS DISTINCT FROM %s" for c in cols)
        cur.execute(f"UPDATE synthetic.{table} SET {sets} WHERE {key} = %s AND ({distinct})",
                    [*[row[c] for c in cols], row[key], *[row[c] for c in cols]])
        if cur.rowcount:
            did.append(f"updated {label} {row[key]}")


def medication(cur, rows: list, did: list) -> None:
    """Only the new nullable columns of existing prescriptions; the generated columns stay as they are."""
    for row in rows:
        cols = [c for c in MEDICATION_COLUMNS if c in row]
        if not one(cur, "SELECT 1 FROM synthetic.medication WHERE medication_id = %s AND patient_id = %s",
                   (row["medication_id"], row["patient_id"])):
            raise SystemExit(f"prescription {row['medication_id']} of {row['patient_id']} is not in synthetic.medication: nothing was changed")
        sets = ", ".join(f"{c} = %s" for c in cols)
        distinct = " OR ".join(f"{c} IS DISTINCT FROM %s" for c in cols)
        cur.execute(f"UPDATE synthetic.medication SET {sets} WHERE medication_id = %s AND ({distinct})",
                    [*[row[c] for c in cols], row["medication_id"], *[row[c] for c in cols]])
        if cur.rowcount:
            did.append(f"described prescription {row['medication_id']}: " + ", ".join(f"{c}={row[c]!r}" for c in cols if row[c] is not None))


def ui_rows(cur, client: str, sections: dict, did: list) -> int:
    rows = [(client, section, key, Json(value)) for section, entries in sections.items() for key, value in entries.items()]
    changed = execute_values(cur, """INSERT INTO ui_v4.dataset (client_id, section, key, payload) VALUES %s
                                     ON CONFLICT (client_id, section, key)
                                     DO UPDATE SET payload = EXCLUDED.payload, loaded_at = now()
                                     WHERE ui_v4.dataset.payload IS DISTINCT FROM EXCLUDED.payload
                                     RETURNING section, key, (xmax = 0)""", rows, fetch=True)
    for section, key, inserted in changed:
        did.append(f"{'loaded' if inserted else 'updated'} ui_v4.dataset {client} {section}/{key}")
    cur.execute("DELETE FROM ui_v4.dataset WHERE client_id = %s AND (section, key) NOT IN %s RETURNING section, key",
                (client, tuple((r[1], r[2]) for r in rows)))
    for section, key in cur.fetchall():
        did.append(f"removed ui_v4.dataset {client} {section}/{key} (no longer in the seed)")
    return len(rows)


def main() -> int:
    seed = json.loads(SEED.read_text(encoding="utf-8"))
    client, definition = seed["clientId"], seed["definition"]
    if client in PROTECTED_CLIENTS:
        raise SystemExit(f"refusing to load under client_id {client!r}: that is what the running UIs read")
    conn = psycopg2.connect(host=os.getenv("PG_HOST", "127.0.0.1"), port=os.getenv("PG_PORT", "5432"),
                            dbname=os.getenv("PG_DB_V4", "rain_v4"), user=os.getenv("PG_ADMIN_USER", "postgres"),
                            password=os.getenv("PG_ADMIN_PASSWORD", "root"))
    did: list = []
    notes: list = []
    try:
        with conn.cursor() as cur:
            cur.execute("SET LOCAL lock_timeout = '10s'")      # never hang behind the running stack
            for needed in ("ui_v4.dataset", "synthetic.medication", "synthetic.patient", "synthetic.provider"):
                if not one(cur, "SELECT to_regclass(%s) IS NOT NULL", (needed,)):
                    raise SystemExit(f"{needed} does not exist: load rain_v4 and the v0.4 UI data first")
            cur.execute(_PROTECTED_SQL, (PROTECTED_CLIENTS,))
            protected = cur.fetchall()
            cur.execute(_MEDICATION_SQL)
            generated = cur.fetchone()

            schema(cur, did, notes)
            medication(cur, definition["medication"], did)
            upsert(cur, "care_plan", "care_plan_id", definition["care_plan"], did, "care plan")
            upsert(cur, "care_plan_reading", "care_plan_reading_id", definition["care_plan_reading"], did, "plan reading")
            n = ui_rows(cur, client, seed["sections"], did)

            cur.execute(_PROTECTED_SQL, (PROTECTED_CLIENTS,))
            assert cur.fetchall() == protected, "ui_v4.dataset rows of client_id rain / rain_ui2 changed: rolled back"
            cur.execute(_MEDICATION_SQL)
            assert cur.fetchone() == generated, "generated columns of synthetic.medication changed: rolled back"

            cur.execute("SELECT care_plan_id, patient_id, provider_id, status FROM synthetic.care_plan ORDER BY 1")
            plans = cur.fetchall()
            cur.execute("SELECT count(*), count(recorded_reading_id) FROM synthetic.care_plan_reading")
            readings = cur.fetchone()
            cur.execute("SELECT section, count(*) FROM ui_v4.dataset WHERE client_id = %s GROUP BY 1 ORDER BY 1", (client,))
            sections = cur.fetchall()
        if DRY_RUN:
            conn.rollback()
        else:
            conn.commit()
    except BaseException:
        conn.rollback()
        raise
    finally:
        conn.close()

    target = f"{os.getenv('PG_DB_V4', 'rain_v4')} at {os.getenv('PG_HOST', '127.0.0.1')}:{os.getenv('PG_PORT', '5432')}"
    print(f"Version 2 on {target} from {SEED.name}" + (" (dry run: rolled back)" if DRY_RUN else ""))
    if did:
        print(f"{len(did)} change(s):")
        for line in did:
            print("  " + line)
    else:
        print("no changes: the database already has all of it")
    print(f"ui_v4.dataset client_id {client}: {n} rows (" + ", ".join(f"{s} {c}" for s, c in sections) + ")")
    for plan_id, patient, provider, status in plans:
        print(f"care plan {plan_id}: member {patient}, clinician {provider}, status {status}; "
              f"{readings[0]} planned readings, {readings[1]} stored by the flow")
    for c, count, loaded, _digest in protected:
        print(f"client_id {c!r} untouched: {count} rows, last loaded {loaded}")
    print(f"synthetic.medication generated columns untouched: {generated[0]} rows")
    for note in notes:
        print("NOTE: " + note)
    return 0


if __name__ == "__main__":
    sys.exit(main())
