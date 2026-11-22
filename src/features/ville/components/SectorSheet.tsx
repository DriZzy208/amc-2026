import { useEffect, useMemo, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import {
  AccessibilityInfo,
  Animated,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/shared/theme';

import { CITY } from '../cityColors';
import { withAlpha } from '../sector';
import { MAP_PARALLAX, settleOffset, sheetGeometry, touchOffset } from '../sheetGeometry';
import { MAP_BUTTON_SIZE } from './MapRoundButton';
import { PILL_HEIGHT } from './SelectedSectorPill';

// Scroll past the pin over which the status bar scrim appears.
const SCRIM_FADE_DISTANCE = 24;
// One surface from the junction with the map to the bottom of the screen, behind the tab bar.
const PANEL_SURFACE = CITY.surface;

function useReduceMotion() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setEnabled);
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setEnabled);
    return () => subscription.remove();
  }, []);

  return enabled;
}

type Props = {
  /** Persistent full-screen layer, told how much of it the panel hides at rest. */
  renderMap: (coveredBottom: number) => ReactNode;
  /** Buttons floating over the map, passing behind the panel as it rises. */
  controls: ReactNode;
  bar: ReactNode;
  /** Each new value brings the panel back to rest, so the camera move stays visible. */
  revealSignal: unknown;
  /** Gets the height its first block must add on top, so its color reaches the map. */
  children: (firstBlockInset: number) => ReactNode;
};

/**
 * One native scroll drives everything: the header rises and pins, the rows continue under it,
 * and the map follows at a fraction of the header's speed.
 */
export function SectorSheet({ renderMap, controls, bar, revealSignal, children }: Props) {
  const { spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReduceMotion();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [height, setHeight] = useState(0);
  const [scrollY] = useState(() => new Animated.Value(0));
  const [touchScroll, setTouchScroll] = useState(0);

  const layout = sheetGeometry({
    height,
    topInset: insets.top,
    bottomInset: insets.bottom,
    gap: spacing.sm,
    headerHeight: PILL_HEIGHT,
  });
  const { collapseDistance, coveredBottom } = layout;
  // Memoized: the panel's touch area re-renders this component during a scroll, not the map.
  const map = useMemo(() => renderMap(coveredBottom), [renderMap, coveredBottom]);
  const firstBlockInset = layout.headerOverlap + spacing.xs;
  const content = useMemo(() => children(firstBlockInset), [children, firstBlockInset]);
  // Keeps interpolation ranges valid before the first layout.
  const collapseEnd = Math.max(collapseDistance, 1);

  const onScroll = useMemo(
    () =>
      Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
        useNativeDriver: true,
        listener: (event: NativeSyntheticEvent<NativeScrollEvent>) => {
          setTouchScroll(touchOffset(event.nativeEvent.contentOffset.y, collapseDistance));
        },
      }),
    [scrollY, collapseDistance],
  );

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  }, [revealSignal]);

  function settle(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const { contentOffset, targetContentOffset } = event.nativeEvent;
    const y = settleOffset(targetContentOffset?.y ?? contentOffset.y, collapseDistance);
    if (y !== null) scrollRef.current?.scrollTo({ y, animated: true });
  }

  const mapTranslateY = scrollY.interpolate({
    inputRange: [0, collapseEnd],
    outputRange: [0, -(reduceMotion ? 0 : MAP_PARALLAX) * collapseDistance],
    extrapolate: 'clamp',
  });
  // Leaves the screen with the map, slower than the header, so the two never overlap.
  const controlsBottom = insets.top + spacing.sm + MAP_BUTTON_SIZE;
  const controlsTranslateY = scrollY.interpolate({
    inputRange: [0, collapseEnd],
    outputRange: [
      0,
      -Math.max(controlsBottom, (reduceMotion ? 0 : MAP_PARALLAX) * collapseDistance),
    ],
    extrapolate: 'clamp',
  });
  // Appears only once rows pass behind the status bar, to keep the time and icons readable.
  const statusScrimOpacity = scrollY.interpolate({
    inputRange: [collapseEnd, collapseEnd + SCRIM_FADE_DISTANCE],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  return (
    <View style={{ flex: 1 }} onLayout={(event) => setHeight(event.nativeEvent.layout.height)}>
      {height > 0 ? (
        <>
          <Animated.View
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              // Full screen, so it reaches the panel at any position, even during a bounce.
              height,
              transform: [{ translateY: mapTranslateY }],
            }}>
            {map}
          </Animated.View>
          <Animated.ScrollView
            ref={scrollRef}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
            }}
            // A ScrollView catches every touch in its frame: this shrinks its touch area to the
            // panel, so the exposed part of the map keeps its pan, zoom and tap.
            hitSlop={{
              top:
                touchScroll >= collapseDistance
                  ? 0
                  : -(collapseDistance - touchScroll + layout.pinnedHeaderY),
              left: 0,
              right: 0,
              bottom: 0,
            }}
            contentContainerStyle={{ pointerEvents: 'box-none' }}
            contentInsetAdjustmentBehavior="never"
            showsVerticalScrollIndicator={false}
            stickyHeaderIndices={[1]}
            scrollEventThrottle={16}
            onScroll={onScroll}
            onScrollEndDrag={settle}>
            <View pointerEvents="none" style={{ height: collapseDistance }} />
            {/* Always transparent: it pins at the screen top, its bar below the safe area. */}
            <View style={{ height: layout.pinnedHeaderY + PILL_HEIGHT }}>
              <View
                style={{
                  position: 'absolute',
                  top: layout.pinnedHeaderY,
                  left: 0,
                  right: 0,
                  height: PILL_HEIGHT,
                }}>
                {bar}
              </View>
            </View>
            <View
              style={{
                marginTop: -layout.headerOverlap,
                minHeight: layout.bodyMinHeight,
                paddingBottom: layout.bottomClearance,
                backgroundColor: PANEL_SURFACE,
              }}>
              {content}
              {/* Keeps one surface when the end of the list bounces. */}
              <View
                pointerEvents="none"
                style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  right: 0,
                  height,
                  backgroundColor: PANEL_SURFACE,
                }}
              />
            </View>
          </Animated.ScrollView>
          {/* Above the scroll view, which would otherwise take the button's touches on a device.
              Moved rather than faded: an opacity on a parent breaks the glass button. */}
          <Animated.View
            pointerEvents="box-none"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              transform: [{ translateY: controlsTranslateY }],
            }}>
            {controls}
          </Animated.View>
          <Animated.View
            pointerEvents="none"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: layout.pinnedHeaderY,
              opacity: statusScrimOpacity,
              experimental_backgroundImage: `linear-gradient(to bottom, ${withAlpha(CITY.background, 'B3')}, ${withAlpha(CITY.background, '00')})`,
            }}
          />
        </>
      ) : null}
    </View>
  );
}
