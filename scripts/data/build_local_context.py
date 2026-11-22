"""Writes assets/data/localContext.json: heat islands, canopy and neighbourhood statistics.

Runs on a laptop, never in the app, after build_data.py. All four files are downloaded by hand from
donnees.montreal.ca. Needs two packages beyond requirements.txt: pip install rasterio scipy

Usage:
  python scripts/data/build_local_context.py icu.json canopee.geojson actes-criminels.csv \
    collisions_routieres.csv

Heat class and canopy are per address, one and two characters at the address's position in
addresses.json. Burglaries and collisions are only ever aggregated per quartier.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

import geopandas as gpd
import numpy as np
import pandas as pd
from rasterio.features import rasterize
from rasterio.transform import from_origin, rowcol
from scipy.signal import fftconvolve
from shapely.geometry import Polygon

sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_hazards import ADDRESSES, keys_hash  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ADDRESSES.parent / "localContext.json"
QUARTIERS = ROOT / "src" / "features" / "ville" / "data" / "quartiers.json"

GRID_CRS = "EPSG:2950"  # The canopy file declares WGS84, but its coordinates are in this system.
HEAT_CELL_DISTANCE_M = 30  # Size of a heat map cell.
QUARTIER_DISTANCE_M = 50  # The app's outlines are slightly simplified.
CANOPY_RADIUS_M = 100
CANOPY_PIXEL_M = 5

BURGLARY_YEARS = (2023, 2025)  # Last three complete years.
COLLISION_YEARS = (2017, 2021)  # Last five years published.
INJURY_LEVELS = {"Léger", "Grave", "Mortel"}  # Property-only reporting changed over time.
SIMILAR_BAND = 0.15  # Within 15 % of the average of the three boroughs counts as similar.


def address_points(records: list[dict]) -> gpd.GeoDataFrame:
    return gpd.GeoDataFrame(
        {"position": range(len(records))},
        geometry=gpd.points_from_xy([r["lng"] for r in records], [r["lat"] for r in records]),
        crs="EPSG:4326",
    ).to_crs(GRID_CRS)


def heat_classes(points: gpd.GeoDataFrame, path: str) -> np.ndarray:
    """1 (cool island) to 5 (heat island). 0 means water or no cell: not evaluated."""
    bounds = tuple(points.to_crs("EPSG:4326").total_bounds)
    cells = gpd.read_file(path, columns=["ClassesNB_"], bbox=bounds, engine="pyogrio").to_crs(GRID_CRS)
    joined = gpd.sjoin_nearest(points, cells, how="left", max_distance=HEAT_CELL_DISTANCE_M)
    joined = joined[~joined.index.duplicated()].sort_index()
    return joined["ClassesNB_"].fillna(0).astype(int).to_numpy()


def canopy_percent(points: gpd.GeoDataFrame, path: str) -> np.ndarray:
    """Share of the disk around each address covered by canopy, from a 5 m raster."""
    margin = CANOPY_RADIUS_M + 2 * CANOPY_PIXEL_M
    minx, miny, maxx, maxy = points.total_bounds
    minx, miny, maxx, maxy = minx - margin, miny - margin, maxx + margin, maxy + margin
    canopy = gpd.read_file(path, columns=[], bbox=(minx, miny, maxx, maxy), engine="pyogrio")
    transform = from_origin(minx, maxy, CANOPY_PIXEL_M, CANOPY_PIXEL_M)
    shape = (int((maxy - miny) / CANOPY_PIXEL_M) + 1, int((maxx - minx) / CANOPY_PIXEL_M) + 1)
    mask = rasterize(
        ((geometry, 1) for geometry in canopy.geometry if geometry is not None),
        out_shape=shape,
        transform=transform,
        fill=0,
        dtype="uint8",
    )
    del canopy
    radius = int(CANOPY_RADIUS_M / CANOPY_PIXEL_M)
    y, x = np.ogrid[-radius : radius + 1, -radius : radius + 1]
    disk = (x * x + y * y <= radius * radius).astype("float32")
    covered = fftconvolve(mask.astype("float32"), disk, mode="same") / disk.sum()
    rows, cols = rowcol(transform, points.geometry.x.to_numpy(), points.geometry.y.to_numpy())
    return np.clip(np.rint(covered[np.array(rows), np.array(cols)] * 100), 0, 99).astype(int)


def load_quartiers() -> gpd.GeoDataFrame:
    items = json.loads(QUARTIERS.read_text(encoding="utf-8"))
    shapes = []
    for item in items:
        polygons = [Polygon([(p["longitude"], p["latitude"]) for p in ring]) for ring in item["rings"]]
        shapes.append(gpd.GeoSeries(polygons).buffer(0).union_all())
    frame = gpd.GeoDataFrame(
        {"id": [i["id"] for i in items], "name": [i["name"] for i in items]},
        geometry=shapes,
        crs="EPSG:4326",
    ).to_crs(GRID_CRS)
    return frame.sort_values("id").reset_index(drop=True)


def quartier_of(points: gpd.GeoDataFrame, quartiers: gpd.GeoDataFrame) -> pd.Series:
    joined = gpd.sjoin_nearest(
        points[["geometry"]], quartiers[["geometry"]], how="left", max_distance=QUARTIER_DISTANCE_M
    )
    return joined[~joined.index.duplicated()].sort_index()["index_right"]


def events_per_quartier(frame: pd.DataFrame, lng: str, lat: str, quartiers) -> pd.Series:
    lngs, lats = pd.to_numeric(frame[lng], errors="coerce"), pd.to_numeric(frame[lat], errors="coerce")
    located = lngs.lt(-70) & lats.gt(40)
    points = gpd.GeoDataFrame(
        geometry=gpd.points_from_xy(lngs[located], lats[located]), crs="EPSG:4326"
    ).to_crs(GRID_CRS)
    inside = gpd.sjoin(points, quartiers[["geometry"]], predicate="within")
    inside = inside[~inside.index.duplicated()]
    return inside["index_right"].value_counts().reindex(quartiers.index, fill_value=0)


def comparison(rate: float, average: float) -> str:
    if rate > average * (1 + SIMILAR_BAND):
        return "higher"
    if rate < average * (1 - SIMILAR_BAND):
        return "lower"
    return "similar"


def statistic(counts: pd.Series, addresses: pd.Series, years: tuple[int, int]) -> list[dict]:
    span = years[1] - years[0] + 1
    rates = counts / addresses / span * 1000
    average = counts.sum() / addresses.sum() / span * 1000
    return [{"rate": round(float(r), 1), "level": comparison(float(r), average)} for r in rates]


def main() -> None:
    if len(sys.argv) != 5:
        sys.exit(__doc__)
    icu, canopee, crimes_path, collisions_path = sys.argv[1:]
    records = json.loads(ADDRESSES.read_text(encoding="utf-8"))
    points = address_points(records)
    heat = heat_classes(points, icu)
    canopy = canopy_percent(points, canopee)

    quartiers = load_quartiers()
    assigned = quartier_of(points, quartiers)
    addresses = assigned.value_counts().reindex(quartiers.index, fill_value=0)

    crimes = pd.read_csv(crimes_path, usecols=["CATEGORIE", "DATE", "LONGITUDE", "LATITUDE"], dtype=str)
    years = pd.to_numeric(crimes["DATE"].str[:4], errors="coerce")
    crimes = crimes[(crimes["CATEGORIE"] == "Introduction") & years.between(*BURGLARY_YEARS)]
    burglaries = events_per_quartier(crimes, "LONGITUDE", "LATITUDE", quartiers)

    columns = ["AN", "GRAVITE", "LOC_LONG", "LOC_LAT"]
    crashes = pd.read_csv(collisions_path, usecols=columns, dtype=str)
    years = pd.to_numeric(crashes["AN"], errors="coerce")
    crashes = crashes[crashes["GRAVITE"].isin(INJURY_LEVELS) & years.between(*COLLISION_YEARS)]
    collisions = events_per_quartier(crashes, "LOC_LONG", "LOC_LAT", quartiers)

    burglary_stats = statistic(burglaries, addresses, BURGLARY_YEARS)
    collision_stats = statistic(collisions, addresses, COLLISION_YEARS)
    index = "".join(
        "?" if pd.isna(v) else chr(ord("a") + int(v)) for v in assigned.to_numpy()
    )
    payload = {
        "count": len(records),
        "keysHash": keys_hash([r["key"] for r in records]),
        "heat": "".join(map(str, heat)),
        "canopy": "".join(f"{v:02d}" for v in canopy),
        "quartierIndex": index,
        "burglaryYears": list(BURGLARY_YEARS),
        "collisionYears": list(COLLISION_YEARS),
        "quartiers": [
            {"name": name, "burglary": b, "collision": c}
            for name, b, c in zip(quartiers["name"], burglary_stats, collision_stats)
        ],
    }
    OUTPUT.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"{OUTPUT.name}: {OUTPUT.stat().st_size} octets")
    print("introductions", int(burglaries.sum()), "collisions avec blessés", int(collisions.sum()))
    print("sans quartier", int(assigned.isna().sum()), "sans classe de chaleur", int((heat == 0).sum()))


if __name__ == "__main__":
    main()
