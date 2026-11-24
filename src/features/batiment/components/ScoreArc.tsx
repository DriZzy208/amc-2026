import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { riskColor } from '@/shared/domain';
import { useTheme, type ColorName } from '@/shared/theme';
import { Text } from '@/shared/ui';
import { t } from '@/shared/i18n';

import { scoreLevel } from '../buildingScore';
import { TABULAR } from '../tabular';

const WIDTH = 240;
const STROKE = 26;
const RADIUS = (WIDTH - STROKE) / 2;
const HEIGHT = RADIUS + STROKE;
const MAX = 100;
// Count-up on arrival, as if the score were being worked out.
const COUNT_MS = 2200;
// Short pause first, so the count starts once the page has settled.
const DELAY_MS = 250;

/** Point on the half circle at a share t of it, from the left end (0) over the top to the right end (1). */
function point(t: number): [number, number] {
  const angle = Math.PI * (1 - t);
  return [WIDTH / 2 + RADIUS * Math.cos(angle), HEIGHT - STROKE / 2 - RADIUS * Math.sin(angle)];
}

function arc(from: number, to: number): string {
  const [x0, y0] = point(from);
  const [x1, y1] = point(to);
  return `M ${x0} ${y0} A ${RADIUS} ${RADIUS} 0 0 1 ${x1} ${y1}`;
}

/**
 * Score out of 100 on a half-circle gauge, in the risk color of its level. When the score is a range
 * (some data missing), the arc is solid up to the low end and faded up to the high end.
 * On arrival the arc fills and the number counts up, its color following the level it passes through,
 * then the risk word fades in. Shown at once when the user asks for less motion.
 */
export function ScoreArc({
  low,
  high,
  label,
  ink,
  ready = true,
}: {
  low: number;
  high: number;
  /** Risk word shown inside the arc, above the number. */
  label: string;
  ink: ColorName;
  /** Until true the arc stays empty, so it fills once, with the final score. */
  ready?: boolean;
}) {
  const { colors, spacing } = useTheme();
  const [progress] = useState(() => new Animated.Value(0));
  const [done] = useState(() => new Animated.Value(0));
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (!ready) {
      progress.setValue(0);
      done.setValue(0);
      return;
    }
    let cancelled = false;
    const id = progress.addListener(({ value }) => setShown(value));
    const count = Animated.sequence([
      Animated.delay(DELAY_MS),
      Animated.timing(progress, {
        toValue: 1,
        duration: COUNT_MS,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
      Animated.timing(done, { toValue: 1, duration: 250, useNativeDriver: false }),
    ]);
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (cancelled) return;
      if (reduce) {
        progress.setValue(1);
        done.setValue(1);
      } else {
        progress.setValue(0);
        done.setValue(0);
        count.start();
      }
    });
    return () => {
      cancelled = true;
      count.stop();
      progress.removeListener(id);
    };
  }, [low, high, ready, progress, done]);

  const lowNow = Math.round(low * shown);
  const highNow = Math.round(high * shown);
  const fill = colors[riskColor(scoreLevel(lowNow))];
  const share = (value: number) => Math.min(1, Math.max(0, value / MAX));
  // A range's longer text reaches up to the arc: lower it a little so it does not touch the bar.
  const drop = low === high ? 0 : spacing.lg;

  return (
    <View
      accessible
      accessibilityLabel={
        low === high
          ? t(`Score ${low} sur 100`, `Score ${low} out of 100`)
          : t(`Score de ${low} à ${high} sur 100`, `Score ${low} to ${high} out of 100`)
      }
      style={{ alignSelf: 'center', width: WIDTH, height: HEIGHT + drop }}>
      <Svg width={WIDTH} height={HEIGHT}>
        <Path
          d={arc(0, 1)}
          stroke={colors.surfaceAlt}
          strokeWidth={STROKE}
          strokeLinecap="round"
          fill="none"
        />
        {highNow > lowNow ? (
          <Path
            d={arc(share(lowNow), share(highNow))}
            stroke={fill}
            strokeOpacity={0.45}
            strokeWidth={STROKE}
            strokeLinecap="round"
            fill="none"
          />
        ) : null}
        {lowNow > 0 ? (
          <Path
            d={arc(0, share(lowNow))}
            stroke={fill}
            strokeWidth={STROKE}
            strokeLinecap="round"
            fill="none"
          />
        ) : null}
      </Svg>
      {/* The risk word, then the number, inside the arc on its base line. */}
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' }}>
        <Animated.View style={{ opacity: done }}>
          <Text variant="subtitle" color={ink} center>
            {label}
          </Text>
        </Animated.View>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: spacing.xs }}>
          <Text variant="display" color={ink} style={TABULAR}>
            {low === high ? lowNow : `${lowNow}–${highNow}`}
          </Text>
          <Text variant="subtitle" color={ink} style={[TABULAR, { opacity: 0.85 }]}>
            /100
          </Text>
        </View>
      </View>
    </View>
  );
}
