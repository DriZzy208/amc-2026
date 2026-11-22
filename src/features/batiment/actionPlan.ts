import { isProgramAvailable } from '@/shared/data';
import type {
  Action,
  ActionId,
  Building,
  CityBoroughId,
  Permit,
  Risk,
  Work,
} from '@/shared/domain';

import { rainLevel } from './riskSummary';

// Personalized action plan: the core business rules of the app (see docs/PRODUCT.md).
// Each rule is a condition on the building and the action it suggests.
// RULES is ordered by importance; the plan keeps that order and at most MAX_ACTIONS gestures.

export type ActionPlanInput = {
  risk: Risk;
  building: Building;
  permits: Permit[];
  works: Work[];
  borough?: CityBoroughId;
};

type Rule = {
  id: ActionId;
  applies: (input: ActionPlanInput) => boolean;
  build: (input: ActionPlanInput) => Omit<Action, 'id'>;
};

const MAX_ACTIONS = 5;
const OLD_BUILDING_YEAR = 1950;

/** A backflow valve is known when a permit or a declared work says so. */
function hasKnownBackflowValve({ permits, works }: ActionPlanInput): boolean {
  return permits.some((p) => p.category === 'backflow') || works.some((w) => w.type === 'backflow');
}

const RULES: Rule[] = [
  {
    id: 'backflow-valve',
    applies: (input) => input.risk.rain >= 3 && !hasKnownBackflowValve(input),
    build: ({ risk }) => ({
      title: 'Installer un clapet antiretour',
      why: `Votre secteur a un risque de pluie de ${rainLevel(risk.rain)} sur 5 et aucun clapet n’est connu.`,
      estimatedCost: '800 à 1 500 $',
      subsidies: ['renoclimat-simple', 'renoplex'],
      workType: 'backflow',
    }),
  },
  {
    id: 'resilience-diagnosis',
    applies: ({ risk }) => risk.flood >= 2,
    build: ({ risk }) => ({
      title: 'Faire un diagnostic de résilience',
      why: `Votre adresse est en zone de crue (niveau ${risk.flood} sur 5) : un diagnostic indique les travaux à faire en priorité.`,
      estimatedCost: 'Inclus dans le parcours accompagné',
      subsidies: ['renoclimat-accompagne'],
      workType: 'other',
    }),
  },
  {
    id: 'barrier',
    applies: ({ risk }) => risk.basin,
    build: () => ({
      title: 'Prévoir un batardeau amovible',
      why: 'Votre bâtiment est dans une cuvette où l’eau de ruissellement s’accumule lors des fortes pluies.',
      estimatedCost: '300 à 1 000 $',
      subsidies: ['renoclimat-simple'],
      workType: 'barrier',
    }),
  },
  {
    id: 'sump-pump',
    applies: ({ risk }) => risk.rain >= 4,
    build: ({ risk }) => ({
      title: 'Installer une pompe submersible avec batterie',
      why: `Avec un risque de pluie de ${rainLevel(risk.rain)} sur 5, une pompe évacue l’eau avant qu’elle n’envahisse le sous-sol.`,
      estimatedCost: '1 000 à 2 500 $',
      subsidies: ['renoclimat-simple'],
      workType: 'sump-pump',
    }),
  },
  {
    id: 'drain-check',
    applies: ({ building }) =>
      building.yearBuilt !== null && building.yearBuilt < OLD_BUILDING_YEAR,
    build: ({ building }) => ({
      title: 'Faire inspecter le drain français',
      why: `Construit en ${building.yearBuilt}, votre bâtiment a sans doute un drain d’origine qui peut être bouché ou fissuré.`,
      estimatedCost: '150 à 400 $ (inspection caméra)',
      // RénoPlex funds installing or replacing a French drain, not inspecting one.
      subsidies: [],
      workType: 'drain',
    }),
  },
];

export function buildActionPlan(input: ActionPlanInput): Action[] {
  return RULES.filter((rule) => rule.applies(input))
    .slice(0, MAX_ACTIONS)
    .map((rule) => {
      const action = rule.build(input);
      // Keep only the programs offered here (Québec-wide ones are always there).
      const subsidies = action.subsidies.filter((id) => isProgramAvailable(id, input.borough));
      return { id: rule.id, ...action, subsidies };
    });
}

/** Keep completed personal actions in the record; public permits still shape recommendations. */
export function buildActionChecklist(input: ActionPlanInput): Action[] {
  return buildActionPlan({ ...input, works: [] }).map((action) =>
    action.id === 'backflow-valve'
      ? {
          ...action,
          why: `Avec un risque de pluie de ${rainLevel(input.risk.rain)} sur 5, un clapet limite les refoulements.`,
        }
      : action,
  );
}
