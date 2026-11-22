import { StyleSheet, View } from 'react-native';

import { scoreLevel } from '@/features/batiment';
import { riskLabel, type RiskLevel } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Text } from '@/shared/ui';

import { CITY, riskTone } from '../cityColors';
import { criterionLabel, type Criterion, type ShownSector } from '../criteria';
import { MEASURES } from '../measures';
import { BOROUGH_NAMES, formatCount, hasPermitData } from '../sector';
import { FIGURE } from '../textStyles';

/** One stat row. With `level`, a dot of the risk color sits before the value. */
function Metric({ label, value, level }: { label: string; value: string; level?: RiskLevel }) {
  const { spacing, radius } = useTheme();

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
      {level !== undefined ? (
        <View
          style={{
            width: spacing.md,
            height: spacing.md,
            borderRadius: radius.pill,
            backgroundColor: riskTone(level).ink,
          }}
        />
      ) : null}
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
      bold
      accessibilityRole="header"
      style={{
        color: CITY.text,
        paddingHorizontal: spacing.lg,
        // A clear break from the section above, the title kept close to its own rows.
        paddingTop: spacing.xxl,
        paddingBottom: spacing.sm,
      }}>
      {children}
    </Text>
  );
}

/** A median level as a row: just the word, with its color dot. */
function LevelMetric({ label, value }: { label: string; value: RiskLevel | undefined }) {
  return (
    <Metric label={label} value={value === undefined ? '—' : riskLabel(value)} level={value} />
  );
}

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
            foyers à risque
          </Text>
        </View>
      </View>

      <SectionTitle>Pourquoi ce rang</SectionTitle>
      <Metric
        label="Ratio appels pour inondation / adresse"
        value={
          sector.addresses > 0
            ? `${((sector.pastFloodCalls / sector.addresses) * 100).toLocaleString('fr-CA', {
                maximumFractionDigits: 1,
              })} %`
            : '—'
        }
      />
      <Metric label="Appels pompiers pour inondation" value={formatCount(sector.pastFloodCalls)} />
      <Metric label="Adresses dans le quartier" value={formatCount(sector.addresses)} />

      <SectionTitle>Foyers qui ont besoin de…</SectionTitle>
      {/* Each measure, then the total: an address needing several measures counts once. */}
      {MEASURES.filter((m) => m.id !== 'all').map((m) => (
        <Metric key={m.id} label={m.label} value={formatCount(sector.targetsByMeasure[m.id])} />
      ))}
      <Metric label="Total" value={formatCount(sector.targetsByMeasure.all)} />

      <SectionTitle>Le risque typique d’une adresse ici</SectionTitle>
      <LevelMetric
        label="Score global"
        value={sector.score === undefined ? undefined : scoreLevel(sector.score)}
      />
      <LevelMetric label="Inondation" value={sector.levels.flood} />
      <LevelMetric label="Chaleur" value={sector.levels.heat} />
      <LevelMetric label="Tempêtes" value={sector.levels.storm} />
      <LevelMetric label="Sécheresse" value={sector.levels.drought} />

      <SectionTitle>Protections enregistrées</SectionTitle>
      <Metric
        label="Clapets déclarés par permis"
        value={hasPermitData(sector) ? formatCount(sector.buildingsProtected) : 'Non disponible'}
      />
      {/* Permits only show what was declared: the real protection can be higher. */}
      <Text
        variant="caption"
        style={{ color: CITY.textMuted, paddingHorizontal: spacing.lg, paddingTop: spacing.sm }}>
        Seuls les travaux déclarés à la Ville apparaissent ici. D’autres bâtiments peuvent être
        protégés sans que ce soit enregistré publiquement.
      </Text>
    </View>
  );
}
