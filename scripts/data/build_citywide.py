"""Builds compact address files for the 16 boroughs and 14 linked cities outside addresses.json.

addresses.json stays untouched: hazards, siteFlags and localContext depend on its exact order.
The sources are files downloaded by hand from donnees.montreal.ca (CC-BY, Ville de Montréal):
this script makes no network request.

Writes:
  assets/data/citywide/index.json      boroughs, street index, keys shared by several boroughs
  assets/data/citywide/<borough>.json  addresses of one borough, loaded on demand by the app
  src/shared/data/citywideShards.ts    static require() map (Metro cannot require a dynamic path)

Usage:
  python scripts/data/build_citywide.py [--downloads ~/Downloads]
"""

from __future__ import annotations

import argparse
import json
import re
import unicodedata
from pathlib import Path

import geopandas as gpd
import pandas as pd

from build_data import display_street, text, to_address_key

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "assets" / "data" / "citywide"
SHARDS_TS = ROOT / "src" / "shared" / "data" / "citywideShards.ts"
# Official names whose id differs from a plain slug, to keep the ids of addresses.json.
ID_OVERRIDES = {"Le Plateau-Mont-Royal": "plateau-mont-royal"}
COVERED = {"ahuntsic-cartierville", "plateau-mont-royal", "saint-leonard"}
# Independent cities of the island: the City of Montréal's permits and programs do not apply there.
LINKED = {
    "baie-d-urfe", "beaconsfield", "cote-saint-luc", "dollard-des-ormeaux", "dorval", "hampstead", "kirkland",
    "mont-royal", "montreal-est", "montreal-ouest", "pointe-claire", "sainte-anne-de-bellevue", "senneville", "westmount",
}  # fmt: skip
NO_HEAT = 6  # value of the heat digit when the grid has no heat level


def slug(name: str) -> str:
    plain = "".join(c for c in unicodedata.normalize("NFD", name) if unicodedata.category(c) != "Mn")
    return ID_OVERRIDES.get(name) or re.sub(r"[^a-z0-9]+", "-", plain.lower()).strip("-")


def load_points(downloads: Path) -> tuple[gpd.GeoDataFrame, dict[str, str]]:
    quartiers = gpd.read_file(downloads / "quartierreferencehabitation.geojson")
    quartiers = quartiers.copy()
    quartiers["area"] = quartiers["nom_arr"].fillna(quartiers["nom_mun"])
    quartiers["borough"] = quartiers["area"].map(slug)
    names = dict(zip(quartiers["borough"], quartiers["area"]))
    frame = pd.read_csv(downloads / "adresses.csv", dtype=str, keep_default_na=False, encoding="utf-8-sig")
    lat, lng = pd.to_numeric(frame["LATITUDE"], errors="coerce"), pd.to_numeric(frame["LONGITUDE"], errors="coerce")
    valid = lat.notna() & lng.notna()
    points = gpd.GeoDataFrame(frame[valid], geometry=gpd.points_from_xy(lng[valid], lat[valid]), crs="EPSG:4326")
    area = quartiers[["borough", "geometry"]].to_crs("EPSG:4326")
    points = gpd.sjoin(points, area, predicate="within", how="inner").drop(columns="index_right")
    points = points[~points.index.duplicated()].copy()
    points["civic"] = [text(c) for c in points["ADDR_DE"]]
    points["street"] = [display_street(r) for r in points.to_dict("records")]
    points = points[points["civic"] != ""].copy()
    points["key"] = [to_address_key(c, s) for c, s in zip(points["civic"], points["street"])]
    # "5779-81" is one row: keep how far the range goes so that 5781 can be found.
    start, end = pd.to_numeric(points["civic"], errors="coerce"), pd.to_numeric(points["ADDR_A"], errors="coerce")
    points["span"] = (end - start).where(end > start, 0).fillna(0).astype(int)
    points["span"] = points.groupby(["borough", "key"])["span"].transform("max")
    return points.drop_duplicates(["borough", "key"]).copy(), names


def join_risk(points: gpd.GeoDataFrame, downloads: Path) -> gpd.GeoDataFrame:
    grid_path = next((downloads / "vuln_do_2025_c5").glob("*.shp"))
    basin_path = next((downloads / "cuvettes-retention-eau-ruissellement-polygones-simplifies-2021").glob("*.shp"))
    crs = gpd.read_file(grid_path, rows=1).crs
    projected = points.to_crs(crs)
    grid = gpd.read_file(grid_path, columns=["Pluie_c5", "Crue_c5", "Chal_c5"], bbox=tuple(projected.total_bounds))
    joined = gpd.sjoin_nearest(projected[["geometry"]], grid, how="left", max_distance=25)
    joined = joined[~joined.index.duplicated()]
    basins = gpd.read_file(basin_path).to_crs(crs)
    in_basin = gpd.sjoin(projected[["geometry"]], basins[["geometry"]], predicate="within", how="inner").index
    points["rain"] = joined["Pluie_c5"].fillna(0).astype(int).clip(0, 5)
    points["flood"] = joined["Crue_c5"].fillna(0).astype(int).clip(0, 5)
    points["heat"] = joined["Chal_c5"]
    points["basin"] = points.index.isin(in_basin)
    points["lat5"] = points.geometry.y.round(5)
    points["lng5"] = points.geometry.x.round(5)
    return points


def write_shard(borough: str, part: pd.DataFrame) -> dict:
    """One borough as a single string: parsing a string at startup is far cheaper than a large array."""
    streets = sorted(part["street"].unique())
    index = {street: i for i, street in enumerate(streets)}
    lat0, lng0 = float(part["lat5"].min()), float(part["lng5"].min())
    rows = []
    for r in part.sort_values(["street", "civic"]).itertuples():
        if "," in r.civic or ";" in r.civic:
            raise ValueError(f"Unexpected civic: {r.civic}")
        heat = int(r.heat) if pd.notna(r.heat) else NO_HEAT
        risk = int(r.rain) + int(r.flood) * 6 + int(r.basin) * 36 + heat * 72
        rows.append(f"{index[r.street]},{r.civic},{round((r.lat5 - lat0) * 1e5)},{round((r.lng5 - lng0) * 1e5)},{risk}" + (f",{r.span}" if r.span else ""))
    body = {"lat0": lat0, "lng0": lng0, "streets": streets, "rows": ";".join(rows)}
    (OUT / f"{borough}.json").write_text(json.dumps(body, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    return {"box": [lat0, lng0, float(part["lat5"].max()), float(part["lng5"].max())], "count": len(part)}


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--downloads", type=Path, default=Path.home() / "Downloads")
    downloads = parser.parse_args().downloads.expanduser()

    points, names = load_points(downloads)
    is_linked = points["borough"].isin(LINKED)
    # Keys of Montréal stay as they are. A linked city's key shared with anywhere else gets its city appended.
    per_key = points[~is_linked].groupby("key")["borough"].nunique()
    ambiguous = sorted(per_key[per_key > 1].index)
    everywhere = points.groupby("key")["borough"].nunique()
    linked_ambiguous = sorted(set(everywhere[everywhere > 1].index) & set(points.loc[is_linked, "key"]))
    new = join_risk(points[~points["borough"].isin(COVERED)].copy(), downloads)

    # Ranges of addresses.json, by position: that file keeps its exact content and order.
    base = json.loads((ROOT / "assets" / "data" / "addresses.json").read_text(encoding="utf-8"))
    spans = {(b, k): int(s) for b, k, s in zip(points["borough"], points["key"], points["span"])}
    base_spans = [spans.get((a["borough"], a["key"]), 0) for a in base]

    OUT.mkdir(parents=True, exist_ok=True)
    ranges = {"count": len(base), "spans": ",".join(str(s) if s else "" for s in base_spans)}
    (OUT / "baseRanges.json").write_text(json.dumps(ranges, separators=(",", ":")), encoding="utf-8")
    boroughs = []
    for borough, part in new.groupby("borough"):
        boroughs.append({"id": borough, "name": names[borough], **write_shard(borough, part)})
    position = {b["id"]: i for i, b in enumerate(boroughs)}
    streets: dict[str, list[int]] = {}
    for street, borough in sorted(set(zip(new["street"], new["borough"]))):
        streets.setdefault(street, []).append(position[borough])
    index = {"boroughs": boroughs, "streets": [[s, *b] for s, b in streets.items()], "ambiguous": ambiguous,
             "linkedAmbiguous": linked_ambiguous}
    (OUT / "index.json").write_text(json.dumps(index, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    lines = [
        "// Generated by scripts/data/build_citywide.py. Do not edit.",
        "// Each file is evaluated only when its loader is called.",
        "export const CITYWIDE_SHARDS: Record<string, () => unknown> = {",
    ]
    lines += [f"  '{b['id']}': () => require('@/assets/data/citywide/{b['id']}.json')," for b in boroughs]
    lines.append("};")
    SHARDS_TS.write_text("\n".join(lines) + "\n", encoding="utf-8")

    size = sum(p.stat().st_size for p in OUT.glob("*.json"))
    print(json.dumps({"new_addresses": len(new), "boroughs": len(boroughs), "ambiguous_keys": len(ambiguous), "linked_ambiguous_keys": len(linked_ambiguous),
                      "streets": len(streets), "total_mb": round(size / 1e6, 2),
                      "index_mb": round((OUT / "index.json").stat().st_size / 1e6, 2),
                      "ids": [b["id"] for b in boroughs]}, ensure_ascii=False))


if __name__ == "__main__":
    main()
