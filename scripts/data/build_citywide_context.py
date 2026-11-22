"""Builds per-borough context files for the addresses of assets/data/citywide/.

Same sources and rules as build_hazards.py, build_site_flags.py and build_local_context.py, which
stay the source of truth for the 3 original boroughs. Runs after build_citywide.py, makes no network
request, and reads the canopy in small batches so it fits on a laptop with 8 GB of RAM.

Needs, beyond requirements.txt: pip install rasterio scipy pyarrow

Writes:
  assets/data/citywide/context/<borough>.json  one character per address, in the shard's row order
  src/shared/data/citywideContextShards.ts     static require() map

Usage:
  python scripts/data/build_citywide_context.py [--downloads ~/Downloads]
"""

from __future__ import annotations

import argparse
import json
import re
import sys
import unicodedata
from pathlib import Path

import geopandas as gpd
import numpy as np
import pandas as pd
import pyogrio.raw
import shapely
from rasterio.features import rasterize
from rasterio.transform import from_origin, rowcol
from scipy.signal import oaconvolve

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_site_flags as site_flags  # noqa: E402
from build_citywide import LINKED  # noqa: E402
from build_data import to_address_key  # noqa: E402
from build_hazards import ADDRESSES, MAX_CELL_DISTANCE_M  # noqa: E402
from build_local_context import (  # noqa: E402
    BURGLARY_YEARS,
    CANOPY_PIXEL_M,
    CANOPY_RADIUS_M,
    COLLISION_YEARS,
    GRID_CRS,
    INJURY_LEVELS,
    address_points,
    comparison,
    events_per_quartier,
    heat_classes,
    load_quartiers,
    quartier_of,
)

ROOT = Path(__file__).resolve().parents[2]
CITYWIDE = ROOT / "assets" / "data" / "citywide"
OUT = CITYWIDE / "context"
LOADERS_TS = ROOT / "src" / "shared" / "data" / "citywideContextShards.ts"
CANOPY_BATCH = 5000


def slug(name: str) -> str:
    plain = "".join(c for c in unicodedata.normalize("NFD", name) if unicodedata.category(c) != "Mn")
    value = re.sub(r"[^a-z0-9]+", "-", plain.lower()).strip("-")
    return "plateau-mont-royal" if value == "le-plateau-mont-royal" else value


def load_records() -> tuple[list[dict], list[str]]:
    """Every address of the shards, in shard order, with the same key as src/shared/data/citywide.ts."""
    index = json.loads((CITYWIDE / "index.json").read_text(encoding="utf-8"))
    ambiguous = set(index["ambiguous"])
    linked_ambiguous = set(index.get("linkedAmbiguous", []))
    records = []
    borough_ids = [b["id"] for b in index["boroughs"]]
    for borough in borough_ids:
        shard = json.loads((CITYWIDE / f"{borough}.json").read_text(encoding="utf-8"))
        for row in shard["rows"].split(";"):
            street_index, civic, lat_delta, lng_delta = row.split(",")[:4]
            street = shard["streets"][int(street_index)]
            bare = to_address_key(civic, street)
            records.append(
                {
                    "key": f"{bare}|{borough}" if bare in (linked_ambiguous if borough in LINKED else ambiguous) else bare,
                    "civic": civic,
                    "street": street,
                    "borough": borough,
                    "lat": round(shard["lat0"] + int(lat_delta) / 1e5, 5),
                    "lng": round(shard["lng0"] + int(lng_delta) / 1e5, 5),
                }
            )
    return records, borough_ids


def hazards(points: gpd.GeoDataFrame, grid_path: Path) -> tuple[list[str], list[str]]:
    minx, miny, maxx, maxy = points.total_bounds
    margin = MAX_CELL_DISTANCE_M
    grid = gpd.read_file(
        grid_path,
        columns=["Temp_c5", "Sech_c5"],
        bbox=(minx - margin, miny - margin, maxx + margin, maxy + margin),
        engine="pyogrio",
    ).to_crs(GRID_CRS)
    joined = gpd.sjoin_nearest(points, grid, how="left", max_distance=MAX_CELL_DISTANCE_M)
    joined = joined[~joined.index.duplicated()].sort_index()
    encode = lambda column: ["?" if v != v else str(int(v)) for v in joined[column]]
    return encode("Temp_c5"), encode("Sech_c5")


def canopy_percent(points: gpd.GeoDataFrame, path: Path) -> np.ndarray:
    """Same measure as build_local_context.canopy_percent(), streaming the polygons in batches."""
    margin = CANOPY_RADIUS_M + 2 * CANOPY_PIXEL_M
    minx, miny, maxx, maxy = points.total_bounds
    minx, miny, maxx, maxy = minx - margin, miny - margin, maxx + margin, maxy + margin
    transform = from_origin(minx, maxy, CANOPY_PIXEL_M, CANOPY_PIXEL_M)
    shape = (int((maxy - miny) / CANOPY_PIXEL_M) + 1, int((maxx - minx) / CANOPY_PIXEL_M) + 1)
    mask = np.zeros(shape, dtype="uint8")
    seen = 0
    with pyogrio.raw.open_arrow(path, columns=[], batch_size=CANOPY_BATCH, use_pyarrow=True) as (meta, reader):
        geometry_name = meta["geometry_name"] or "wkb_geometry"
        for batch in reader:
            geometries = shapely.from_wkb(batch.column(geometry_name).to_numpy(zero_copy_only=False))
            shapes = [(g, 1) for g in geometries if g is not None and not g.is_empty]
            if shapes:
                rasterize(shapes, out=mask, transform=transform, default_value=1, dtype="uint8")
            seen += len(geometries)
            if seen % 100_000 < CANOPY_BATCH:
                print(f"  canopée : {seen} polygones", flush=True)
    radius = int(CANOPY_RADIUS_M / CANOPY_PIXEL_M)
    y, x = np.ogrid[-radius : radius + 1, -radius : radius + 1]
    disk = (x * x + y * y <= radius * radius).astype("float32")
    covered = oaconvolve(mask.astype("float32"), disk, mode="same") / disk.sum()
    del mask
    rows, cols = rowcol(transform, points.geometry.x.to_numpy(), points.geometry.y.to_numpy())
    return np.clip(np.rint(covered[np.array(rows), np.array(cols)] * 100), 0, 99).astype(int)


def city_quartiers(path: Path) -> gpd.GeoDataFrame:
    frame = gpd.read_file(path)
    frame = frame.copy()
    frame["borough"] = frame["nom_arr"].fillna(frame["nom_mun"]).map(slug)
    frame["name"] = frame["nom_qr"]
    return frame[["name", "borough", "geometry"]].to_crs(GRID_CRS).reset_index(drop=True)


def quartier_stats(records: list[dict], points, assigned: pd.Series, quartiers, downloads: Path) -> list[dict]:
    """Rates per quartier, compared with the same 3-borough average as the app's existing quartiers."""
    crimes = pd.read_csv(downloads / "actes-criminels.csv", usecols=["CATEGORIE", "DATE", "LONGITUDE", "LATITUDE"], dtype=str)
    years = pd.to_numeric(crimes["DATE"].str[:4], errors="coerce")
    crimes = crimes[(crimes["CATEGORIE"] == "Introduction") & years.between(*BURGLARY_YEARS)]
    crashes = pd.read_csv(downloads / "collisions_routieres.csv", usecols=["AN", "GRAVITE", "LOC_LONG", "LOC_LAT"], dtype=str)
    years = pd.to_numeric(crashes["AN"], errors="coerce")
    crashes = crashes[crashes["GRAVITE"].isin(INJURY_LEVELS) & years.between(*COLLISION_YEARS)]

    original = load_quartiers()
    base = json.loads(ADDRESSES.read_text(encoding="utf-8"))
    base_count = quartier_of(address_points(base), original).notna().sum()
    averages = {
        "burglary": events_per_quartier(crimes, "LONGITUDE", "LATITUDE", original).sum()
        / base_count / (BURGLARY_YEARS[1] - BURGLARY_YEARS[0] + 1) * 1000,
        "collision": events_per_quartier(crashes, "LOC_LONG", "LOC_LAT", original).sum()
        / base_count / (COLLISION_YEARS[1] - COLLISION_YEARS[0] + 1) * 1000,
    }
    addresses = assigned.value_counts().reindex(quartiers.index, fill_value=0)
    burglaries = events_per_quartier(crimes, "LONGITUDE", "LATITUDE", quartiers)
    collisions = events_per_quartier(crashes, "LOC_LONG", "LOC_LAT", quartiers)

    def stat(count: int, total: int, span: int, average: float) -> dict | None:
        if total == 0:
            return None
        rate = count / total / span * 1000
        return {"rate": round(float(rate), 1), "level": comparison(float(rate), float(average))}

    stats = []
    for i, name in zip(quartiers.index, quartiers["name"]):
        stats.append(
            {
                "name": name,
                "burglary": stat(int(burglaries[i]), int(addresses[i]), BURGLARY_YEARS[1] - BURGLARY_YEARS[0] + 1, averages["burglary"]),
                "collision": stat(int(collisions[i]), int(addresses[i]), COLLISION_YEARS[1] - COLLISION_YEARS[0] + 1, averages["collision"]),
            }
        )
    return stats


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--downloads", type=Path, default=Path.home() / "Downloads")
    parser.add_argument("--rebuild", action="store_true", help="also rewrite existing context files")
    args = parser.parse_args()
    downloads = args.downloads.expanduser()

    records, borough_ids = load_records()
    # The canopy grid depends on the area processed: existing files are kept unless asked otherwise.
    targets = [b for b in borough_ids if args.rebuild or not (OUT / f"{b}.json").exists()]
    records = [r for r in records if r["borough"] in targets]
    points = address_points(records)
    print(f"{len(records)} adresses", flush=True)

    grid = next((downloads / "vuln_do_2025_c5").glob("*.shp"))
    storm, drought = hazards(points, grid)
    print("tempête et sécheresse : ok", flush=True)
    heat = heat_classes(points, str(downloads / "icu_20250821.json"))
    print("îlots de chaleur : ok", flush=True)

    quarries = str(downloads / "anciennes_carrieres_depot_surface.geojson.json")
    inside, near = site_flags.quarry_keys(quarries, records)
    site_flags.BOROUGHS = {
        name: slug(name)
        for name in (
            "Anjou", "Côte-des-Neiges-Notre-Dame-de-Grâce", "L'Île-Bizard-Sainte-Geneviève", "LaSalle", "Lachine",
            "Le Sud-Ouest", "Mercier-Hochelaga-Maisonneuve", "Montréal-Nord", "Outremont", "Pierrefonds-Roxboro",
            "Rivière-des-Prairies-Pointe-aux-Trembles", "Rosemont–La Petite–Patrie", "Saint-Laurent", "Verdun",
            "Ville-Marie", "Villeray-Saint-Michel-Parc-Extension",
        )
    }  # fmt: skip
    contaminated, report = site_flags.contaminated_keys(str(downloads / "PORTALCON.TERRAINS_CONTAMINES_DATA.LISTE"), records)
    print(f"carrières : {len(inside)} dans, {len(near)} près ; terrains : {report['rows']} inscriptions, "
          f"{report['matchedRows']} reliées, {len(contaminated)} adresses", flush=True)

    quartiers = city_quartiers(downloads / "quartierreferencehabitation.geojson")
    assigned = quartier_of(points, quartiers)
    stats = quartier_stats(records, points, assigned, quartiers, downloads)
    print("quartiers : ok", flush=True)

    canopy = canopy_percent(points, downloads / "canopee-2019.geojson")
    print("canopée : ok", flush=True)

    inside_set, near_set, listed = set(inside), set(near), set(contaminated)
    OUT.mkdir(parents=True, exist_ok=True)
    assigned_values = assigned.to_numpy()
    start = 0
    for borough in targets:
        end = start
        while end < len(records) and records[end]["borough"] == borough:
            end += 1
        local: dict[int, int] = {}
        marks = []
        for value in assigned_values[start:end]:
            if pd.isna(value):
                marks.append("?")
                continue
            local.setdefault(int(value), len(local))
            marks.append(chr(ord("a") + local[int(value)]))
        flags = []
        for record in records[start:end]:
            if borough in LINKED:
                flags.append("?")  # The City's two lists do not cover the linked cities.
                continue
            quarry = 2 if record["key"] in inside_set else 1 if record["key"] in near_set else 0
            flags.append(str(quarry + (3 if record["key"] in listed else 0)))
        body = {
            "storm": "".join(storm[start:end]),
            "drought": "".join(drought[start:end]),
            "heat": "".join(map(str, heat[start:end])),
            "canopy": "".join(f"{v:02d}" for v in canopy[start:end]),
            "quartierIndex": "".join(marks),
            "sites": "".join(flags),
            "burglaryYears": list(BURGLARY_YEARS),
            "collisionYears": list(COLLISION_YEARS),
            "quartiers": [stats[i] for i in local],
        }
        (OUT / f"{borough}.json").write_text(json.dumps(body, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        start = end

    lines = [
        "// Generated by scripts/data/build_citywide_context.py. Do not edit.",
        "// Each file is evaluated only when its loader is called.",
        "export const CITYWIDE_CONTEXT: Record<string, () => unknown> = {",
    ]
    lines += [f"  '{b}': () => require('@/assets/data/citywide/context/{b}.json')," for b in borough_ids]
    lines.append("};")
    LOADERS_TS.write_text("\n".join(lines) + "\n", encoding="utf-8")

    size = sum(p.stat().st_size for p in OUT.glob("*.json"))
    print(json.dumps({
        "addresses": len(records),
        "context_mb": round(size / 1e6, 2),
        "storm_unknown": storm.count("?"),
        "drought_unknown": drought.count("?"),
        "heat_unknown": int((heat == 0).sum()),
        "no_quartier": int(pd.isna(assigned_values).sum()),
        "quarry_inside": len(inside),
        "quarry_near": len(near),
        "contaminated_addresses": len(contaminated),
        "contaminated_rows": report["rows"],
        "contaminated_rows_with_address": report["withAddress"],
        "contaminated_rows_matched": report["matchedRows"],
    }, ensure_ascii=False), flush=True)


if __name__ == "__main__":
    main()
