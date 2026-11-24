import { useState } from 'react';
import { Pressable, StyleSheet, View, Dimensions } from 'react-native';

import type { ColorName } from '@/shared/theme';
import { useTheme } from '@/shared/theme';
import { Icon, Text, type IconName } from '@/shared/ui';
import { t, type Localized } from '@/shared/i18n';

import { formatIsoDate } from '../formatDate';
import type { HistoryEntry } from '../types';
// A plain City permit is the common case: its tag has no icon. Verified and declared works keep theirs.
const BADGES: Record<
  HistoryEntry['source'],
  { label: Localized; color: ColorName; icon?: IconName }
> = {
  permit: { label: { fr: 'Permis de la Ville', en: 'City permit' }, color: 'textMuted' },
  'permit-verified': {
    label: { fr: 'Vérifié par permis', en: 'Verified by permit' },
    color: 'success',
    icon: 'verified',
  },
  declared: {
    label: { fr: 'Déclaré par vous', en: 'Declared by you' },
    color: 'warning',
    icon: 'tool',
  },
};

const PREVIEW_LINES = 2;
// Past this length the detail likely exceeds the preview lines, so it can be expanded.
const windowWidth = Dimensions.get('window').width;
const EXPANDABLE_LENGTH = windowWidth / 7;

/** One entry of the list, City notice style: title, source tag, date, then the detail. */
export function HistoryRow({ entry, last }: { entry: HistoryEntry; last: boolean }) {
  const { colors, spacing, radius } = useTheme();
  const [expanded, setExpanded] = useState(false);
  const badge = BADGES[entry.source];
  const expandable = (entry.detail?.length ?? 0) > EXPANDABLE_LENGTH * PREVIEW_LINES;
  return (
    <View
      style={{
        gap: spacing.sm,
        paddingVertical: spacing.lg,
        borderBottomWidth: last ? 0 : StyleSheet.hairlineWidth,
        borderColor: colors.border,
      }}>
      <Text variant="subtitle">{entry.title}</Text>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          alignSelf: 'flex-start',
          gap: spacing.xs,
          paddingHorizontal: spacing.sm,
          paddingVertical: spacing.xs,
          borderRadius: radius.sm,
          backgroundColor: colors.surfaceAlt,
        }}>
        {badge.icon ? <Icon name={badge.icon} size={16} color={badge.color} /> : null}
        <Text variant="caption" bold>
          {t(badge.label)}
        </Text>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
        <Icon name="calendar" size={20} color="textMuted" />
        <Text color="textMuted">{formatIsoDate(entry.date)}</Text>
      </View>
      {entry.detail ? (
        <View style={{ gap: spacing.xs }}>
          <Text color="textMuted" numberOfLines={expanded ? undefined : PREVIEW_LINES}>
            {entry.detail}
          </Text>
          {expandable ? (
            <Pressable
              onPress={() => setExpanded((value) => !value)}
              hitSlop={spacing.sm}
              accessibilityRole="button"
              style={{ alignSelf: 'flex-start' }}>
              <Text variant="caption" bold color="primary">
                {expanded
                  ? t('Voir moins', 'Show less')
                  : t('Voir le texte complet', 'Show full text')}
              </Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
