import { StyleSheet, View } from 'react-native';

import { riskLabel, type Sector } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Text } from '@/shared/ui';

import { CITY, riskTone } from '../cityColors';
import { BOROUGH_NAMES, formatCount, protectedShare, unprotectedCount } from '../sector';
import { FIGURE } from '../textStyles';

// Shown until scripts/data publishes the figure: never replaced by an estimate.
const MISSING = '—';

function Metric({ label, value }: { label: string; value: string }) {
  const { spacing } = useTheme();

  return (
    <View
      style={{
        minHeight: 48,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.sm,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: CITY.border,
      }}>
      <Text style={{ flex: 1, color: CITY.textMuted }}>{label}</Text>
      <Text bold style={[FIGURE, { color: value === MISSING ? CITY.textMuted : CITY.text }]}>
        {value}
      </Text>
    </View>
  );
}

type Props = {
  sector: Sector;
  /** Extra color above the summary, so it meets the map. */
  topExtension: number;
};

/** Sector figures shown in the sheet while a sector is in focus. */
export function SectorFocus({ sector, topExtension }: Props) {
  const { spacing } = useTheme();
  const tone = riskTone(sector.rainRisk);
  const percent = Math.round(protectedShare(sector) * 100);

  return (
    <View>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.md,
          paddingHorizontal: spacing.lg,
          paddingTop: spacing.lg + topExtension,
          paddingBottom: spacing.lg,
          backgroundColor: tone.block,
        }}>
        <View style={{ flex: 1 }}>
          <Text variant="subtitle" style={{ color: tone.ink }}>
            {riskLabel(sector.rainRisk)}
          </Text>
          <Text variant="caption" numberOfLines={1} style={{ color: tone.ink }}>
            {BOROUGH_NAMES[sector.borough]}
          </Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text variant="display" style={[FIGURE, { color: tone.ink }]}>
            {formatCount(unprotectedCount(sector))}
          </Text>
          <Text variant="caption" style={{ color: tone.ink }}>
            à protéger
          </Text>
        </View>
      </View>
      <Metric label="Risque pluie" value={`${sector.rainRisk}/5`} />
      <Metric label="Risque crue" value={MISSING} />
      <Metric label="Bâtiments à risque" value={formatCount(sector.buildingsAtRisk)} />
      <Metric
        label="Bâtiments protégés"
        value={`${formatCount(sector.buildingsProtected)} · ${percent} %`}
      />
      <Metric label="Logements exposés" value={MISSING} />
      <Metric label="Cuvettes de rétention" value={MISSING} />
      <Metric label="Appels pompiers pour inondation" value={formatCount(sector.pastFloodCalls)} />
      <Metric label="Tendance des appels" value={MISSING} />
      <Metric label="Année médiane de construction" value={MISSING} />
      <Metric label="Construits avant 1950" value={MISSING} />
    </View>
  );
}
