import { formatIsoDate } from './formatDate';
import type { LeadResult } from './leadStatus';

// Wording of the lead result and of the areas on the summary.

const NOT_EVALUATED = 'Non évalué';

export type FactText = { value: string; detail?: string };

const notEvaluatedText: FactText = { value: NOT_EVALUATED };

const LEAD_VALUES: Record<LeadResult['status'], string> = {
  lead: 'Plomb détecté',
  clear: 'Pas en plomb',
  inconclusive: 'Test non concluant',
  untested: 'Aucun test publié',
};

export function leadText(lead: LeadResult | undefined, pending: boolean): FactText {
  if (pending) return { value: 'Vérification…' };
  if (!lead) return notEvaluatedText;
  return {
    value: LEAD_VALUES[lead.status],
    detail: lead.testedOn ? `Test du ${formatIsoDate(lead.testedOn)}` : undefined,
  };
}

/** An area in square meters, without its unit (the label carries it), or a dash when unknown. */
export const area = (value: number | null | undefined) =>
  value == null ? '—' : value.toLocaleString('fr-CA');
