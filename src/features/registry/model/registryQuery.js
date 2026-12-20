// Pure data-processing functions of the registry grid: filter, sort, aggregate.
// They contain no React code, so they are unit-tested and can be measured in isolation.

/** Applies toolbar filters. Search matches URL or registrar, case-insensitive. */
export function filterRecords(records, filters) {
  const query = filters.search.trim().toLowerCase();
  return records.filter((r) => {
    if (query && !r.url.toLowerCase().includes(query) && !r.registrar.toLowerCase().includes(query))
      return false;
    if (filters.verdict !== 'all' && r.verdict !== filters.verdict) return false;
    if (filters.category !== 'all' && r.category !== filters.category) return false;
    if (filters.country !== 'all' && r.country !== filters.country) return false;
    if (r.riskScore < filters.minRisk) return false;
    return true;
  });
}

/**
 * Sorts a COPY of the records (never mutates props/state).
 * BASELINE version: string columns use localeCompare and date columns are parsed with
 * new Date() inside the comparator, i.e. ~2 * n * log2(n) Date objects per sort.
 */
export function sortRecords(records, sort) {
  const dir = sort.dir === 'asc' ? 1 : -1;
  return [...records].sort((a, b) => {
    const x = a[sort.key];
    const y = b[sort.key];
    if (sort.key === 'lastScanned') return (new Date(x) - new Date(y)) * dir;
    if (typeof x === 'string') return x.localeCompare(y) * dir;
    return (x - y) * dir;
  });
}

/**
 * Aggregates for the statistics panel.
 * BASELINE version: one full pass over the array per metric (filter() for every verdict,
 * country and category) plus a full sort just to get the median -> O(k * n + n log n).
 */
export function computeStats(records, { countries, categories }) {
  const total = records.length;
  const avgRisk = total ? records.reduce((sum, r) => sum + r.riskScore, 0) / total : 0;
  const sortedScores = [...records].map((r) => r.riskScore).sort((a, b) => a - b);
  const medianRisk = total ? sortedScores[Math.floor(total / 2)] : 0;
  const verdicts = ['safe', 'suspicious', 'fraudulent'].map((verdict) => ({
    name: verdict,
    count: records.filter((r) => r.verdict === verdict).length,
  }));
  const byCountry = countries
    .map((country) => ({
      name: country,
      count: records.filter((r) => r.country === country && r.verdict !== 'safe').length,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);
  const byCategory = categories
    .map((category) => ({
      name: category,
      count: records.filter((r) => r.category === category).length,
    }))
    .sort((a, b) => b.count - a.count);
  const sslIssues = records.filter((r) => r.ssl !== 'valid').length;
  const youngDomains = records.filter((r) => r.domainAgeDays < 30).length;
  return { total, avgRisk, medianRisk, verdicts, byCountry, byCategory, sslIssues, youngDomains };
}

/** Distinct values of a field, sorted (used for filter options). */
export function distinctValues(records, field) {
  return [...new Set(records.map((r) => r[field]))].sort();
}

/** CSV export of the selected records (bulk action). */
export function toCsv(records) {
  const header = ['id', 'url', 'riskScore', 'verdict', 'category', 'country', 'ssl', 'lastScanned'];
  const escape = (v) => `"${String(v).replaceAll('"', '""')}"`;
  return [header.join(','), ...records.map((r) => header.map((h) => escape(r[h])).join(','))].join(
    '\n',
  );
}
