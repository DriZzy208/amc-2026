"""Builds the embedded data of Carnet Maison from Montréal open data (CC-BY, Ville de Montréal).

Runs once on a laptop, never in the app. Writes:
  assets/data/addresses.json  -> AddressRecord[]  (src/shared/domain/types.ts)
  assets/data/sectors.json    -> SectorRecord[]   (src/shared/data/types.ts), one per quartier (qr-xx)

Usage:
  python -m venv .venv && source .venv/bin/activate
  pip install -r scripts/data/requirements.txt
  python scripts/data/build_data.py

Raw files are cached in scripts/data/.cache/ (git-ignored); delete a file to download it again.
"""

from __future__ import annotations

import json
import re
import unicodedata
import zipfile
from pathlib import Path

import geopandas as gpd
import pandas as pd
import requests

ROOT = Path(__file__).resolve().parents[2]
CACHE = Path(__file__).resolve().parent / ".cache"
OUT = ROOT / "assets" / "data"
QUARTIERS_JSON = ROOT / "src" / "features" / "ville" / "data" / "quartiers.json"

BOROUGHS = {
    # Official borough name in the datasets -> BoroughId used by the app
    "Ahuntsic-Cartierville": "ahuntsic-cartierville",
    "Le Plateau-Mont-Royal": "plateau-mont-royal",
    "Saint-Léonard": "saint-leonard",
}

CKAN_SQL = "https://donnees.montreal.ca/api/3/action/datastore_search_sql"
# Same resource ids as src/shared/api/ckan.ts
RESOURCES = {
    "addresses": "fed5fd02-5535-458e-b13f-66e7a31a6d78",
    "permits": "5232a72d-235a-48eb-ae20-bb9d501300ad",
}
# Interventions du SIM: 2020-2024, then the current two years.
FIRE_CALL_RESOURCES = ["4a46d93f-9fd9-4cce-8952-424918edeafe", "71e86320-e35c-4b4c-878a-e52124294355"]

DATASET = "https://donnees.montreal.ca/dataset"
DOWNLOADS = {
    # Vulnérabilité aux changements climatiques 2025, C5 classes, 25 m grid (SHP, ~44 MB)
    "vuln_c5.zip": f"{DATASET}/3603f75a-1963-4130-9fc5-ab3e7272211a/resource/f734be6c-31ec-4a99-969b-9fcec77a8914/download/vuln_do_2025_c5.zip",
    # Cuvettes de rétention 2021, simplified polygons (SHP, ~38 MB)
    "cuvettes.zip": f"{DATASET}/f1341a6b-3741-47d8-9dfd-a8e68e0f88b5/resource/5f34e5ca-1b27-4b23-91b8-db33ae64c377/download/cuvettes-retention-eau-ruissellement-polygones-simplifies-2021.zip",
    # Quartiers de référence en habitation (GeoJSON): the qr-xx ids of src/features/ville/data/quartiers.json
    "quartiers.geojson": f"{DATASET}/f38c91a1-e33f-4475-a112-3b84b1c60c1e/resource/a80e611f-5336-4306-ba2a-fd657f0f00fa/download/quartierreferencehabitation.geojson",
}
# The download URLs answer "RBAC: access denied" without a browser-like user agent.
HEADERS = {"User-Agent": "Mozilla/5.0 (carnet-maison data script)"}

PAGE = 30_000  # rows per SQL query (the API caps a result at 32 000)
AT_RISK = 3  # rain level from which a building counts as at risk ("Modérée" and above)
ORIENTATIONS = {"E": "Est", "O": "Ouest", "N": "Nord", "S": "Sud"}


# ---------------------------------------------------------------------------- address keys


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
    """Must match toAddressKey(): "3767-3771" + "rue de Mentana" -> "3767|rue de mentana"."""
    first_civic = re.split(r"\s*[-–]\s*", civic.strip())[0].lower()
    return f"{first_civic}|{normalize_street(street)}"


def parse_permit_location(emplacement: str) -> tuple[str, str] | None:
    """Same as parsePermitLocation(): "3767  rue de Mentana" -> ("3767", "rue de Mentana")."""
    match = re.match(r"^(\d+[A-Za-z]?)(?:-\d+[A-Za-z]?)?\s+(.+)$", emplacement.strip())
    return (match[1], re.sub(r"\s+", " ", match[2]).strip()) if match else None


def text(value: object) -> str:
    """A cell as clean text: missing values (None, NaN) become ""."""
    return value.strip() if isinstance(value, str) else ""


def display_street(row: dict) -> str:
    """GENERIQUE + LIEN + SPECIFIQUE + orientation: "rue" "de" "Mentana" -> "rue de Mentana"."""
    lien = text(row.get("LIEN"))
    specific = text(row.get("SPECIFIQUE"))
    name = f"{lien}{specific}" if lien.endswith(("'", "’")) else f"{lien} {specific}"
    parts = [text(row.get("GENERIQUE")), name.strip()]
    orientation = ORIENTATIONS.get(text(row.get("ORIENTATION")))
    if orientation:
        parts.append(orientation)
    return re.sub(r"\s+", " ", " ".join(p for p in parts if p)).strip()


# ---------------------------------------------------------------------------- sources


def download_sources() -> None:
    """1. Download the files of DOWNLOADS into CACHE (skips files already there) and unzip them."""
    CACHE.mkdir(parents=True, exist_ok=True)
    for name, url in DOWNLOADS.items():
        target = CACHE / name
        if not target.exists():
            print(f"Téléchargement de {name}…")
            with requests.get(url, headers=HEADERS, stream=True, timeout=300) as response:
                response.raise_for_status()
                with target.open("wb") as file:
                    for chunk in response.iter_content(1 << 20):
                        file.write(chunk)
        if name.endswith(".zip") and not (CACHE / name.removesuffix(".zip")).exists():
            with zipfile.ZipFile(target) as archive:
                archive.extractall(CACHE / name.removesuffix(".zip"))


def shapefile(folder: str) -> Path:
    return next((CACHE / folder).rglob("*.shp"))


def sql(query: str) -> list[dict]:
    response = requests.post(CKAN_SQL, json={"sql": query}, headers=HEADERS, timeout=300)
    response.raise_for_status()
    body = response.json()
    if not body.get("success"):
        raise RuntimeError(body.get("error"))
    return body["result"]["records"]


def sql_pages(query: str, cache: str) -> list[dict]:
    """Runs a query page by page (the query must have a stable ORDER BY), cached in CACHE/<cache>.json."""
    cached = CACHE / f"{cache}.json"
    if cached.exists():
        return json.loads(cached.read_text(encoding="utf-8"))
    rows: list[dict] = []
    while True:
        page = sql(f"{query} LIMIT {PAGE} OFFSET {len(rows)}")
        rows += page
        print(f"  {len(rows)} lignes")
        if len(page) < PAGE:
            cached.write_text(json.dumps(rows, ensure_ascii=False), encoding="utf-8")
            return rows


def bbox_filter(lat: str, lng: str, bounds: tuple[float, float, float, float]) -> str:
    minx, miny, maxx, maxy = bounds
    return (
        f'"{lat}" IS NOT NULL AND "{lat}" <> \'\' AND "{lng}" <> \'\' '
        f'AND "{lat}"::float BETWEEN {miny} AND {maxy} AND "{lng}"::float BETWEEN {minx} AND {maxx}'
    )


def to_points(rows: list[dict], lat: str, lng: str) -> gpd.GeoDataFrame:
    frame = pd.DataFrame(rows)
    frame = frame[pd.to_numeric(frame[lat], errors="coerce").notna()]
    return gpd.GeoDataFrame(
        frame,
        geometry=gpd.points_from_xy(frame[lng].astype(float), frame[lat].astype(float)),
        crs="EPSG:4326",
    )


# ---------------------------------------------------------------------------- steps


def load_quartiers() -> gpd.GeoDataFrame:
    """The quartiers of the 3 boroughs, with their qr-xx id and BoroughId."""
    quartiers = gpd.read_file(CACHE / "quartiers.geojson")
    quartiers = quartiers[quartiers["nom_arr"].isin(BOROUGHS)].copy()
    quartiers["sector"] = "qr-" + quartiers["no_qr"].astype(str)
    quartiers["borough"] = quartiers["nom_arr"].map(BOROUGHS)
    return quartiers[["sector", "nom_qr", "borough", "geometry"]].to_crs("EPSG:4326")


def load_addresses(quartiers: gpd.GeoDataFrame) -> gpd.GeoDataFrame:
    """2. Adresses ponctuelles inside the 3 boroughs, with their key, display street and quartier."""
    print("Adresses ponctuelles…")
    rows = sql_pages(
        f'SELECT "ADDR_DE","GENERIQUE","LIEN","SPECIFIQUE","ORIENTATION","LATITUDE","LONGITUDE" '
        f'FROM "{RESOURCES["addresses"]}" '
        f'WHERE {bbox_filter("LATITUDE", "LONGITUDE", tuple(quartiers.total_bounds))} ORDER BY "_id"',
        "addresses",
    )
    points = to_points(rows, "LATITUDE", "LONGITUDE")
    points = gpd.sjoin(points, quartiers, predicate="within", how="inner").drop(columns="index_right")
    points["civic"] = [text(c) for c in points["ADDR_DE"]]
    points["street"] = [display_street(row) for row in points.to_dict("records")]
    points["key"] = [to_address_key(c, s) for c, s in zip(points["civic"], points["street"])]
    # One point per key: the first one, as the app looks addresses up by key.
    points = points[points["civic"] != ""].drop_duplicates("key")
    print(f"  {len(points)} adresses dans les 3 arrondissements")
    return points


def join_risk(addresses: gpd.GeoDataFrame, quartiers: gpd.GeoDataFrame) -> gpd.GeoDataFrame:
    """3. Spatial join with the 25 m grid (rain, flood, heat) and the retention basins (basin)."""
    grid_path = shapefile("vuln_c5")
    grid_crs = gpd.read_file(grid_path, rows=1).crs
    area = quartiers.to_crs(grid_crs)
    grid = gpd.read_file(grid_path, bbox=tuple(area.total_bounds))
    print("Colonnes de la grille :", list(grid.columns))
    # Clip the grid to the 3 boroughs.
    grid = gpd.sjoin(grid, area[["geometry"]], predicate="intersects", how="inner")
    grid = grid[~grid.index.duplicated()].drop(columns="index_right")

    points = addresses.to_crs(grid_crs)
    # A point on a cell border or just outside the grid takes the nearest cell (25 m cells).
    joined = gpd.sjoin_nearest(
        points, grid[["Pluie_c5", "Crue_c5", "Chal_c5", "geometry"]], how="left", max_distance=25
    )
    joined = joined[~joined.index.duplicated()]

    basins_path = shapefile("cuvettes")
    basins = gpd.read_file(basins_path).to_crs(grid_crs)
    print("Colonnes des cuvettes :", list(basins.columns))
    in_basin = gpd.sjoin(points[["geometry"]], basins[["geometry"]], predicate="within", how="inner").index

    addresses = addresses.copy()
    addresses["rain"] = joined["Pluie_c5"].fillna(0).astype(int).clip(0, 5)
    addresses["flood"] = joined["Crue_c5"].fillna(0).astype(int).clip(0, 5)
    addresses["heat"] = joined["Chal_c5"]
    addresses["basin"] = addresses.index.isin(in_basin)
    return addresses


def address_records(addresses: gpd.GeoDataFrame) -> list[dict]:
    """4. AddressRecord[] with coordinates rounded to 5 decimals (about 1 m)."""
    records = []
    for row in addresses.sort_values("key").itertuples():
        risk = {"rain": int(row.rain), "flood": int(row.flood), "basin": bool(row.basin)}
        if pd.notna(row.heat):
            risk["heat"] = int(row.heat)  # optional: heat wave vulnerability (Chal_c5)
        records.append(
            {
                "key": row.key,
                "civic": row.civic,
                "street": row.street,
                "borough": row.borough,
                "lat": round(row.geometry.y, 5),
                "lng": round(row.geometry.x, 5),
                "risk": risk,
            }
        )
    return records


def count_backflow_permits(addresses: gpd.GeoDataFrame, quartiers: gpd.GeoDataFrame) -> pd.Series:
    """Permits whose nature_travaux mentions a "clapet", per quartier (by address key, else by coordinates)."""
    print("Permis avec clapet…")
    rows = sql_pages(
        f'SELECT "no_demande","emplacement","latitude","longitude" FROM "{RESOURCES["permits"]}" '
        f'WHERE "nature_travaux" ILIKE \'%clapet%\' ORDER BY "_id"',
        "permits-clapet",
    )
    permits = pd.DataFrame(rows).drop_duplicates("no_demande")
    sector_by_key = dict(zip(addresses["key"], addresses["sector"]))
    keys = [parse_permit_location(e or "") for e in permits["emplacement"]]
    permits["sector"] = [sector_by_key.get(to_address_key(*k)) if k else None for k in keys]
    located = permits[permits["sector"].isna()]
    if len(located):
        points = to_points(located.drop(columns="sector").to_dict("records"), "latitude", "longitude")
        joined = gpd.sjoin(points, quartiers[["sector", "geometry"]], predicate="within", how="inner")
        permits.loc[joined.index.intersection(permits.index), "sector"] = joined["sector"]
    return permits["sector"].value_counts()


def count_flood_calls(quartiers: gpd.GeoDataFrame) -> pd.Series:
    """SIM interventions of type "Inondation", per quartier."""
    print("Interventions du SIM (inondations)…")
    bounds = tuple(quartiers.total_bounds)
    rows: list[dict] = []
    for resource in FIRE_CALL_RESOURCES:
        rows += sql_pages(
            f'SELECT "INCIDENT_NBR","CREATION_DATE_TIME","LATITUDE","LONGITUDE" FROM "{resource}" '
            f'WHERE "INCIDENT_TYPE_DESC" = \'Inondation\' AND {bbox_filter("LATITUDE", "LONGITUDE", bounds)} '
            f'ORDER BY "_id"',
            f"fire-calls-{resource[:8]}",
        )
    calls = to_points(rows, "LATITUDE", "LONGITUDE").drop_duplicates(["INCIDENT_NBR", "CREATION_DATE_TIME"])
    joined = gpd.sjoin(calls, quartiers[["sector", "geometry"]], predicate="within", how="inner")
    return joined["sector"].value_counts()


def outline(sector: str) -> list[dict]:
    """Largest ring of the quartier, already simplified in src/features/ville/data/quartiers.json."""
    quartiers = {q["id"]: q for q in json.loads(QUARTIERS_JSON.read_text(encoding="utf-8"))}
    rings = quartiers[sector]["rings"] if sector in quartiers else []
    return max(rings, key=len) if rings else []


def sector_records(addresses: gpd.GeoDataFrame, quartiers: gpd.GeoDataFrame) -> list[dict]:
    """5. One SectorRecord per quartier: dominant rain level and the three counts."""
    protected = count_backflow_permits(addresses, quartiers)
    calls = count_flood_calls(quartiers)
    records = []
    for quartier in quartiers.sort_values("sector").itertuples():
        inside = addresses[addresses["sector"] == quartier.sector]
        records.append(
            {
                "id": quartier.sector,
                "name": quartier.nom_qr,
                "borough": quartier.borough,
                "rainRisk": int(inside["rain"].mode().iloc[0]) if len(inside) else 0,
                "buildingsAtRisk": int((inside["rain"] >= AT_RISK).sum()),
                "buildingsProtected": int(protected.get(quartier.sector, 0)),
                "pastFloodCalls": int(calls.get(quartier.sector, 0)),
                "polygon": outline(quartier.sector),
            }
        )
    return records


def write_json(name: str, rows: list[dict]) -> None:
    """6. Compact JSON into assets/data/."""
    OUT.mkdir(parents=True, exist_ok=True)
    path = OUT / name
    path.write_text(json.dumps(rows, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"{path.relative_to(ROOT)} : {len(rows)} lignes, {path.stat().st_size / 1e6:.1f} Mo")


def main() -> None:
    assert to_address_key("3767-3771", "rue de Mentana  (MTL)") == "3767|rue de mentana"
    assert normalize_street("avenue du Mont-Royal Est") == "avenue du mont-royal est"
    download_sources()
    quartiers = load_quartiers()
    addresses = join_risk(load_addresses(quartiers), quartiers)
    write_json("addresses.json", address_records(addresses))
    write_json("sectors.json", sector_records(addresses, quartiers))
    for level in range(6):
        print(f"  pluie {level} : {(addresses['rain'] == level).sum()} adresses")


if __name__ == "__main__":
    main()
