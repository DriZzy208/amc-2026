import type MapView from 'react-native-maps';
import type { BoundingBox, EdgePadding, Region } from 'react-native-maps';

import type { LatLng } from '@/shared/data';

type Bounds = { north: number; south: number; east: number; west: number };
export type MapSize = { width: number; height: number };

// Tune the speed here. One move and, if needed, one zoom: no intermediate step and no bounce.
export const CAMERA_MS = 500;

// Tune the selection zoom here. Each value is the share of the visible map taken by the sector,
// on its limiting dimension. The visible map already excludes the margins of mapPadding.
const SECTOR_FILL = {
  /** Below this, the sector is too small and the map zooms in. */
  zoomInBelow: 0.25,
  /** Share reached after zooming in. */
  zoomInTo: 0.5,
  /** Above this, the sector no longer fits and the map zooms out just enough. */
  fitAbove: 1,
};

export function boundsOf(rings: LatLng[][]): Bounds {
  const points = rings.flat();
  const latitudes = points.map((point) => point.latitude);
  const longitudes = points.map((point) => point.longitude);
  return {
    north: Math.max(...latitudes),
    south: Math.min(...latitudes),
    east: Math.max(...longitudes),
    west: Math.min(...longitudes),
  };
}

/** Share of the visible map the sector takes at this zoom, on its limiting dimension. */
export function sectorFill(
  bounds: Bounds,
  view: Region,
  size: MapSize,
  padding: EdgePadding,
): number {
  const visibleHeight = size.height - padding.top - padding.bottom;
  const visibleWidth = size.width - padding.left - padding.right;
  const sectorHeight = ((bounds.north - bounds.south) / view.latitudeDelta) * size.height;
  const sectorWidth = ((bounds.east - bounds.west) / view.longitudeDelta) * size.width;
  return Math.max(sectorHeight / visibleHeight, sectorWidth / visibleWidth);
}

/** Multiplies the visible span: below 1 zooms in, above 1 zooms out. */
function zoomScaleFor(fill: number): number {
  if (fill <= 0) return 1;
  if (fill < SECTOR_FILL.zoomInBelow) return fill / SECTOR_FILL.zoomInTo;
  if (fill > SECTOR_FILL.fitAbove) return fill / SECTOR_FILL.fitAbove;
  return 1;
}

/** Final framing: the sector centered in the visible part of the map, at the right zoom. */
export function frameSector(
  bounds: Bounds,
  view: Region,
  size: MapSize,
  padding: EdgePadding,
): Region {
  const scale = zoomScaleFor(sectorFill(bounds, view, size, padding));
  const latitudeDelta = view.latitudeDelta * scale;
  const longitudeDelta = view.longitudeDelta * scale;

  return {
    latitude:
      (bounds.north + bounds.south) / 2 +
      (latitudeDelta * (padding.top - padding.bottom)) / (2 * size.height),
    longitude:
      (bounds.east + bounds.west) / 2 +
      (longitudeDelta * (padding.right - padding.left)) / (2 * size.width),
    latitudeDelta,
    longitudeDelta,
  };
}

/** Region showing the whole bounds in the visible part of the map. */
function overviewRegion(bounds: Bounds, view: Region, size: MapSize, padding: EdgePadding): Region {
  const scale = sectorFill(bounds, view, size, padding);
  const latitudeDelta = view.latitudeDelta * scale;
  const longitudeDelta = view.longitudeDelta * scale;
  return {
    latitude:
      (bounds.north + bounds.south) / 2 +
      (latitudeDelta * (padding.top - padding.bottom)) / (2 * size.height),
    longitude:
      (bounds.east + bounds.west) / 2 +
      (longitudeDelta * (padding.right - padding.left)) / (2 * size.width),
    latitudeDelta,
    longitudeDelta,
  };
}

/** Starts and stops with no speed and no acceleration, so neither end shows a jolt. */
function smootherStep(t: number): number {
  return t * t * t * (t * (6 * t - 15) + 10);
}

function regionOf({ northEast, southWest }: BoundingBox): Region {
  return {
    latitude: (northEast.latitude + southWest.latitude) / 2,
    longitude: (northEast.longitude + southWest.longitude) / 2,
    latitudeDelta: northEast.latitude - southWest.latitude,
    longitudeDelta: northEast.longitude - southWest.longitude,
  };
}

/**
 * Moves the camera in a single transition from where the map really is. The clock starts on the
 * first drawn frame, so the render of a new selection never eats into the animation.
 */
function moveCamera(
  map: MapView,
  target: (view: Region) => Region,
  lastRegion: Region,
  onEnd: () => void,
) {
  let frame = 0;
  let cancelled = false;

  Promise.all([map.getCamera(), map.getMapBoundaries().catch(() => null)])
    .then(([start, boundaries]) => {
      if (cancelled) return;
      const view = boundaries ? regionOf(boundaries) : lastRegion;
      const to = target(view);
      const zoomScale = Math.log(to.latitudeDelta / view.latitudeDelta);
      let startedAt: number | null = null;

      const step = (time: number) => {
        startedAt ??= time;
        const t = Math.min(1, (time - startedAt) / CAMERA_MS);
        const eased = smootherStep(t);
        map.setCamera({
          center: {
            latitude: start.center.latitude + (to.latitude - start.center.latitude) * eased,
            longitude: start.center.longitude + (to.longitude - start.center.longitude) * eased,
          },
          // Apple Maps reads the altitude, Google Maps the zoom level.
          ...(start.altitude !== undefined && {
            altitude: start.altitude * Math.exp(zoomScale * eased),
          }),
          ...(start.zoom !== undefined && {
            zoom: start.zoom - (zoomScale * eased) / Math.LN2,
          }),
        });
        if (t < 1) frame = requestAnimationFrame(step);
        else onEnd();
      };
      frame = requestAnimationFrame(step);
    })
    .catch(() => {
      if (!cancelled) map.animateToRegion(target(lastRegion), CAMERA_MS);
    });

  return () => {
    cancelled = true;
    cancelAnimationFrame(frame);
  };
}

/** Moves to the sector, framed by frameSector. Returns a cancel. */
export function moveToSector(
  map: MapView,
  bounds: Bounds,
  size: MapSize,
  padding: EdgePadding,
  lastRegion: Region,
  onEnd: () => void,
) {
  return moveCamera(map, (view) => frameSector(bounds, view, size, padding), lastRegion, onEnd);
}

/** Moves back to the view of all sectors. Returns a cancel. */
export function moveToOverview(
  map: MapView,
  bounds: Bounds,
  size: MapSize,
  padding: EdgePadding,
  lastRegion: Region,
  onEnd: () => void,
) {
  return moveCamera(map, (view) => overviewRegion(bounds, view, size, padding), lastRegion, onEnd);
}
