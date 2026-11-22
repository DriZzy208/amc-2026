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
    build: () => ({
      title: 'Installer un clapet antiretour',
      why: 'Aide à empêcher les eaux usées de remonter dans le sous-sol.',
      estimatedCost: '800 à 1 500 $',
      subsidies: ['renoclimat-simple', 'renoplex'],
      workType: 'backflow',
    }),
  },
  {
    id: 'resilience-diagnosis',
    applies: ({ risk }) => risk.flood >= 2,
    build: () => ({
      title: 'Faire un diagnostic de résilience',
      why: 'Repère les points faibles du bâtiment pour cibler les travaux les plus utiles.',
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
      why: 'Limite l’entrée de l’eau de ruissellement par les portes et les ouvertures basses.',
      estimatedCost: '300 à 1 000 $',
      subsidies: ['renoclimat-simple'],
      workType: 'barrier',
    }),
  },
  {
    id: 'sump-pump',
    applies: ({ risk }) => risk.rain >= 4,
    build: () => ({
      title: 'Installer une pompe submersible avec batterie',
      why: 'Évacue l’eau du puisard et prend le relais sur batterie en cas de panne de courant.',
      estimatedCost: '1 000 à 2 500 $',
      subsidies: ['renoclimat-simple'],
      workType: 'sump-pump',
    }),
  },
  {
    id: 'drain-check',
    applies: ({ building }) =>
      building.yearBuilt !== null && building.yearBuilt < OLD_BUILDING_YEAR,
    build: () => ({
      title: 'Faire inspecter le drain français',
      why: 'Repère les bouchons et les fissures qui nuisent au drainage autour des fondations.',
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
  return buildActionPlan({ ...input, works: [] });
}
