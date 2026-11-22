import { View } from 'react-native';

import { riskLabel, type RiskLevel } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Card, Text } from '@/shared/ui';

import type { BuildingScore, CriterionId } from '../buildingScore';
import type { LeadResult } from '../leadStatus';
import { formatIsoDate } from '../formatDate';
import type { Comparison, HeatClass, LocalContext, NeighbourhoodStat } from '../localContext';
import type { QuarryFlag, SiteFlags } from '../siteFlags';
import { TABULAR } from '../tabular';
import type { BuildingSurfaces } from '../types';

const NOT_EVALUATED = 'Non évalué';
const HEAT_CLASSES: Record<HeatClass, string> = {
  1: 'Îlot de fraîcheur',
  2: 'Plus frais',
  3: 'Près de la moyenne',
  4: 'Zone à risque',
  5: 'Îlot de chaleur',
};
const COMPARISONS: Record<Comparison, string> = {
  higher: 'Plus élevé',
  similar: 'Semblable',
  lower: 'Plus bas',
};

// Worded with care: the City's positions are approximate, and an absence from a list proves nothing.
const QUARRY_TEXT: Record<QuarryFlag, { value: string; detail: string }> = {
  inside: { value: 'À vérifier', detail: 'Secteur possiblement touché, contour approximatif' },
  near: { value: 'Site proche', detail: 'À moins de 100 m, position approximative' },
  none: { value: 'Aucun site proche', detail: 'Aucun site répertorié à moins de 100 m' },
};
const notEvaluatedText = { value: NOT_EVALUATED, detail: undefined };

function contaminatedText(listed: boolean | null) {
  if (listed === null) return notEvaluatedText;
  return listed
    ? { value: 'Inscrit', detail: 'Sur la liste officielle, à cette adresse' }
    : { value: 'Aucune inscription', detail: 'Ne confirme pas l’absence de contamination' };
}

const LEAD_VALUES: Record<LeadResult['status'], string> = {
  lead: 'Plomb détecté',
  clear: 'Pas en plomb',
  inconclusive: 'Test non concluant',
  untested: 'Aucun test publié',
};

function Row({ label, value, detail }: { label: string; value: string; detail?: string }) {
  const { spacing } = useTheme();

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
      <View style={{ flex: 1 }}>
        <Text>{label}</Text>
        {detail ? (
          <Text variant="caption" color="textMuted">
            {detail}
          </Text>
        ) : null}
      </View>
      <Text bold style={TABULAR}>
        {value}
      </Text>
    </View>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  const { spacing } = useTheme();

  return (
    <View style={{ gap: spacing.sm }}>
      <Text variant="caption" color="textMuted">
        {title}
      </Text>
      {children}
    </View>
  );
}

const levelValue = (level: RiskLevel | null) =>
  level === null ? NOT_EVALUATED : `${riskLabel(level)} ${level}/5`;

const squareMeters = (value: number) => `${value.toLocaleString('fr-CA')} m²`;

function statText(stat: NeighbourhoodStat | null) {
  if (!stat) return notEvaluatedText;
  const rate = stat.rate.toLocaleString('fr-CA');
  return {
    value: COMPARISONS[stat.level],
    detail: `${rate} par an pour 1 000 adresses, ${stat.years[0]}-${stat.years[1]}`,
  };
}

/** Every other criterion, sorted by what it does to the score. */
export function ScoreCriteriaCard({
  score,
  levels,
  lead,
  leadPending,
  surfaces,
  sites,
  context,
}: {
  score: BuildingScore | null;
  levels: Record<'heat' | 'storm' | 'drought', RiskLevel | null>;
  lead: LeadResult | undefined;
  leadPending: boolean;
  surfaces: BuildingSurfaces | undefined;
  sites: SiteFlags;
  context: LocalContext;
}) {
  const { spacing } = useTheme();
  const quarry = sites.quarry ? QUARRY_TEXT[sites.quarry] : notEvaluatedText;
  const contaminated = contaminatedText(sites.contaminated);

  const contribution = (id: CriterionId) => {
    const criterion = score?.criteria.find((item) => item.id === id);
    if (!criterion) return undefined;
    return criterion.points === null
      ? `Inconnu : 0 à ${criterion.weight} points`
      : `${criterion.points} points sur ${criterion.weight}`;
  };
  const leadValue = leadPending ? 'Vérification…' : lead ? LEAD_VALUES[lead.status] : NOT_EVALUATED;
  const leadDate = lead?.testedOn ? `Test du ${formatIsoDate(lead.testedOn)} · ` : '';

  return (
    <Card style={{ gap: spacing.lg }}>
      <Text variant="subtitle">Autres critères</Text>
      <Group title="Influencent le score">
        <Row
          label="Vagues de chaleur"
          value={levelValue(levels.heat)}
          detail={contribution('heat')}
        />
        <Row label="Tempêtes" value={levelValue(levels.storm)} detail={contribution('storm')} />
        <Row
          label="Entrée d’eau"
          value={leadValue}
          detail={`${leadDate}${contribution('lead') ?? ''}`}
        />
        <Row
          label="Sécheresse"
          value={levelValue(levels.drought)}
          detail={contribution('drought')}
        />
      </Group>
      <Group title="Descriptif, hors score">
        {surfaces?.land != null ? (
          <Row label="Terrain" value={squareMeters(surfaces.land)} />
        ) : null}
        {surfaces?.building != null ? (
          <Row label="Bâtiment" value={squareMeters(surfaces.building)} />
        ) : null}
        <Row
          label="Température locale"
          value={context.heatClass ? HEAT_CLASSES[context.heatClass] : NOT_EVALUATED}
          detail="Carte des îlots de chaleur de la Ville"
        />
        <Row
          label="Canopée"
          value={context.canopyPercent === null ? NOT_EVALUATED : `${context.canopyPercent} %`}
          detail="Dans un rayon de 100 m, relevé de 2019"
        />
      </Group>
      <Group title="À vérifier, hors score">
        <Row label="Terrains contaminés" {...contaminated} />
        <Row label="Anciennes carrières et dépôts" {...quarry} />
      </Group>
      <Group
        title={`Quartier${context.quartier ? ` ${context.quartier}` : ''}, comparé aux 3 arrondissements, hors score`}>
        <Row label="Introductions par effraction" {...statText(context.burglary)} />
        <Row label="Collisions avec blessés" {...statText(context.collision)} />
      </Group>
    </Card>
  );
}
