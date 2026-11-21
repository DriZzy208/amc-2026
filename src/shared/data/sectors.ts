import raw from '@/assets/data/sectors.json';

import { DEMO_SECTORS } from './fixtures';
import type { SectorRecord } from './types';

// Contract with scripts/data/build_data.py:
//   assets/data/sectors.json is exactly SectorRecord[] = Sector & { polygon: { latitude, longitude }[] }.
//   One entry per sector (neighbourhood or 250 m square), polygon simplified to a few dozen points.
// An empty array falls back to fixtures.

const records = raw as SectorRecord[];

export const SECTORS: SectorRecord[] = records.length > 0 ? records : DEMO_SECTORS;
