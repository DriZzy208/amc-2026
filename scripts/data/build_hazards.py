"""Writes assets/data/hazards.json: storm and drought levels for every embedded address.

Runs on a laptop, never in the app, after build_data.py. The grid is the City's "Vulnérabilités aux
changements climatiques 2025, SHP C5", downloaded by hand.

Usage:
  python scripts/data/build_hazards.py path/to/Vuln_DO_2025_c5.shp

Each level is one character at the address's position in addresses.json, which adds about 100 KB
instead of about 1 MB of repeated keys. "?" means no grid cell within 25 m: unknown, never 0.
`keysHash` lets the app refuse this file if addresses.json was rebuilt without it.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

import geopandas as gpd

ROOT = Path(__file__).resolve().parents[2]
ADDRESSES = ROOT / "assets" / "data" / "addresses.json"
OUTPUT = ROOT / "assets" / "data" / "hazards.json"
MAX_CELL_DISTANCE_M = 25  # same tolerance as join_risk() in build_data.py


def keys_hash(keys: list[str]) -> int:
    """FNV-1a over the keys. Must match keysHash() in src/features/batiment/climateHazards.ts."""
    value = 0x811C9DC5
    for key in keys:
        for char in key + "\n":
            value = ((value ^ ord(char)) * 0x01000193) & 0xFFFFFFFF
    return value


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    records = json.loads(ADDRESSES.read_text(encoding="utf-8"))
    keys = [record["key"] for record in records]
    points = gpd.GeoDataFrame(
        {"position": range(len(records))},
        geometry=gpd.points_from_xy([r["lng"] for r in records], [r["lat"] for r in records]),
        crs="EPSG:4326",
    ).to_crs("EPSG:2950")
    minx, miny, maxx, maxy = points.total_bounds
    margin = MAX_CELL_DISTANCE_M
    grid = gpd.read_file(
        sys.argv[1],
        columns=["Temp_c5", "Sech_c5"],
        bbox=(minx - margin, miny - margin, maxx + margin, maxy + margin),
        engine="pyogrio",
    ).to_crs("EPSG:2950")
    joined = gpd.sjoin_nearest(points, grid, how="left", max_distance=MAX_CELL_DISTANCE_M)
    joined = joined[~joined.index.duplicated()].sort_index()

    encode = lambda column: "".join("?" if v != v else str(int(v)) for v in joined[column])
    payload = {
        "count": len(keys),
        "keysHash": keys_hash(keys),
        "storm": encode("Temp_c5"),
        "drought": encode("Sech_c5"),
    }
    OUTPUT.write_text(json.dumps(payload, separators=(",", ":")), encoding="utf-8")
    print(f"{OUTPUT.name}: {len(keys)} adresses, {OUTPUT.stat().st_size} octets")


if __name__ == "__main__":
    main()
