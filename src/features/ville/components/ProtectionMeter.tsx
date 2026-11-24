import { View } from 'react-native';

import { useTheme } from '@/shared/theme';
import { t } from '@/shared/i18n';

const DASHES_WHEN_EMPTY = 28;
const DASH_GAP = 2;
const DASH_OPACITY = 0.5;

type Props = {
  /** Protected share, from 0 to 1. */
  share: number;
  height?: number;
};

/** Solid for what is protected, dashed like the map outlines for what is left to protect. */
export function ProtectionMeter({ share, height = 2 }: Props) {
  const { colors } = useTheme();
  const percent = Math.round(share * 100);
  const dashes = Math.ceil(((100 - percent) / 100) * DASHES_WHEN_EMPTY);

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={t(
        'Part des bâtiments à risque protégés',
        'Share of at-risk buildings protected',
      )}
      accessibilityValue={{ min: 0, max: 100, now: percent }}
      style={{ flexDirection: 'row', gap: DASH_GAP, height }}>
      {percent > 0 ? (
        <View style={{ width: `${percent}%`, height, backgroundColor: colors.text }} />
      ) : null}
      <View style={{ flex: 1, flexDirection: 'row', gap: DASH_GAP }}>
        {Array.from({ length: dashes }, (_, index) => (
          <View
            key={index}
            style={{ flex: 1, height, backgroundColor: colors.textMuted, opacity: DASH_OPACITY }}
          />
        ))}
      </View>
    </View>
  );
}
