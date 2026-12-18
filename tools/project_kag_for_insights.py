"""Step 3 (build -> run time): present the factory's KAG release in the shape the Insights Server reads.

WHY THIS EXISTS (found by comparing the two modules, neither of which is changed):
  * the KAG factory (dif-knowledge-gathering-agents, kag-build skill) writes the use-case KAG as
        (:Enterprise:Class)-[:MAPS_TO]->(:Enterprise:Table)-[:HAS_COLUMN]->(:Enterprise:Column)
        (:Enterprise:Column)-[:REFERENCES {target_column}]->(:Enterprise:Table)
  * the Insights Server (dif-insights-server-agents, catalog/kag_neo4j.py, schema "dif") reads
        (:Concept {name, synonyms, definition})-[:MAPS_TO]->(:Entity {table, schema})
        (:Entity)-[:HAS_ATTRIBUTE]->(:Attribute {name, type, position, is_primary_key})
        (:Entity)-[:REFERENCES {from_column, to_column}]->(:Entity)
  Different labels, so the server finds nothing in the factory's graph and silently takes its catalog fallback.

WHAT IT DOES: reads the factory's latest release in the KAG database (read-only on its nodes) and writes the second view
into the SAME database, every projected node carrying `projected_from = <kag_id>@<release>`. The factory's own nodes are
never modified. Re-running first deletes the earlier projection (only nodes that have `projected_from`).

    python tools/project_kag_for_insights.py [--kag-id rain:<use case of the active PRD profile>] [--release rel-...]

Works inside the active profile's own KAG database (v0.2: rain-v02-kag); the PRD v0.4 database is only touched when the profile
is v0.4.
"""
from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

import yaml

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import load_env, neo4j_driver, pg_connect, prd_version, profile_dir, targets  # noqa: E402

_CAMEL = re.compile(r"(?<=[a-z0-9])(?=[A-Z])")


def words(label: str) -> str:
    """'ClinicSite' / 'clinic_site' -> 'clinic site'."""
    return _CAMEL.sub(" ", label).replace("_", " ").strip().lower()


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--kag-id", default=f"rain:{targets()['use_case']}")
    ap.add_argument("--release", default=None, help="default: the only / newest release of the kag id")
    args = ap.parse_args()
    env = load_env(".env")
    db = env["RAIN_KAG_DB_NAME"]
    maps = yaml.safe_load((profile_dir() / "kag_concept_maps.yaml").read_text(encoding="utf-8"))["concepts"]

    # column order: the real database is the authority on position (the factory's HAS_COLUMN edges carry none)
    with pg_connect(env) as c:
        position = {(t, col): p for t, col, p in c.execute(
            "select table_name, column_name, ordinal_position from information_schema.columns where table_schema='public'")}

    d = neo4j_driver(env)
    with d.session(database=db) as s:
        releases = [r["r"] for r in s.run(
            "MATCH (t:Enterprise:Table {kag_id:$k}) RETURN t.release AS r, count(*) AS n ORDER BY n DESC", k=args.kag_id)]
        if not releases:
            print(f"no Table nodes for {args.kag_id} in {db}: run tools/run_kag_build.py first")
            return 1
        release = args.release or releases[0]
        scope = {"k": args.kag_id, "r": release}

        tables = {r["t"]: r for r in s.run(
            "MATCH (t:Enterprise:Table {kag_id:$k, release:$r}) RETURN t.name AS t", **scope)}
        cols = list(s.run(
            "MATCH (t:Enterprise:Table {kag_id:$k, release:$r})-[:HAS_COLUMN]->(c:Enterprise:Column) "
            "RETURN t.name AS t, c.name AS name, c.data_type AS type, c.primary_key AS pk, c.nullable AS nullable", **scope))
        refs = list(s.run(
            "MATCH (t:Enterprise:Table {kag_id:$k, release:$r})-[:HAS_COLUMN]->(c:Enterprise:Column)-[r:REFERENCES]->(rt:Enterprise:Table) "
            "RETURN t.name AS lt, c.name AS lc, rt.name AS rt, r.target_column AS target", **scope))
        classes = list(s.run(
            "MATCH (c:Enterprise:Class {kag_id:$k, release:$r})-[:MAPS_TO]->(t:Enterprise:Table) "
            "RETURN c.name AS cls, t.name AS t, c.evidence AS evidence, c.description AS description", **scope))

        # ---- concepts ---------------------------------------------------------------------------------
        concepts: dict[str, dict] = {}

        def add(name: str, tabs: list[str], synonyms=(), definition="") -> None:
            key = name.lower()
            cur = concepts.setdefault(key, {"name": name.lower(), "synonyms": [], "definition": definition, "tables": []})
            cur["tables"] = sorted(set(cur["tables"]) | set(tabs))
            cur["synonyms"] = sorted({x.lower() for x in (*cur["synonyms"], *synonyms)} - {cur["name"]})
            cur["definition"] = cur["definition"] or definition

        for r in classes:  # one concept per ontology class: the PRD's own sentence is its definition
            ev = r["evidence"] or []
            sentence = (ev[0] if isinstance(ev, list) and ev else (r["description"] or "")).strip()
            definition = f"PRD {prd_version()}: {sentence}"[:300] if sentence else f"{words(r['cls'])} (table {r['t']}), an entity of PRD {prd_version()}."
            add(words(r["cls"]), [r["t"]], definition=definition)
        for t in tables:  # and one per table name, so a question that names the table finds it
            add(words(t), [t], definition="")
        missing = set()
        for m in maps:
            known = [t for t in m["tables"] if t in tables]
            missing |= set(m["tables"]) - set(known)
            if known:
                add(m["term"], known, m.get("synonyms", ()), m.get("definition", ""))
        # a table concept without a definition gets the table's PRD class sentence, or a plain one
        for cpt in concepts.values():
            cpt["definition"] = cpt["definition"] or f"Table {cpt['tables'][0]} of the RAIN data layer."

        # ---- write the projection --------------------------------------------------------------------
        tag = f"{args.kag_id}@{release}"
        removed = s.run("MATCH (n) WHERE n.projected_from IS NOT NULL DETACH DELETE n RETURN count(n) AS n").single()
        s.run("UNWIND $rows AS r CREATE (:Entity {key: 'entity:' + r.t, table: r.t, schema: 'public', projected_from: $tag})",
              rows=[{"t": t} for t in tables], tag=tag).consume()
        s.run("UNWIND $rows AS r MATCH (e:Entity {table: r.t, projected_from: $tag}) "
              "CREATE (e)-[:HAS_ATTRIBUTE]->(:Attribute {key: 'attr:' + r.t + '.' + r.name, name: r.name, type: r.type, position: r.pos, "
              "is_primary_key: r.pk, nullable: r.nullable, projected_from: $tag})",
              rows=[{"t": c["t"], "name": c["name"], "type": c["type"] or "unknown", "pos": position.get((c["t"], c["name"]), 0),
                     "pk": bool(c["pk"]), "nullable": bool(c["nullable"])} for c in cols], tag=tag).consume()
        ref_rows = [{"lt": r["lt"], "lc": r["lc"], "rt": r["rt"], "rc": (r["target"] or "").split(".")[-1]} for r in refs if r["target"]]
        # The factory infers some joins by name (e.g. standing_order.patient_id -> patient.id) that the real schema does not have.
        # The Insights Server refuses a join hint naming an unknown column (CatalogError at the first question), so each edge is
        # checked against the real database: a same-named key column is used when the stated one does not exist, else the edge is dropped.
        repaired, dropped = [], []
        for r in ref_rows:
            if (r["rt"], r["rc"]) not in position:
                if (r["rt"], r["lc"]) in position:
                    repaired.append(f"{r['lt']}.{r['lc']} -> {r['rt']}.{r['rc']} => {r['rt']}.{r['lc']}")
                    r["rc"] = r["lc"]
                else:
                    dropped.append(f"{r['lt']}.{r['lc']} -> {r['rt']}.{r['rc']}")
        ref_rows = [r for r in ref_rows if (r["rt"], r["rc"]) in position and (r["lt"], r["lc"]) in position]
        if repaired or dropped:
            print("join repair against the real schema: repaired", repaired, "dropped", dropped)
        s.run("UNWIND $rows AS r MATCH (a:Entity {table: r.lt, projected_from: $tag}), (b:Entity {table: r.rt, projected_from: $tag}) "
              "CREATE (a)-[:REFERENCES {from_column: r.lc, to_column: r.rc, projected_from: $tag}]->(b)", rows=ref_rows, tag=tag).consume()
        s.run("UNWIND $rows AS r CREATE (c:Concept {key: 'concept:' + r.name, name: r.name, synonyms: r.synonyms, definition: r.definition, projected_from: $tag}) "
              "WITH c, r UNWIND r.tables AS t MATCH (e:Entity {table: t, projected_from: $tag}) CREATE (c)-[:MAPS_TO {projected_from: $tag}]->(e)",
              rows=list(concepts.values()), tag=tag).consume()
        stats = {k: s.run(q).single()["n"] for k, q in {
            "Concept": "MATCH (n:Concept) WHERE n.projected_from IS NOT NULL RETURN count(n) AS n",
            "Entity": "MATCH (n:Entity) RETURN count(n) AS n", "Attribute": "MATCH (n:Attribute) RETURN count(n) AS n",
            "HAS_ATTRIBUTE": "MATCH ()-[r:HAS_ATTRIBUTE]->() RETURN count(r) AS n", "REFERENCES(projected)": "MATCH ()-[r:REFERENCES]->() WHERE r.projected_from IS NOT NULL RETURN count(r) AS n",
            "MAPS_TO(projected)": "MATCH ()-[r:MAPS_TO]->() WHERE r.projected_from IS NOT NULL RETURN count(r) AS n"}.items()}
    d.close()
    print(f"projected {args.kag_id} release {release} into database {db}: {stats}")
    if missing:
        print("concept-map tables not in the release (skipped):", sorted(missing))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
