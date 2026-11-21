import type { Sector } from '@/shared/domain';

export type LatLng = { latitude: number; longitude: number };

/** One row of the embedded sectors.json: aggregates plus a simplified outline (closed ring, no repeat). */
export type SectorRecord = Sector & { polygon: LatLng[] };
