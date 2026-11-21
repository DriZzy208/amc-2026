import MapView, { Polygon } from 'react-native-maps';

import { riskColor, type Sector } from '@/shared/domain';
import { useTheme } from '@/shared/theme';

import type { SectorShape } from '../types';

const MAP_HEIGHT = 320;

// Centered on the three boroughs covered by the data.
const MONTREAL_REGION = {
  latitude: 45.56,
  longitude: -73.62,
  latitudeDelta: 0.12,
  longitudeDelta: 0.12,
};

/** Appends a 2-hex-digit alpha to a #RRGGBB theme color, so fills stay translucent over the map. */
function withAlpha(hex: string, alpha: string): string {
  return `${hex}${alpha}`;
}

type Props = {
  shapes: SectorShape[];
  sectors: Sector[];
  onSelect: (id: string) => void;
};

export function SectorMap({ shapes, sectors, onSelect }: Props) {
  const { colors } = useTheme();
  const byId = new Map(sectors.map((s) => [s.id, s]));

  return (
    <MapView style={{ height: MAP_HEIGHT }} initialRegion={MONTREAL_REGION}>
      {shapes.map((shape) => {
        const sector = byId.get(shape.id);
        if (!sector) return null;
        const color = colors[riskColor(sector.rainRisk)];
        return (
          <Polygon
            key={shape.id}
            coordinates={shape.coordinates}
            strokeColor={color}
            fillColor={withAlpha(color, '55')}
            tappable
            onPress={() => onSelect(shape.id)}
          />
        );
      })}
    </MapView>
  );
}
