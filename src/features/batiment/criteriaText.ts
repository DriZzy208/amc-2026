import { formatIsoDate } from './formatDate';
import type { LeadResult } from './leadStatus';
import { intlLocale, t, type Localized } from '@/shared/i18n';

// Wording of the lead result and of the areas on the summary.

const notEvaluated = () => t('Non évalué', 'Not assessed');

export type FactText = { value: string; detail?: string };

const LEAD_VALUES: Record<LeadResult['status'], Localized> = {
  lead: { fr: 'Plomb détecté', en: 'Lead found' },
  clear: { fr: 'Sans plomb', en: 'Lead-free' },
  inconclusive: { fr: 'Test non concluant', en: 'Inconclusive test' },
  untested: { fr: 'Aucun test publié', en: 'No published test' },
};

export function leadText(lead: LeadResult | undefined, pending: boolean): FactText {
  if (pending) return { value: t('Vérification…', 'Checking…') };
  if (!lead) return { value: notEvaluated() };
  return {
    value: t(LEAD_VALUES[lead.status]),
    detail: lead.testedOn
      ? t(`Test du ${formatIsoDate(lead.testedOn)}`, `Tested on ${formatIsoDate(lead.testedOn)}`)
      : undefined,
  };
}

/** An area in square meters, without its unit (the label carries it), or a dash when unknown. */
export const area = (value: number | null | undefined) =>
  value == null ? '—' : value.toLocaleString(intlLocale());
