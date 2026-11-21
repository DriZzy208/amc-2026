import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
} from 'react';
import {
  AccessibilityInfo,
  Animated,
  StyleSheet,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/shared/theme';

import { CITY } from '../cityColors';
import { MAP_PARALLAX, settleOffset, sheetGeometry, touchOffset } from '../sheetGeometry';
import { MAP_BUTTON_SIZE } from './MapRoundButton';
import { PILL_HEIGHT } from './SelectedSectorPill';

// Distance over which the header background and the map controls fade.
const FADE_DISTANCE = 24;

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
  /** Persistent background layer. It keeps its camera while the panel moves. */
  map: ReactNode;
  /** Buttons floating over the map. The header covers them as it rises. */
  controls: ReactNode;
  bar: ReactNode;
  /** Each new value brings the panel back to rest, so the camera move stays visible. */
  revealSignal: unknown;
  children: ReactNode;
};

/**
 * One native scroll drives everything: the header rises and pins, the rows continue under it,
 * and the map follows at a fraction of the header's speed.
 */
export function SectorSheet({ map, controls, bar, revealSignal, children }: Props) {
  const { spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReduceMotion();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [height, setHeight] = useState(0);
  const [scrollY] = useState(() => new Animated.Value(0));
  const [touchScroll, setTouchScroll] = useState(0);

  const barOverlap = spacing.sm;
  const layout = sheetGeometry({
    height,
    topInset: insets.top,
    bottomInset: insets.bottom,
    gap: spacing.sm,
    barHeight: PILL_HEIGHT,
    barOverlap,
  });
  const { collapseDistance } = layout;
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
  const pinnedOpacity = scrollY.interpolate({
    inputRange: [Math.max(0, collapseEnd - FADE_DISTANCE), collapseEnd],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });
  // Controls are gone by the time the header reaches them, so the two never compete for taps.
  const controlsBottom = insets.top + spacing.sm + MAP_BUTTON_SIZE;
  const controlsHidden = Math.max(1, layout.restingHeaderY - controlsBottom);
  const controlsOpacity = scrollY.interpolate({
    inputRange: [Math.max(0, controlsHidden - FADE_DISTANCE), controlsHidden],
    outputRange: [1, 0],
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
              height: layout.mapHeight,
              transform: [{ translateY: mapTranslateY }],
            }}>
            {map}
          </Animated.View>
          <Animated.View
            pointerEvents="box-none"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: layout.mapHeight,
              opacity: controlsOpacity,
            }}>
            {controls}
          </Animated.View>
          <Animated.ScrollView
            ref={scrollRef}
            style={{
              position: 'absolute',
              top: layout.pinnedHeaderY,
              left: 0,
              right: 0,
              bottom: 0,
            }}
            // A ScrollView catches every touch in its frame: this shrinks its touch area to the
            // panel, so the exposed part of the map keeps its pan, zoom and tap.
            hitSlop={{
              top: -Math.max(0, collapseDistance - touchScroll),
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
            <View style={{ height: PILL_HEIGHT }}>
              <Animated.View
                pointerEvents="none"
                style={[
                  StyleSheet.absoluteFill,
                  { backgroundColor: CITY.background, opacity: pinnedOpacity },
                ]}
              />
              {bar}
            </View>
            <View
              style={{
                marginTop: -barOverlap,
                minHeight: layout.bodyMinHeight,
                paddingBottom: layout.bottomClearance,
                backgroundColor: CITY.background,
              }}>
              {children}
              {/* Keeps one surface when the end of the list bounces. */}
              <View
                pointerEvents="none"
                style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  right: 0,
                  height,
                  backgroundColor: CITY.background,
                }}
              />
            </View>
          </Animated.ScrollView>
          {/* Covers the Dynamic Island area once the header is pinned. */}
          <Animated.View
            pointerEvents="none"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: layout.pinnedHeaderY,
              backgroundColor: CITY.background,
              opacity: pinnedOpacity,
            }}
          />
        </>
      ) : null}
    </View>
  );
}
