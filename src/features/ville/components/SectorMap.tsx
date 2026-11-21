import { useRef } from 'react';
import { View } from 'react-native';
import MapView, { Polygon } from 'react-native-maps';

import { riskColor, type Sector } from '@/shared/domain';
import { useTheme } from '@/shared/theme';

import type { SectorShape } from '../types';
import { RiskLegend } from './RiskLegend';

// Leaves room for the headline and at least one priority sector on a small iPhone.
const MAP_HEIGHT = 260;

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
  const { colors, spacing } = useTheme();
  const mapRef = useRef<MapView>(null);
  const byId = new Map(sectors.map((s) => [s.id, s]));

  // initialRegion alone can land off-center on iOS, so frame the sectors once the map is ready.
  function frameSectors() {
    mapRef.current?.fitToCoordinates(
      shapes.flatMap((shape) => shape.coordinates),
      {
        // The larger top padding keeps sectors clear of the legend.
        edgePadding: {
          top: spacing.xxl * 2,
          right: spacing.lg,
          bottom: spacing.xl,
          left: spacing.lg,
        },
        animated: false,
      },
    );
  }

  return (
    <View style={{ height: MAP_HEIGHT }}>
      <MapView
        ref={mapRef}
        style={{ flex: 1 }}
        initialRegion={MONTREAL_REGION}
        onMapReady={frameSectors}>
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
      <RiskLegend />
    </View>
  );
}
