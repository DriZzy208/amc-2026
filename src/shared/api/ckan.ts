import { ApiError } from './client';
import { t } from '@/shared/i18n';

// Client for the SQL API of donnees.montreal.ca (CKAN datastore).
// Only POST works: a GET answers "Valeur manquante".
// Upper-case column names must be double-quoted in the SQL ("CIVIQUE_DEBUT").

const CKAN_SQL_URL = 'https://donnees.montreal.ca/api/3/action/datastore_search_sql';

export const RESOURCES = {
  permits: '5232a72d-235a-48eb-ae20-bb9d501300ad',
  assessment: '2b9dfc3d-91d3-48de-b32c-a2a6d9417079',
  addresses: 'fed5fd02-5535-458e-b13f-66e7a31a6d78',
} as const;

type CkanResponse<T> =
  { success: true; result: { records: T[] } } | { success: false; error?: { message?: string } };

export async function ckanSql<T>(sql: string, signal?: AbortSignal): Promise<T[]> {
  const res = await fetch(CKAN_SQL_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sql }),
    signal,
  });
  if (!res.ok) {
    throw new ApiError(`${res.status} ${res.statusText}`, res.status);
  }
  const body = (await res.json()) as CkanResponse<T>;
  if (!body.success) {
    throw new ApiError(
      body.error?.message ?? t('Erreur de l’API de la Ville', 'City API error'),
      res.status,
    );
  }
  return body.result.records;
}

/** Quotes a value as a SQL string literal. Street names contain apostrophes ("rue de l'Église"). */
export function sqlString(value: string): string {
  return `'${value.replace(/'/g, "''")}'`;
}
