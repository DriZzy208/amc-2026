"""Writes assets/data/siteFlags.json: old quarries and listed contaminated land per address.

Runs on a laptop, never in the app, after build_data.py. Both files are downloaded by hand from
donnees.montreal.ca.

Usage:
  python scripts/data/build_site_flags.py quarries.geojson contaminated.json [--report]

Only address keys are kept. Owner names and free-text comments of the contaminated land list never
reach the app. `keysHash` lets the app refuse this file if addresses.json was rebuilt without it.
"""

from __future__ import annotations

import json
import re
import sys
import unicodedata
from collections import defaultdict
from pathlib import Path

import geopandas as gpd

sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_hazards import ADDRESSES, keys_hash  # noqa: E402

OUTPUT = ADDRESSES.parent / "siteFlags.json"
GRID_CRS = "EPSG:2950"
NEAR_DISTANCE_M = 100
APPROXIMATE_OUTLINE = "Délimitation polygonale"  # the other value is an undetermined point

BOROUGHS = {
    "Ahuntsic-Cartierville": "ahuntsic-cartierville",
    "Le Plateau-Mont-Royal": "plateau-mont-royal",
    "Saint-Léonard": "saint-leonard",
}
STREET_TYPES = {
    "allée", "autoroute", "avenue", "boulevard", "carré", "chemin", "cours", "croissant", "impasse",
    "montée", "parc", "passage", "place", "promenade", "rang", "rue", "ruelle", "square", "terrasse",
}  # fmt: skip

CIVIC = r"\d{1,3} \d{3}[A-Za-z]?|\d+[A-Za-z]?"
CIVIC_SPEC = re.compile(rf"^\s*({CIVIC})(?:\s*(?:-|à)\s*({CIVIC}))?(?:\s*,\s*|\s+et\s+)")
NEXT_ADDRESS = re.compile(r"\s+et\s+(?=\d[\d ]*[A-Za-z]?\s*,\s*(?:rue|avenue|boulevard|chemin|place)\b)", re.I)


def fold(text: str) -> str:
    text = unicodedata.normalize("NFD", text.replace("’", "'"))
    text = "".join(c for c in text if unicodedata.category(c) != "Mn").lower()
    return re.sub(r"\s+", " ", re.sub(r"'\s+", "'", text)).strip()


def street_parts(street: str) -> tuple[str | None, str]:
    """("rue", "mentana") for "rue de Mentana" as for "de Mentana, rue"."""
    types = {fold(t) for t in STREET_TYPES}
    text = fold(street)
    kind = None
    if "," in text:
        name, last = (part.strip() for part in text.rsplit(",", 1))
        if last in types:
            kind, text = last, name
    if kind is None:
        words = text.split(" ")
        if words[0] in types and len(words) > 1:
            kind, text = words[0], " ".join(words[1:])
        elif words[-1] in types and len(words) > 1:
            kind, text = words[-1], " ".join(words[:-1])
    name = re.sub(r"^(de la |de l'|du |des |de |d')", "", text).strip()
    # The list also writes "Henri Julien" for "Henri-Julien".
    return kind, name.replace("-", " ")


def clean_civic(civic: str) -> str:
    return civic.replace(" ", "").lower()


def parse_addresses(raw: str) -> list[tuple[str, str | None, str]]:
    """Explicit civic numbers and range ends: a range does not prove each number in between."""
    text = re.sub(r"\s+Arrond.*$", "", raw.strip(), flags=re.I)
    parsed = []
    for chunk in re.split(r";|\s{2,}", text):
        # Drops the city and postal code, and spells out the one abbreviated street type.
        chunk = re.sub(r",?\s*(?:Montréal|Québec|Qc)\b.*$", "", chunk, flags=re.I)
        chunk = re.sub(r"\bboul\.", "boulevard", chunk, flags=re.I)
        for segment in NEXT_ADDRESS.split(chunk):
            civics: list[str] = []
            rest = segment.strip()
            while match := CIVIC_SPEC.match(rest):
                civics += [clean_civic(c) for c in match.groups() if c]
                rest = rest[match.end() :]
            if not civics:
                # "5425 rue de Mentana", with no comma after the number.
                match = re.match(rf"^\s*({CIVIC})(?:\s*(?:-|à)\s*({CIVIC}))?\s+(.+)$", rest)
                if not match:
                    continue
                civics = [clean_civic(c) for c in match.groups()[:2] if c]
                rest = match.group(3)
            kind, name = street_parts(rest)
            parsed += [(civic, kind, name) for civic in civics]
    return parsed


def contaminated_keys(path: str, records: list[dict]) -> tuple[list[str], dict]:
    rows = json.loads(Path(path).read_bytes().decode("cp1252"), strict=False)
    index: dict[tuple[str, str, str | None, str], set[str]] = defaultdict(set)
    any_type: dict[tuple[str, str, str], set[str]] = defaultdict(set)
    for record in records:
        kind, name = street_parts(record["street"])
        civic = clean_civic(record["civic"])
        index[(record["borough"], civic, kind, name)].add(record["key"])
        any_type[(record["borough"], civic, name)].add(record["key"])

    keys: set[str] = set()
    report = {"rows": 0, "withAddress": 0, "matchedRows": 0, "matches": [], "unmatched": []}
    for row in rows:
        borough = BOROUGHS.get(row.get("ARRONDISSEMENT", "").strip())
        if not borough:
            continue
        report["rows"] += 1
        address = row.get("ADRESSE", "").strip()
        if not address:
            continue
        report["withAddress"] += 1
        found: set[str] = set()
        for civic, kind, name in parse_addresses(address):
            exact = index.get((borough, civic, kind, name), set()) if kind else set()
            loose = any_type.get((borough, civic, name), set())
            # Without an exact street type, accept only one possible address.
            found |= exact or (loose if len(loose) == 1 else set())
        if found:
            report["matchedRows"] += 1
            report["matches"].append((address, sorted(found)))
            keys |= found
        else:
            report["unmatched"].append(address)
    return sorted(keys), report


def quarry_keys(path: str, records: list[dict]) -> tuple[list[str], list[str]]:
    points = gpd.GeoDataFrame(
        {"key": [r["key"] for r in records]},
        geometry=gpd.points_from_xy([r["lng"] for r in records], [r["lat"] for r in records]),
        crs="EPSG:4326",
    ).to_crs(GRID_CRS)
    sites = gpd.read_file(path).to_crs(GRID_CRS)
    outlines = sites[sites["Localisation_precision"].str.startswith(APPROXIMATE_OUTLINE)]
    inside = set(gpd.sjoin(points, outlines[["geometry"]], predicate="within")["key"])
    near = set(gpd.sjoin_nearest(points, sites[["geometry"]], max_distance=NEAR_DISTANCE_M)["key"])
    return sorted(inside), sorted(near - inside)


def main() -> None:
    args = [a for a in sys.argv[1:] if a != "--report"]
    if len(args) != 2:
        sys.exit(__doc__)
    records = json.loads(ADDRESSES.read_text(encoding="utf-8"))
    inside, near = quarry_keys(args[0], records)
    contaminated, report = contaminated_keys(args[1], records)
    payload = {
        "count": len(records),
        "keysHash": keys_hash([r["key"] for r in records]),
        "quarryInside": inside,
        "quarryNear": near,
        "contaminated": contaminated,
    }
    OUTPUT.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"{OUTPUT.name}: {OUTPUT.stat().st_size} octets")
    print(f"carrières: {len(inside)} dans un contour, {len(near)} à moins de {NEAR_DISTANCE_M} m")
    print(
        f"terrains: {report['rows']} inscriptions, {report['withAddress']} avec adresse, "
        f"{report['matchedRows']} reliées, {len(contaminated)} adresses"
    )
    if "--report" in sys.argv:
        print(json.dumps({k: report[k] for k in ("matches", "unmatched")}, ensure_ascii=False, indent=0))


if __name__ == "__main__":
    main()
