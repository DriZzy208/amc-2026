"""Builds assets/data/citywide/sectors.json: the 63 quartiers and 14 linked cities outside sectors.json.

Same rules as build_data.py and src/features/ville/sectorStats.ts, computed ahead of time so the
Ville tab never has to load every address. sectors.json and quartiers.json stay untouched. Makes no
network request: every source is a file downloaded by hand from donnees.montreal.ca (CC-BY).

Usage:
  python scripts/data/build_city_sectors.py [--downloads ~/Downloads] [--report report.json]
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

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_quartiers  # noqa: E402
from build_citywide import LINKED  # noqa: E402
from build_data import AT_RISK, parse_permit_location, to_address_key  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
CITYWIDE = ROOT / "assets" / "data" / "citywide"
OUTPUT = CITYWIDE / "sectors.json"
COVERED = {"ahuntsic-cartierville", "plateau-mont-royal", "saint-leonard"}
FIRE_FILES = ["donneesouvertes-interventions-sim2020.csv", "donneesouvertes-interventions-sim.csv"]
NO_HEAT = 6


def slug(name: str) -> str:
    plain = "".join(c for c in unicodedata.normalize("NFD", name) if unicodedata.category(c) != "Mn")
    value = re.sub(r"[^a-z0-9]+", "-", plain.lower()).strip("-")
    return "plateau-mont-royal" if value == "le-plateau-mont-royal" else value


def load_addresses() -> pd.DataFrame:
    """Every address of the app, with the bare key that the City's permits can be matched on."""
    rows = []
    for a in json.loads((ROOT / "assets" / "data" / "addresses.json").read_text(encoding="utf-8")):
        risk = a["risk"]
        rows.append((a["key"], a["borough"], a["lat"], a["lng"], risk["rain"], risk["flood"], risk["basin"], risk.get("heat", NO_HEAT)))
    index = json.loads((CITYWIDE / "index.json").read_text(encoding="utf-8"))
    for borough in (b["id"] for b in index["boroughs"]):
        shard = json.loads((CITYWIDE / f"{borough}.json").read_text(encoding="utf-8"))
        for row in shard["rows"].split(";"):
            street_index, civic, lat, lng, packed = row.split(",")[:5]
            packed = int(packed)
            rest = packed % 72
            rows.append((
                to_address_key(civic, shard["streets"][int(street_index)]), borough,
                round(shard["lat0"] + int(lat) / 1e5, 5), round(shard["lng0"] + int(lng) / 1e5, 5),
                rest % 6, (rest // 6) % 6, rest >= 36, packed // 72,
            ))  # fmt: skip
    return pd.DataFrame(rows, columns=["key", "borough", "lat", "lng", "rain", "flood", "basin", "heat"])


def in_ring(lat: np.ndarray, lng: np.ndarray, ring: list[dict]) -> np.ndarray:
    """Same ray casting as inRing() in src/features/ville/sectorStats.ts."""
    inside = np.zeros(len(lat), dtype=bool)
    for i, a in enumerate(ring):
        b = ring[i - 1]
        if a["latitude"] == b["latitude"]:
            continue
        crosses = (a["latitude"] > lat) != (b["latitude"] > lat)
        at = (b["longitude"] - a["longitude"]) * (lat - a["latitude"]) / (b["latitude"] - a["latitude"]) + a["longitude"]
        inside ^= crosses & (lng < at)
    return inside


def outline_stats(addresses: pd.DataFrame, quartiers: list[dict]) -> dict[str, dict]:
    """Same aggregation as computeSectorStats(): each address goes to the first outline containing it."""
    assigned = np.full(len(addresses), -1)
    lat, lng = addresses["lat"].to_numpy(), addresses["lng"].to_numpy()
    boroughs = addresses["borough"].to_numpy()
    for position, quartier in enumerate(quartiers):
        points = [p for ring in quartier["rings"] for p in ring]
        lats, lngs = [p["latitude"] for p in points], [p["longitude"] for p in points]
        candidates = np.flatnonzero(
            (assigned < 0) & (boroughs == quartier["borough"])
            & (lat >= min(lats)) & (lat <= max(lats)) & (lng >= min(lngs)) & (lng <= max(lngs))
        )  # fmt: skip
        hit = np.zeros(len(candidates), dtype=bool)
        for ring in quartier["rings"]:
            hit |= in_ring(lat[candidates], lng[candidates], ring)
        assigned[candidates[hit]] = position

    stats = {}
    for position, quartier in enumerate(quartiers):
        part = addresses[assigned == position]
        counts = part.loc[part["heat"] != NO_HEAT, "heat"].value_counts()
        heat = None
        if len(counts):
            top = counts.max()
            heat = int(max(level for level, count in counts.items() if count == top))
        backflow = part["rain"] >= 3
        pump = part["rain"] >= 4
        barrier = part["basin"].astype(bool)
        diagnosis = part["flood"] >= 2
        stats[quartier["id"]] = {
            "addresses": len(part),
            **({"heat": heat} if heat is not None else {}),
            "targets": {
                "all": int((backflow | pump | barrier | diagnosis).sum()),
                "backflow": int(backflow.sum()),
                "pump": int(pump.sum()),
                "barrier": int(barrier.sum()),
                "diagnosis": int(diagnosis.sum()),
            },
        }
    return stats


def protected_per_sector(path: Path, addresses: pd.DataFrame, polygons: gpd.GeoDataFrame) -> pd.Series:
    """Permits mentioning a "clapet". A number and street found in several boroughs needs the permit's borough."""
    usecols = ["no_demande", "emplacement", "arrondissement", "nature_travaux", "latitude", "longitude"]
    permits = pd.read_csv(path, usecols=usecols, dtype=str, keep_default_na=False)
    permits = permits[permits["nature_travaux"].str.contains("clapet", case=False, regex=False)]
    permits = permits.drop_duplicates("no_demande").copy()

    located = addresses.dropna(subset=["sector"])
    by_borough = dict(zip(zip(located["borough"], located["key"]), located["sector"]))
    per_key = located.groupby("key")["borough"].nunique()
    single = located[located["key"].isin(per_key[per_key == 1].index)]
    by_key = dict(zip(single["key"], single["sector"]))

    sectors = []
    for row in permits.itertuples():
        parsed = parse_permit_location(row.emplacement or "")
        key = to_address_key(*parsed) if parsed else None
        sectors.append(by_borough.get((slug(row.arrondissement), key)) or by_key.get(key))
    permits["sector"] = sectors

    missing = permits[permits["sector"].isna()]
    lat, lng = pd.to_numeric(missing["latitude"], errors="coerce"), pd.to_numeric(missing["longitude"], errors="coerce")
    usable = lat.notna() & lng.notna()
    if usable.any():
        points = gpd.GeoDataFrame(index=missing.index[usable], geometry=gpd.points_from_xy(lng[usable], lat[usable]), crs="EPSG:4326")
        joined = gpd.sjoin(points, polygons[["sector", "geometry"]], predicate="within", how="inner")
        joined = joined[~joined.index.duplicated()]
        permits.loc[joined.index, "sector"] = joined["sector"]
    return permits["sector"].value_counts()


def flood_calls_per_sector(downloads: Path, polygons: gpd.GeoDataFrame) -> pd.Series:
    columns = ["INCIDENT_NBR", "CREATION_DATE_TIME", "INCIDENT_TYPE_DESC", "LATITUDE", "LONGITUDE"]
    frames = [pd.read_csv(downloads / name, usecols=columns, dtype=str, keep_default_na=False) for name in FIRE_FILES]
    calls = pd.concat(frames, ignore_index=True)
    calls = calls[calls["INCIDENT_TYPE_DESC"] == "Inondation"].drop_duplicates(["INCIDENT_NBR", "CREATION_DATE_TIME"])
    lat, lng = pd.to_numeric(calls["LATITUDE"], errors="coerce"), pd.to_numeric(calls["LONGITUDE"], errors="coerce")
    usable = lat.notna() & lng.notna()
    points = gpd.GeoDataFrame(index=calls.index[usable], geometry=gpd.points_from_xy(lng[usable], lat[usable]), crs="EPSG:4326")
    joined = gpd.sjoin(points, polygons[["sector", "geometry"]], predicate="within", how="inner")
    return joined[~joined.index.duplicated()]["sector"].value_counts()


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--downloads", type=Path, default=Path.home() / "Downloads")
    parser.add_argument("--report", type=Path)
    args = parser.parse_args()
    downloads = args.downloads.expanduser()

    source_path = downloads / "quartierreferencehabitation.geojson"
    source = json.loads(source_path.read_text(encoding="utf-8"))
    features = source["features"]
    for feature in features:
        feature["properties"]["nom_arr"] = feature["properties"].get("nom_arr") or feature["properties"]["nom_mun"]
    build_quartiers.BOROUGHS.update({f["properties"]["nom_arr"]: slug(f["properties"]["nom_arr"]) for f in features})
    quartiers = sorted((build_quartiers.to_quartier(f) for f in features), key=lambda q: q["id"])

    polygons = gpd.read_file(source_path)
    polygons = polygons.copy()
    polygons["sector"] = "qr-" + polygons["no_qr"].astype(str)
    polygons = polygons[["sector", "geometry"]].to_crs("EPSG:4326")

    addresses = load_addresses()
    points = gpd.GeoDataFrame(index=addresses.index, geometry=gpd.points_from_xy(addresses["lng"], addresses["lat"]), crs="EPSG:4326")
    joined = gpd.sjoin(points, polygons, predicate="within", how="left")
    addresses["sector"] = joined[~joined.index.duplicated()]["sector"]

    stats = outline_stats(addresses, quartiers)
    protected = protected_per_sector(downloads / "permis-construction.csv", addresses, polygons)
    calls = flood_calls_per_sector(downloads, polygons)

    records = []
    for quartier in quartiers:
        inside = addresses[addresses["sector"] == quartier["id"]]
        records.append({
            "id": quartier["id"],
            "name": quartier["name"],
            "borough": quartier["borough"],
            "rainRisk": int(inside["rain"].mode().iloc[0]) if len(inside) else 0,
            "buildingsAtRisk": int((inside["rain"] >= AT_RISK).sum()),
            # The permits dataset stops at the City's limits: the app shows "non disponible" for linked cities.
            "buildingsProtected": 0 if quartier["borough"] in LINKED else int(protected.get(quartier["id"], 0)),
            "pastFloodCalls": int(calls.get(quartier["id"], 0)),
            "rings": quartier["rings"],
            "stats": stats[quartier["id"]],
        })  # fmt: skip
    new = [r for r in records if r["borough"] not in COVERED]
    OUTPUT.write_text(json.dumps(new, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    if args.report:
        original = {r["id"]: r for r in records if r["borough"] in COVERED}
        args.report.write_text(json.dumps(original, ensure_ascii=False), encoding="utf-8")
    print(json.dumps({
        "new_quartiers": len(new),
        "bytes": OUTPUT.stat().st_size,
        "points": sum(len(ring) for r in new for ring in r["rings"]),
        "rings": sum(len(r["rings"]) for r in new),
        "addresses_in_outlines": sum(r["stats"]["addresses"] for r in new),
        "at_risk": sum(r["buildingsAtRisk"] for r in new),
        "protected": sum(r["buildingsProtected"] for r in new),
        "flood_calls": sum(r["pastFloodCalls"] for r in new),
        "without_addresses": [r["name"] for r in new if r["stats"]["addresses"] == 0],
    }, ensure_ascii=False))


if __name__ == "__main__":
    main()
