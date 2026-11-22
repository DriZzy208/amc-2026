import { Fragment, useEffect, useEffectEvent, useRef, useState } from 'react';
import { View } from 'react-native';
import MapView, { Polygon, Polyline, type Region } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { riskColor } from '@/shared/domain';
import { useTheme } from '@/shared/theme';

import { CITY } from '../cityColors';
import type { ShownSector } from '../criteria';
import { boundsOf, moveToOverview, moveToSector, type MapSize } from '../mapCamera';
import { withAlpha } from '../sector';
import type { SectorShape } from '../types';

const NEUTRAL_BORDER_WIDTH = 0.5;
const SELECTED_EXTRA_WIDTH = 2;
// White halo under the selected border, so it stands out from its neighbours.
const SELECTED_HALO_WIDTH = 4;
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

// The whole island; frameSectors() then fits it between the status bar and the panel.
const MONTREAL_REGION = {
  latitude: 45.555,
  longitude: -73.725,
  latitudeDelta: 0.32,
  longitudeDelta: 0.52,
};

/** Frames sectors between the status bar, the filter button and the panel at rest. */
function mapPadding(
  spacing: Record<'lg' | 'xxl', number>,
  topInset: number,
  coveredBottom: number,
) {
  return {
    top: topInset + spacing.xxl * 2,
    right: spacing.lg,
    bottom: coveredBottom + spacing.lg,
    left: spacing.lg,
  };
}

type Props = {
  shapes: SectorShape[];
  sectors: ShownSector[];
  /** A new object on each tap, so tapping the same sector again re-centers on it. */
  selection: { id: string } | null;
  onSelect: (id: string) => void;
  /** Height hidden by the panel at rest, at the bottom of this full-screen map. */
  coveredBottom: number;
  /** Called when the camera has finished moving after a selection change. */
  onMoveEnd: () => void;
};

export function SectorMap({
  shapes,
  sectors,
  selection,
  onSelect,
  coveredBottom,
  onMoveEnd,
}: Props) {
  const { spacing } = useTheme();
  const colors = CITY;
  const { top: topInset } = useSafeAreaInsets();
  const mapRef = useRef<MapView>(null);
  const regionRef = useRef<Region>(MONTREAL_REGION);
  const sizeRef = useRef<MapSize | null>(null);
  const cancelFlightRef = useRef<(() => void) | null>(null);
  const focusedRef = useRef(false);
  const flyingRef = useRef(false);
  const [border, setBorder] = useState(BORDER_FAR);
  const byId = new Map(sectors.map((s) => [s.id, s]));

  // Neighbours share a border: drawing higher risks last keeps that border in a single color.
  const drawOrder = (shape: SectorShape) =>
    shape.id === selection?.id ? SELECTED_ORDER : (byId.get(shape.id)?.level ?? -1);
  const ordered = [...shapes].sort((a, b) => drawOrder(a) - drawOrder(b));

  const frameSelection = useEffectEvent((current: Props['selection']) => {
    const shape = current && shapes.find((s) => s.id === current.id);
    const map = mapRef.current;
    const size = sizeRef.current;
    const wasFocused = focusedRef.current;
    focusedRef.current = Boolean(shape);

    if (!map || !size || (!shape && !wasFocused)) {
      onMoveEnd();
      return;
    }

    const finish = () => {
      flyingRef.current = false;
      setBorder(borderForZoom(regionRef.current.longitudeDelta));
      onMoveEnd();
    };
    const padding = mapPadding(spacing, topInset, coveredBottom);
    flyingRef.current = true;
    // Leaving the focus returns to the view of all sectors.
    const cancel = shape
      ? moveToSector(map, boundsOf(shape.rings), size, padding, regionRef.current, finish)
      : moveToOverview(
          map,
          boundsOf(shapes.flatMap((item) => item.rings)),
          size,
          padding,
          regionRef.current,
          finish,
        );
    cancelFlightRef.current = cancel;
    return () => {
      cancel();
      flyingRef.current = false;
    };
  });

  // Only a selection moves the camera: dragging the panel just reveals the map.
  useEffect(() => frameSelection(selection), [selection]);

  // Redrawing every outline mid-flight would drop frames: the border waits for the landing.
  function trackRegion(region: Region) {
    regionRef.current = region;
    if (!flyingRef.current) setBorder(borderForZoom(region.longitudeDelta));
  }

  // initialRegion alone can land off-center on iOS, so frame the sectors once the map is ready.
  function frameSectors() {
    mapRef.current?.fitToCoordinates(
      shapes.flatMap((shape) => shape.rings.flat()),
      { edgePadding: mapPadding(spacing, topInset, coveredBottom), animated: false },
    );
  }

  return (
    <View
      style={{ flex: 1 }}
      onLayout={(event) => {
        sizeRef.current = event.nativeEvent.layout;
      }}
      // A finger on the map takes over from a running flight.
      onTouchStart={() => {
        cancelFlightRef.current?.();
        flyingRef.current = false;
      }}>
      <MapView
        ref={mapRef}
        style={{ flex: 1 }}
        initialRegion={MONTREAL_REGION}
        userInterfaceStyle="dark"
        // Keeps the Apple Maps logo and legal notice visible above the panel at rest.
        legalLabelInsets={{ top: 0, left: 0, right: 0, bottom: coveredBottom + spacing.sm }}
        appleLogoInsets={{ top: 0, left: 0, right: 0, bottom: coveredBottom + spacing.sm }}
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

            const color = colors[riskColor(sector.level)];

            if (shape.id === selection?.id) {
              return (
                <Fragment key={key}>
                  <Polygon
                    coordinates={ring}
                    strokeWidth={0}
                    strokeColor="transparent"
                    fillColor={withAlpha(color, 'B3')}
                    tappable
                    onPress={() => onSelect(shape.id)}
                  />
                  <Polyline
                    coordinates={outline}
                    strokeColor={CITY.text}
                    strokeWidth={border.width + SELECTED_HALO_WIDTH}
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
                  // Fainter while another sector is selected, so the selection reads first.
                  fillColor={withAlpha(color, selection ? '1A' : '40')}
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
