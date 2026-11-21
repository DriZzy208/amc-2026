"""Builds the embedded data of Carnet Maison (skeleton, not implemented yet).

Runs once on a laptop, never in the app. Writes:
  assets/data/addresses.json  -> AddressRecord[]  (src/shared/domain/types.ts)
  assets/data/sectors.json    -> SectorRecord[]   (src/shared/data/types.ts)

Usage:
  python -m venv .venv && source .venv/bin/activate
  pip install -r scripts/data/requirements.txt
  python scripts/data/build_data.py

Steps follow docs/TECH.md, section "Pipeline de données".
"""

from __future__ import annotations

import json
import re
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CACHE = Path(__file__).resolve().parent / ".cache"  # downloaded raw files (git-ignored)
OUT = ROOT / "assets" / "data"

BOROUGHS = {
    # Official borough name in the datasets -> BoroughId used by the app
    "Ahuntsic-Cartierville": "ahuntsic-cartierville",
    "Le Plateau-Mont-Royal": "plateau-mont-royal",
    "Saint-Léonard": "saint-leonard",
}

SOURCES = {
    # Adresses ponctuelles (CSV or GeoJSON), CKAN resource fed5fd02-5535-458e-b13f-66e7a31a6d78
    "addresses": "TODO: download URL from donnees.montreal.ca/dataset/adresses-ponctuelles",
    # Vulnérabilité aux changements climatiques 2025, SHP C5 (25 m grid, Pluie_c5 / Crue_c5), ~44 MB
    "vulnerability": "TODO: download URL from donnees.montreal.ca/dataset/vulnerabilite-changements-climatiques",
    # Cuvettes de rétention 2021, simplified SHP, ~38 MB
    "basins": "TODO: download URL from donnees.montreal.ca/dataset/cuvettes-retention-eau-ruissellement",
    # Interventions SIM (incident type "Inondation"), for pastFloodCalls per sector
    "fire_calls": "TODO: download URL from donnees.montreal.ca/dataset/interventions-service-securite-incendie-montreal",
}


def normalize_street(raw: str) -> str:
    """Must match normalizeStreet() in src/shared/domain/address.ts exactly.

    Lowercase, accents removed, trailing " (XXX)" removed, multiple spaces collapsed, trimmed.
      "rue de Mentana  (MTL)"    -> "rue de mentana"
      "avenue du Mont-Royal Est" -> "avenue du mont-royal est"
    """
    # NFD + drop combining marks, like String.normalize("NFD") in TS (unidecode would also change "œ", "’").
    decomposed = unicodedata.normalize("NFD", raw)
    street = "".join(c for c in decomposed if unicodedata.category(c) != "Mn").lower()
    street = re.sub(r"\s*\([^)]*\)\s*$", "", street)
    return re.sub(r"\s+", " ", street).strip()


def to_address_key(civic: str, street: str) -> str:
    """Must match toAddressKey(): "3767" + "rue de Mentana" -> "3767|rue de mentana"."""
    return f"{civic.strip()}|{normalize_street(street)}"


def download_sources() -> None:
    """1. Download every file of SOURCES into CACHE (skip files already there)."""
    raise NotImplementedError


def load_addresses():
    """2. Load addresses, keep the 3 boroughs of BOROUGHS, build `key`, `civic` (ADDR_DE),
    `street` (GENERIQUE + SPECIFIQUE, display form), `borough`, `lat`, `lng` (WGS84, 5 decimals)."""
    raise NotImplementedError


def join_risk(addresses):
    """3. Spatial join (geopandas.sjoin, predicate="within") with the 25 m vulnerability grid:
    rain = Pluie_c5 (0-5), flood = Crue_c5 (0-5, 0 when missing), basin = point inside a basin polygon.
    Reproject both layers to the same CRS (EPSG:32188, MTM zone 8) before joining."""
    raise NotImplementedError


def aggregate_sectors(addresses):
    """5. Group addresses by sector (neighbourhood or 250 m square) and compute:
    rainRisk (dominant level), buildingsAtRisk (rain >= 3), buildingsProtected (backflow permit, see
    permits dataset with the same normalized key), pastFloodCalls (SIM "Inondation" in the polygon).
    Simplify each polygon (shapely simplify, ~20 m tolerance) and export it as a list of
    {"latitude", "longitude"} points."""
    raise NotImplementedError


def write_json(name: str, rows: list[dict]) -> None:
    """6. Write compact JSON into assets/data/ (target: < 5 MB in total)."""
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / name).write_text(json.dumps(rows, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


def main() -> None:
    download_sources()
    addresses = join_risk(load_addresses())
    write_json("addresses.json", addresses)
    write_json("sectors.json", aggregate_sectors(addresses))


if __name__ == "__main__":
    main()
