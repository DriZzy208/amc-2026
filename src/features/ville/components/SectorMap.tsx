import { Fragment, useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import MapView, { Polygon, Polyline, type Region } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { riskColor, type Sector } from '@/shared/domain';
import { useTheme } from '@/shared/theme';

import { CITY } from '../cityColors';
import {
  boundsOf,
  flyToRegion,
  focusRegion,
  isInView,
  regionContaining,
  type MapSize,
} from '../mapCamera';
import { withAlpha } from '../sector';
import type { SectorShape } from '../types';
import { PILL_HEIGHT } from './SelectedSectorPill';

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

/** Keeps sectors clear of the status bar, the filter button and the selected-sector pill. */
function mapPadding(spacing: Record<'lg' | 'xxl', number>, topInset: number) {
  return {
    top: topInset + spacing.xxl * 2,
    right: spacing.lg,
    bottom: PILL_HEIGHT + spacing.lg,
    left: spacing.lg,
  };
}

type Props = {
  shapes: SectorShape[];
  sectors: Sector[];
  /** A new object on each tap, so tapping the same sector again re-centers on it. */
  selection: { id: string } | null;
  onSelect: (id: string) => void;
};

export function SectorMap({ shapes, sectors, selection, onSelect }: Props) {
  const { spacing } = useTheme();
  const colors = CITY;
  const { top: topInset } = useSafeAreaInsets();
  const mapRef = useRef<MapView>(null);
  const regionRef = useRef<Region>(MONTREAL_REGION);
  const sizeRef = useRef<MapSize | null>(null);
  const cancelFlightRef = useRef<(() => void) | null>(null);
  const focusedRef = useRef(false);
  const [border, setBorder] = useState(BORDER_FAR);
  const byId = new Map(sectors.map((s) => [s.id, s]));

  // Neighbours share a border: drawing higher risks last keeps that border in a single color.
  const drawOrder = (shape: SectorShape) =>
    shape.id === selection?.id ? SELECTED_ORDER : (byId.get(shape.id)?.rainRisk ?? -1);
  const ordered = [...shapes].sort((a, b) => drawOrder(a) - drawOrder(b));

  useEffect(() => {
    const shape = selection && shapes.find((s) => s.id === selection.id);
    const map = mapRef.current;
    const wasFocused = focusedRef.current;
    focusedRef.current = Boolean(shape);

    // Leaving the focus returns to the view of all sectors.
    if (!shape && wasFocused) {
      map?.fitToCoordinates(
        shapes.flatMap((item) => item.rings.flat()),
        { edgePadding: mapPadding(spacing, topInset), animated: true },
      );
    }
    if (!shape || !map || !sizeRef.current) return;

    const from = regionRef.current;
    const bounds = boundsOf(shape.rings);
    const to = focusRegion(bounds, sizeRef.current, mapPadding(spacing, topInset));
    // Off screen: the flight zooms out just enough to show it on the way.
    const zoomOut = isInView(bounds, from) ? null : regionContaining(from, bounds);
    const cancel = flyToRegion(map, from, to, zoomOut);
    cancelFlightRef.current = cancel;
    return cancel;
  }, [selection, shapes, spacing, topInset]);

  function trackRegion(region: Region) {
    regionRef.current = region;
    setBorder(borderForZoom(region.longitudeDelta));
  }

  // initialRegion alone can land off-center on iOS, so frame the sectors once the map is ready.
  function frameSectors() {
    mapRef.current?.fitToCoordinates(
      shapes.flatMap((shape) => shape.rings.flat()),
      { edgePadding: mapPadding(spacing, topInset), animated: false },
    );
  }

  return (
    <View
      style={{ flex: 1 }}
      onLayout={(event) => {
        sizeRef.current = event.nativeEvent.layout;
      }}
      // A finger on the map takes over from a running flight.
      onTouchStart={() => cancelFlightRef.current?.()}>
      <MapView
        ref={mapRef}
        style={{ flex: 1 }}
        initialRegion={MONTREAL_REGION}
        userInterfaceStyle="dark"
        // Keeps the Apple Maps logo and legal notice visible above the floating bar.
        legalLabelInsets={{ top: 0, left: 0, right: 0, bottom: PILL_HEIGHT + spacing.sm }}
        appleLogoInsets={{ top: 0, left: 0, right: 0, bottom: PILL_HEIGHT + spacing.sm }}
        showsCompass={false}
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
                  fillColor={withAlpha(color, '40')}
                  tappable
                  onPress={() => onSelect(shape.id)}
                />
                {/* A solid white line under a dashed colored one gives the two-tone border. */}
                <Polyline
                  coordinates={outline}
                  strokeColor={CITY.text}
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
    </View>
  );
}
