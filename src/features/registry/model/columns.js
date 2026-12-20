// Default view state of the registry grid (used by the page and the query tests).
export const DEFAULT_FILTERS = Object.freeze({
  search: '',
  verdict: 'all',
  category: 'all',
  country: 'all',
  minRisk: 0,
});

export const DEFAULT_SORT = Object.freeze({ key: 'riskScore', dir: 'desc' });
