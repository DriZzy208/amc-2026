import { Fragment, useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import MapView, { Polygon, Polyline, type Region } from 'react-native-maps';

import { riskColor, type Sector } from '@/shared/domain';
import { palette, useTheme } from '@/shared/theme';

import {
  boundsOf,
  flyToRegion,
  focusRegion,
  isInView,
  regionContaining,
  type MapSize,
} from '../mapCamera';
import type { SectorShape } from '../types';
import { RiskLegend } from './RiskLegend';

// Leaves room for the headline and at least one priority sector on a small iPhone.
const MAP_HEIGHT = 260;
const NEUTRAL_BORDER_WIDTH = 0.5;
const SELECTED_EXTRA_WIDTH = 1;
const SELECTED_ORDER = 99; // Above every risk level, so the selection is drawn last.

// Borders thin out with the zoom. Shared objects let React skip renders within a same level.
const BORDER_FAR = { width: 0.75, dash: [2, 2] };
const BORDER_MID = { width: 1, dash: [3, 2] };
const BORDER_NEAR = { width: 1.5, dash: [4, 3] };

function borderForZoom(longitudeDelta: number) {
  if (longitudeDelta > 0.1) return BORDER_FAR;
  if (longitudeDelta > 0.05) return BORDER_MID;
  return BORDER_NEAR;
}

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

/** The larger top padding keeps sectors clear of the legend. */
function mapPadding(spacing: Record<'lg' | 'xl' | 'xxl', number>) {
  return { top: spacing.xxl * 2, right: spacing.lg, bottom: spacing.xl, left: spacing.lg };
}

type Props = {
  shapes: SectorShape[];
  sectors: Sector[];
  /** A new object on each tap, so tapping the same sector again re-centers on it. */
  selection: { id: string } | null;
  onSelect: (id: string) => void;
};

export function SectorMap({ shapes, sectors, selection, onSelect }: Props) {
  const { colors, spacing } = useTheme();
  const mapRef = useRef<MapView>(null);
  const regionRef = useRef<Region>(MONTREAL_REGION);
  const sizeRef = useRef<MapSize | null>(null);
  const cancelFlightRef = useRef<(() => void) | null>(null);
  const [border, setBorder] = useState(BORDER_FAR);
  const byId = new Map(sectors.map((s) => [s.id, s]));

  // Neighbours share a border: drawing higher risks last keeps that border in a single color.
  const drawOrder = (shape: SectorShape) =>
    shape.id === selection?.id ? SELECTED_ORDER : (byId.get(shape.id)?.rainRisk ?? -1);
  const ordered = [...shapes].sort((a, b) => drawOrder(a) - drawOrder(b));

  useEffect(() => {
    const shape = selection && shapes.find((s) => s.id === selection.id);
    const map = mapRef.current;
    if (!shape || !map || !sizeRef.current) return;

    const from = regionRef.current;
    const bounds = boundsOf(shape.rings);
    const to = focusRegion(bounds, sizeRef.current, mapPadding(spacing));
    // Off screen: the flight zooms out just enough to show it on the way.
    const zoomOut = isInView(bounds, from) ? null : regionContaining(from, bounds);
    const cancel = flyToRegion(map, from, to, zoomOut);
    cancelFlightRef.current = cancel;
    return cancel;
  }, [selection, shapes, spacing]);

  function trackRegion(region: Region) {
    regionRef.current = region;
    setBorder(borderForZoom(region.longitudeDelta));
  }

  // initialRegion alone can land off-center on iOS, so frame the sectors once the map is ready.
  function frameSectors() {
    mapRef.current?.fitToCoordinates(
      shapes.flatMap((shape) => shape.rings.flat()),
      { edgePadding: mapPadding(spacing), animated: false },
    );
  }

  return (
    <View
      style={{ height: MAP_HEIGHT }}
      onLayout={(event) => {
        sizeRef.current = event.nativeEvent.layout;
      }}
      // A finger on the map takes over from a running flight.
      onTouchStart={() => cancelFlightRef.current?.()}>
      <MapView
        ref={mapRef}
        style={{ flex: 1 }}
        initialRegion={MONTREAL_REGION}
        onMapReady={frameSectors}
        onRegionChange={trackRegion}
        onRegionChangeComplete={trackRegion}>
        {ordered.flatMap((shape) => {
          const sector = byId.get(shape.id);
          return shape.rings.map((ring, index) => {
            const outline = [...ring, ring[0]];
            const key = `${shape.id}-${index}`;

            // Neighbourhood with no aggregates yet: visible, but not presented as a risk level.
            if (!sector) {
              return (
                <Fragment key={key}>
                  <Polygon
                    coordinates={ring}
                    strokeWidth={0}
                    strokeColor="transparent"
                    fillColor={withAlpha(colors.textMuted, '18')}
                  />
                  <Polyline
                    coordinates={outline}
                    strokeColor={colors.textMuted}
                    strokeWidth={NEUTRAL_BORDER_WIDTH}
                  />
                </Fragment>
              );
            }

            const color = colors[riskColor(sector.rainRisk)];

            if (shape.id === selection?.id) {
              return (
                <Fragment key={key}>
                  <Polygon
                    coordinates={ring}
                    strokeWidth={0}
                    strokeColor="transparent"
                    fillColor={withAlpha(color, '80')}
                    tappable
                    onPress={() => onSelect(shape.id)}
                  />
                  <Polyline
                    coordinates={outline}
                    strokeColor={color}
                    strokeWidth={border.width + SELECTED_EXTRA_WIDTH}
                  />
                </Fragment>
              );
            }

            return (
              <Fragment key={key}>
                <Polygon
                  coordinates={ring}
                  strokeWidth={0}
                  strokeColor="transparent"
                  fillColor={withAlpha(color, '30')}
                  tappable
                  onPress={() => onSelect(shape.id)}
                />
                {/* A solid white line under a dashed colored one gives the two-tone border. */}
                <Polyline
                  coordinates={outline}
                  strokeColor={palette.light.background}
                  strokeWidth={border.width}
                />
                <Polyline
                  coordinates={outline}
                  strokeColor={color}
                  strokeWidth={border.width}
                  lineCap="butt"
                  lineDashPattern={border.dash}
                />
              </Fragment>
            );
          });
        })}
      </MapView>
      <RiskLegend />
    </View>
  );
}
