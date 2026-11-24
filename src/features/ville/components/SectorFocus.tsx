import { StyleSheet, View } from 'react-native';

import { scoreLevel } from '@/features/batiment';
import { riskLabel, type RiskLevel } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Text } from '@/shared/ui';
import { intlLocale, t } from '@/shared/i18n';

import { CITY, riskTone } from '../cityColors';
import type { ShownSector } from '../criteria';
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
  /** Place of the sector in the list, from 1, and the number of sectors listed. */
  rank: number;
  total: number;
  /** Extra color above the summary, so it meets the map. */
  topExtension: number;
};

/** What a campaign needs to know about the sector in focus: why it ranks there, and whom to reach. */
export function SectorFocus({ sector, rank, total, topExtension }: Props) {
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
            {sector.score !== undefined
              ? `${t('Score global', 'Overall score')} ${sector.score} · ${riskLabel(sector.level)}`
              : `${t('Score global', 'Overall score')} · ${riskLabel(sector.level)}`}
          </Text>
          <Text variant="caption" numberOfLines={1} style={{ color: tone.ink }}>
            {BOROUGH_NAMES[sector.borough]} ·{' '}
            {t(`priorité ${rank} sur ${total}`, `priority ${rank} of ${total}`)}
          </Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text variant="display" style={[FIGURE, { color: tone.ink }]}>
            {formatCount(sector.targets)}
          </Text>
          <Text variant="caption" style={{ color: tone.ink }}>
            {t('foyers à risque', 'homes at risk')}
          </Text>
        </View>
      </View>

      <SectionTitle>{t('Pourquoi ce rang', 'Why this rank')}</SectionTitle>
      <Metric
        label={t('Ratio appels pour inondation / adresse', 'Flood calls per address')}
        value={
          sector.addresses > 0
            ? `${((sector.pastFloodCalls / sector.addresses) * 100).toLocaleString(intlLocale(), {
                maximumFractionDigits: 1,
              })}${t(' %', '%')}`
            : '—'
        }
      />
      <Metric
        label={t('Appels pompiers pour inondation', 'Fire department flood calls')}
        value={formatCount(sector.pastFloodCalls)}
      />
      <Metric
        label={t('Adresses dans le quartier', 'Addresses in the neighbourhood')}
        value={formatCount(sector.addresses)}
      />

      <SectionTitle>{t('Foyers qui ont besoin de…', 'Homes that need…')}</SectionTitle>
      {/* Each measure, then the total: an address needing several measures counts once. */}
      {MEASURES.filter((m) => m.id !== 'all').map((m) => (
        <Metric key={m.id} label={t(m.label)} value={formatCount(sector.targetsByMeasure[m.id])} />
      ))}
      <Metric label={t('Total', 'Total')} value={formatCount(sector.targetsByMeasure.all)} />

      <SectionTitle>
        {t('Le risque typique d’une adresse ici', 'Typical risk of an address here')}
      </SectionTitle>
      <LevelMetric
        label={t('Score global', 'Overall score')}
        value={sector.score === undefined ? undefined : scoreLevel(sector.score)}
      />
      <LevelMetric label={t('Inondation', 'Flooding')} value={sector.levels.flood} />
      <LevelMetric label={t('Chaleur', 'Heat')} value={sector.levels.heat} />
      <LevelMetric label={t('Tempêtes', 'Storms')} value={sector.levels.storm} />
      <LevelMetric label={t('Sécheresse', 'Drought')} value={sector.levels.drought} />

      <SectionTitle>{t('Protections enregistrées', 'Recorded protections')}</SectionTitle>
      <Metric
        label={t('Clapets déclarés par permis', 'Valves declared by permit')}
        value={
          hasPermitData(sector)
            ? formatCount(sector.buildingsProtected)
            : t('Non disponible', 'Not available')
        }
      />
      {/* Permits only show what was declared: the real protection can be higher. */}
      <Text
        variant="caption"
        style={{ color: CITY.textMuted, paddingHorizontal: spacing.lg, paddingTop: spacing.sm }}>
        {t(
          'Seuls les travaux déclarés à la Ville apparaissent ici. D’autres bâtiments peuvent être protégés sans que ce soit enregistré publiquement.',
          'Only work declared to the City shows here. Other buildings may be protected without a public record.',
        )}
      </Text>
    </View>
  );
}
