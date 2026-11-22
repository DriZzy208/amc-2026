export type LeadStatus = 'lead' | 'clear' | 'inconclusive' | 'untested';

export type LeadResult = { status: LeadStatus; testedOn: string | null };

export type LeadTest = { branch: string; code: string; date: string };

// Codes as read by the City's own lead map (services.montreal.ca/presence-plomb).
const STATUS_BY_CODE: Record<string, Exclude<LeadStatus, 'untested'>> = {
  '15': 'clear',
  '60': 'lead',
  '24': 'inconclusive',
  '25': 'inconclusive',
  '999': 'inconclusive',
};

// When an address has several water connections, the most concerning one is reported.
const SEVERITY: Record<LeadStatus, number> = { untested: 0, clear: 1, inconclusive: 2, lead: 3 };

function branchResult(tests: LeadTest[]): LeadResult | null {
  const known = tests
    .flatMap((test) => {
      const status = STATUS_BY_CODE[test.code];
      return status ? [{ status, testedOn: test.date.slice(0, 10) }] : [];
    })
    .sort((a, b) => b.testedOn.localeCompare(a.testedOn));
  // A later inconclusive test does not cancel a clear or positive result.
  return known.find((test) => test.status !== 'inconclusive') ?? known[0] ?? null;
}

/** Sums up an address's tests. No published test means "not evaluated", never "no lead". */
export function summarizeLeadTests(tests: LeadTest[]): LeadResult {
  const branches = new Map<string, LeadTest[]>();
  for (const test of tests) branches.set(test.branch, [...(branches.get(test.branch) ?? []), test]);
  let result: LeadResult = { status: 'untested', testedOn: null };
  for (const branchTests of branches.values()) {
    const branch = branchResult(branchTests);
    if (branch && SEVERITY[branch.status] > SEVERITY[result.status]) result = branch;
  }
  return result;
}
