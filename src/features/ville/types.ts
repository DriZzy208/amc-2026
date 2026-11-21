import type { LatLng } from '@/shared/data';

/** A neighbourhood can have several parts, such as islands in the river. */
export type SectorShape = { id: string; rings: LatLng[][] };
