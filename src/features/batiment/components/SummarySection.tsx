import { useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';

import { isAmbiguousAddress } from '@/shared/data';
import { isLinkedCity, riskLabel, type AddressRecord } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Icon, LoadingState, Text } from '@/shared/ui';
import { t } from '@/shared/i18n';

import { area, leadText } from '../criteriaText';
import { buildingType } from '../buildingType';
import { useBuilding, useBuildingScore } from '../hooks';
import { explainRisk, overallRisk, rainLevel } from '../riskSummary';
import { TABULAR } from '../tabular';
import { BuildingScoreCard } from './BuildingScoreCard';
import { FactsCard } from './FactsCard';
import { HOME_BUTTON_CLEARANCE } from './HomeButton';
import { NotFoundNotice } from './NotFoundNotice';
import { RiskRow } from './RiskRow';
import { RiskScale } from './RiskScale';
import { StatTile } from './StatTile';
import { Sun } from './Sun';
import { TintedCard } from './TintedCard';
import { WaterLevel } from './WaterLevel';
import { WindGust } from './WindGust';

const UNKNOWN = '—';
// How far into the screen the climate card must come before its animation plays.
const REVEAL_MARGIN = 120;

export function SummarySection({ address }: { address: AddressRecord }) {
  const { spacing, dark } = useTheme();
  const { data: building, isPending, error, refetch } = useBuilding(address.key);
  const { score, levels, lead, leadPending, surfaces, settled } = useBuildingScore(address);
  const { risk } = address;
  const overall = overallRisk(risk);
  // White on the card in both schemes: in dark mode onPrimary turns dark.
  const ink = dark ? 'text' : 'onPrimary';
  // A bit less bright than pure white on the dark card.
  const dim = dark ? 0.9 : 1;
  // These addresses cannot be tied to one row of the City's lists: never read that as "nothing found".
  const ambiguous = isAmbiguousAddress(address.key);
  const linked = isLinkedCity(address.borough);
  const leadChecked = !ambiguous && !linked;
  const leadFact = leadText(leadChecked ? lead : undefined, leadChecked && leadPending);

  // The climate card's sun and wind play once, when the card first scrolls into view. Each handler
  // checks with its own fresh value, so the order of the layout and scroll events does not matter.
  const view = useRef({ scrollY: 0, viewport: 0, climateTop: null as number | null });
  const [climateSeen, setClimateSeen] = useState(false);
  const update = (change: Partial<typeof view.current>) => {
    if (climateSeen) return;
    const next = { ...view.current, ...change };
    view.current = next;
    if (
      next.climateTop !== null &&
      next.viewport > 0 &&
      next.scrollY + next.viewport > next.climateTop + REVEAL_MARGIN
    ) {
      setClimateSeen(true);
    }
  };

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      scrollEventThrottle={100}
      onLayout={(event) => update({ viewport: event.nativeEvent.layout.height })}
      onScroll={(event) => update({ scrollY: event.nativeEvent.contentOffset.y })}
      contentContainerStyle={{ gap: spacing.lg, paddingBottom: HOME_BUTTON_CLEARANCE }}>
      {/* Reading order: overall score, the building's figures, the criteria (flood first, the heaviest) and the other risks. */}
      {/* The gauge fills once every request is back, so it never restarts when the score changes. */}
      <BuildingScoreCard score={score} ready={settled && !isPending} />

      {/* Building figures from the assessment roll: a failed request only affects this block. */}
      {isPending ? (
        <LoadingState />
      ) : error ? (
        <NotFoundNotice
          title={t('Aucune donnée trouvée', 'No data found')}
          cause={error.message}
          onRetry={refetch}
        />
      ) : building && (building.matricule !== null || building.yearBuilt !== null) ? (
        <View style={{ gap: spacing.md }}>
          <View style={{ flexDirection: 'row', gap: spacing.md }}>
            <StatTile
              label={t('Construit en', 'Built in')}
              value={building.yearBuilt?.toString() ?? UNKNOWN}
              illustration="crane"
              tint="primary"
            />
            <StatTile
              label={t('Étages', 'Floors')}
              value={building.floors?.toString() ?? UNKNOWN}
              illustration="building"
              tint="primary"
            />
          </View>
          <View style={{ flexDirection: 'row', gap: spacing.md }}>
            <StatTile
              label={t('Logements', 'Units')}
              value={building.units?.toString() ?? UNKNOWN}
              illustration="house"
              tint="primary"
            />
            <StatTile
              label={t('Type', 'Type')}
              value={buildingType(building.usage, building.units) ?? UNKNOWN}
              illustration="paper"
              tint="primary"
            />
          </View>
          <View style={{ flexDirection: 'row', gap: spacing.md }}>
            <StatTile
              label={t('Terrain (m²)', 'Lot (m²)')}
              value={area(surfaces?.land)}
              illustration="land"
              tint="primaryDark"
            />
            <StatTile
              label={t('Bâtiment (m²)', 'Building (m²)')}
              value={area(surfaces?.building)}
              illustration="footprint"
              tint="primaryDark"
            />
          </View>
        </View>
      ) : (
        <NotFoundNotice
          title={
            ambiguous || linked
              ? t('Données non disponibles', 'Data not available')
              : t('Aucune donnée trouvée', 'No data found')
          }
          cause={
            ambiguous
              ? t(
                  'Ce numéro et cette rue existent dans plusieurs arrondissements : le rôle foncier ne permet pas de relier ce bâtiment avec certitude.',
                  'This number and street exist in several boroughs: the assessment roll cannot link this building with certainty.',
                )
              : linked
                ? t(
                    'Aucune unité du rôle foncier n’a pu être reliée avec certitude à cette adresse.',
                    'No assessment roll unit could be linked to this address with certainty.',
                  )
                : t(
                    'Le rôle foncier de la Ville n’a aucune unité d’évaluation à cette adresse.',
                    'The City’s assessment roll has no unit at this address.',
                  )
          }
        />
      )}

      <TintedCard color="primaryDark" hexagon={false} style={{ gap: spacing.md }}>
        <WaterLevel level={overall} color="surface" />
        <Text color={ink} style={{ opacity: 0.85 * dim }}>
          {t('Risque d’inondation', 'Flood risk')}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm }}>
          <Text variant="display" color={ink} style={{ flexShrink: 1, opacity: dim }}>
            {riskLabel(overall)}
          </Text>
          <Text variant="subtitle" color={ink} style={[TABULAR, { opacity: 0.85 * dim }]}>
            {overall}/5
          </Text>
        </View>
        <RiskScale level={overall} />
        {explainRisk(risk).map((sentence) => (
          <Text key={sentence} color={ink} style={{ opacity: dim }}>
            {sentence}
          </Text>
        ))}
        <View style={{ opacity: dim }}>
          <RiskRow
            icon="rain"
            label={t('Pluies abondantes', 'Heavy rain')}
            ink={ink}
            level={rainLevel(risk.rain)}
          />
          <RiskRow
            icon="flood"
            label={t('Crue de rivière', 'River flooding')}
            ink={ink}
            level={risk.flood}
          />
          <RiskRow
            icon="basin"
            label={t('Dans une cuvette', 'In a basin')}
            value={risk.basin ? t('Oui', 'Yes') : t('Non', 'No')}
            ink={ink}
          />
        </View>
      </TintedCard>

      <View onLayout={(event) => update({ climateTop: event.nativeEvent.layout.y })}>
        <FactsCard
          tone="light"
          accessory={
            <>
              <Sun play={climateSeen} />
              <WindGust play={climateSeen} />
            </>
          }
          title={t('Autres risques', 'Other risks')}
          caption={t('Influencent le score global', 'Count toward the overall score')}
          facts={[
            { icon: 'heat', label: t('Vagues de chaleur', 'Heat waves'), level: levels.heat },
            { icon: 'storm', label: t('Tempêtes', 'Storms'), level: levels.storm },
            { icon: 'drought', label: t('Sécheresse', 'Drought'), level: levels.drought },
            { icon: 'pipe', label: t('Entrée d’eau', 'Water service line'), ...leadFact },
          ]}
        />
      </View>

      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <Icon name="info" size={16} color="textMuted" />
        <Text variant="caption" color="textMuted" style={{ flex: 1 }}>
          {t(
            'Estimation basée sur les données ouvertes de la Ville : grille de vulnérabilité 2025, rôle foncier et canopée 2019. Ce n’est pas une inspection.',
            'Estimate based on the City’s open data: 2025 vulnerability grid, assessment roll and 2019 canopy. This is not an inspection.',
          )}
        </Text>
      </View>
    </ScrollView>
  );
}
