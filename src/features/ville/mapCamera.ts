import type MapView from 'react-native-maps';
import type { EdgePadding, Region } from 'react-native-maps';

import type { LatLng } from '@/shared/data';

type Bounds = { north: number; south: number; east: number; west: number };
export type MapSize = { width: number; height: number };

const FLIGHT_MS = 1200;
const RECENTER_MS = 700;

// Top of the map hidden by the status bar and filter button, as a share of its height.
const TOP_OVERLAY_SHARE = 0.18;
// Extra room around the view and the sector during the zoom-out step.
const ZOOM_OUT_MARGIN = 1.2;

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

function viewBounds(region: Region): Bounds {
  return {
    north: region.latitude + region.latitudeDelta / 2,
    south: region.latitude - region.latitudeDelta / 2,
    east: region.longitude + region.longitudeDelta / 2,
    west: region.longitude - region.longitudeDelta / 2,
  };
}

/** True when the whole sector is on screen and clear of the top overlays. */
export function isInView(bounds: Bounds, region: Region): boolean {
  const view = viewBounds(region);
  return (
    bounds.north <= view.north - region.latitudeDelta * TOP_OVERLAY_SHARE &&
    bounds.south >= view.south &&
    bounds.east <= view.east &&
    bounds.west >= view.west
  );
}

/** Region framing the sector inside the map, as fitToCoordinates would. */
export function focusRegion(bounds: Bounds, size: MapSize, padding: EdgePadding): Region {
  const latitude = (bounds.north + bounds.south) / 2;
  const longitudePerLatitude = size.width / size.height / Math.cos((latitude * Math.PI) / 180);
  const neededLatitude =
    ((bounds.north - bounds.south) * size.height) / (size.height - padding.top - padding.bottom);
  const neededLongitude =
    ((bounds.east - bounds.west) * size.width) / (size.width - padding.left - padding.right);
  const latitudeDelta = Math.max(neededLatitude, neededLongitude / longitudePerLatitude);
  const longitudeDelta = latitudeDelta * longitudePerLatitude;
  return {
    latitude: latitude + (latitudeDelta * (padding.top - padding.bottom)) / (2 * size.height),
    longitude:
      (bounds.east + bounds.west) / 2 +
      (longitudeDelta * (padding.right - padding.left)) / (2 * size.width),
    latitudeDelta,
    longitudeDelta,
  };
}

function easeInOut(t: number): number {
  return (1 - Math.cos(Math.PI * t)) / 2;
}

/**
 * Moves the camera along one continuous curve, frame by frame. With a zoomOut region, the curve
 * peaks there halfway through, so leaving, travelling and arriving never stop. Returns a cancel.
 */
export function flyToRegion(map: MapView, from: Region, to: Region, zoomOut: Region | null) {
  const duration = zoomOut ? FLIGHT_MS : RECENTER_MS;
  const endScale = Math.log(to.latitudeDelta / from.latitudeDelta);
  const peakScale = zoomOut
    ? Math.log(
        Math.max(
          zoomOut.latitudeDelta / from.latitudeDelta,
          zoomOut.longitudeDelta / from.longitudeDelta,
        ),
      )
    : 0;
  const lift = zoomOut ? Math.max(0, peakScale - endScale / 2) : 0;
  let frame = 0;
  let cancelled = false;

  map
    .getCamera()
    .then((start) => {
      if (cancelled) return;
      const startedAt = Date.now();
      const step = () => {
        const t = Math.min(1, (Date.now() - startedAt) / duration);
        const eased = easeInOut(t);
        const scale = endScale * eased + lift * 4 * eased * (1 - eased);
        map.setCamera({
          center: {
            latitude: start.center.latitude + (to.latitude - start.center.latitude) * eased,
            longitude: start.center.longitude + (to.longitude - start.center.longitude) * eased,
          },
          // Apple Maps reads the altitude, Google Maps the zoom level.
          ...(start.altitude !== undefined && { altitude: start.altitude * Math.exp(scale) }),
          ...(start.zoom !== undefined && { zoom: start.zoom - scale / Math.LN2 }),
        });
        if (t < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    })
    .catch(() => {
      if (!cancelled) map.animateToRegion(to, duration);
    });

  return () => {
    cancelled = true;
    cancelAnimationFrame(frame);
  };
}

/** Smallest region showing both the current view and the sector. */
export function regionContaining(region: Region, bounds: Bounds): Region {
  const view = viewBounds(region);
  const north = Math.max(view.north, bounds.north);
  const south = Math.min(view.south, bounds.south);
  const east = Math.max(view.east, bounds.east);
  const west = Math.min(view.west, bounds.west);
  return {
    latitude: (north + south) / 2,
    longitude: (east + west) / 2,
    latitudeDelta: (north - south) * ZOOM_OUT_MARGIN,
    longitudeDelta: (east - west) * ZOOM_OUT_MARGIN,
  };
}
