import { StyleSheet, View } from 'react-native';

import { scoreLevel } from '@/features/batiment';
import { riskLabel, type RiskLevel } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Text } from '@/shared/ui';

import { CITY, riskTone } from '../cityColors';
import { criterionLabel, type Criterion, type ShownSector } from '../criteria';
import { MEASURES } from '../measures';
import { BOROUGH_NAMES, formatCount, hasPermitData, protectedShare } from '../sector';
import { FIGURE } from '../textStyles';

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
      <Text bold style={[FIGURE, { color: CITY.text }]}>
        {value}
      </Text>
    </View>
  );
}

function SectionTitle({ children }: { children: string }) {
  const { spacing } = useTheme();

  return (
    <Text
      variant="caption"
      bold
      style={{
        color: CITY.textMuted,
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.xl,
        paddingBottom: spacing.xs,
      }}>
      {children}
    </Text>
  );
}

const level = (value: RiskLevel | undefined) =>
  value === undefined ? '—' : `${riskLabel(value)} · ${value}/5`;

type Props = {
  sector: ShownSector;
  criterion: Criterion;
  /** Place of the sector in the list, from 1, and the number of sectors listed. */
  rank: number;
  total: number;
  /** Extra color above the summary, so it meets the map. */
  topExtension: number;
};

/** What a campaign needs to know about the sector in focus: why it ranks there, and whom to reach. */
export function SectorFocus({ sector, criterion, rank, total, topExtension }: Props) {
  const { spacing } = useTheme();
  const tone = riskTone(sector.level);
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
            {criterion === 'score' && sector.score !== undefined
              ? `${criterionLabel(criterion)} ${sector.score} · ${riskLabel(sector.level)}`
              : `${criterionLabel(criterion)} · ${riskLabel(sector.level)}`}
          </Text>
          <Text variant="caption" numberOfLines={1} style={{ color: tone.ink }}>
            {BOROUGH_NAMES[sector.borough]} · priorité {rank} sur {total}
          </Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text variant="display" style={[FIGURE, { color: tone.ink }]}>
            {formatCount(sector.targets)}
          </Text>
          <Text variant="caption" style={{ color: tone.ink }}>
            adresses à cibler
          </Text>
        </View>
      </View>

      <SectionTitle>Pourquoi ce rang</SectionTitle>
      <Metric
        label="Appels pour inondation par 1 000 adresses"
        value={formatCount(sector.callsPer1000)}
      />
      <Metric label="Appels pompiers pour inondation" value={formatCount(sector.pastFloodCalls)} />
      <Metric label="Adresses dans le quartier" value={formatCount(sector.addresses)} />

      <SectionTitle>Adresses à cibler par mesure</SectionTitle>
      {MEASURES.map((m) => (
        <Metric key={m.id} label={m.label} value={formatCount(sector.targetsByMeasure[m.id])} />
      ))}

      <SectionTitle>Risques, médiane des adresses</SectionTitle>
      <Metric
        label="Score global"
        value={
          sector.score === undefined
            ? '—'
            : `${sector.score}/100 · ${riskLabel(scoreLevel(sector.score))}`
        }
      />
      <Metric label="Inondation" value={level(sector.levels.flood)} />
      <Metric label="Chaleur" value={level(sector.levels.heat)} />
      <Metric label="Tempêtes" value={level(sector.levels.storm)} />
      <Metric label="Sécheresse" value={level(sector.levels.drought)} />

      <SectionTitle>Déjà protégés</SectionTitle>
      <Metric
        label="Clapets connus par permis"
        value={
          hasPermitData(sector)
            ? `${formatCount(sector.buildingsProtected)} · ${percent} %`
            : 'Non disponible'
        }
      />
    </View>
  );
}
