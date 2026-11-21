"""Builds src/features/ville/data/quartiers.json from the City's neighbourhood boundaries.

Source (CC-BY, Ville de Montréal): https://donnees.montreal.ca/dataset/quartiers, GeoJSON resource.
Standard library only.

Usage:
  python scripts/data/build_quartiers.py ~/Downloads/quartierreferencehabitation.geojson
"""

from __future__ import annotations

import json
import math
import sys
from pathlib import Path

OUT = Path(__file__).resolve().parents[2] / "src" / "features" / "ville" / "data" / "quartiers.json"

BOROUGHS = {
    "Ahuntsic-Cartierville": "ahuntsic-cartierville",
    "Le Plateau-Mont-Royal": "plateau-mont-royal",
    "Saint-Léonard": "saint-leonard",
}

TOLERANCE_M = 6  # Below what is visible at city zoom, keeps streets and shorelines recognizable.
MIN_PART_SHARE = 0.005  # Drops slivers smaller than 0.5 % of their neighbourhood.
METERS_PER_DEGREE = 111_320


def to_meters(point: list[float], latitude: float) -> tuple[float, float]:
    return (
        point[0] * METERS_PER_DEGREE * math.cos(math.radians(latitude)),
        point[1] * METERS_PER_DEGREE,
    )


def ring_area(ring: list[tuple[float, float]]) -> float:
    return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(ring, ring[1:] + ring[:1]))) / 2


def distance_to_segment(p, a, b) -> float:
    dx, dy = b[0] - a[0], b[1] - a[1]
    length = dx * dx + dy * dy
    t = 0 if length == 0 else max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / length))
    return math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy)


def simplify(points: list[tuple[float, float]]) -> list[int]:
    """Douglas-Peucker on an open line. Returns the indexes to keep."""
    keep = {0, len(points) - 1}
    stack = [(0, len(points) - 1)]
    while stack:
        start, end = stack.pop()
        if end - start < 2:
            continue
        index = max(
            range(start + 1, end),
            key=lambda i: distance_to_segment(points[i], points[start], points[end]),
        )
        if distance_to_segment(points[index], points[start], points[end]) > TOLERANCE_M:
            keep.add(index)
            stack += [(start, index), (index, end)]
    return sorted(keep)


def simplify_ring(ring: list[list[float]], latitude: float) -> list[dict]:
    """Takes a closed GeoJSON ring and returns an open ring of map coordinates."""
    open_ring = ring[:-1] if ring[0] == ring[-1] else ring
    meters = [to_meters(p, latitude) for p in open_ring]
    # Split at the point farthest from the start, because a closed line has no natural ends.
    far = max(range(len(meters)), key=lambda i: math.dist(meters[0], meters[i]))
    first = simplify(meters[: far + 1])
    second = simplify(meters[far:] + meters[:1])
    indexes = first + [far + i for i in second[1:-1]]
    return [
        {"latitude": round(open_ring[i][1], 5), "longitude": round(open_ring[i][0], 5)}
        for i in indexes
    ]


def to_quartier(feature: dict) -> dict:
    props = feature["properties"]
    geometry = feature["geometry"]
    polygons = geometry["coordinates"] if geometry["type"] == "MultiPolygon" else [geometry["coordinates"]]
    outers = [polygon[0] for polygon in polygons]
    latitude = sum(point[1] for ring in outers for point in ring) / sum(len(ring) for ring in outers)
    areas = [ring_area([to_meters(p, latitude) for p in ring[:-1]]) for ring in outers]
    kept = [ring for ring, area in zip(outers, areas) if area >= sum(areas) * MIN_PART_SHARE]
    return {
        "id": f"qr-{props['no_qr']}",
        "name": props["nom_qr"],
        "borough": BOROUGHS[props["nom_arr"]],
        "rings": [simplify_ring(ring, latitude) for ring in kept],
    }


def main() -> None:
    source = json.loads(Path(sys.argv[1]).expanduser().read_text(encoding="utf-8"))
    features = [f for f in source["features"] if f["properties"].get("nom_arr") in BOROUGHS]
    quartiers = sorted((to_quartier(f) for f in features), key=lambda q: q["id"])
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(quartiers, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    points = sum(len(ring) for q in quartiers for ring in q["rings"])
    print(f"{len(quartiers)} quartiers, {points} points, {OUT.stat().st_size / 1024:.0f} Ko")


if __name__ == "__main__":
    main()
