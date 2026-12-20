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

// Created ONCE per module: building an Intl.Collator is expensive, comparing with it is cheap.
const collator = new Intl.Collator('en', { sensitivity: 'base' });

/**
 * Sorts a COPY of the records (never mutates props/state).
 * OPTIMIZED: ISO-8601 timestamps are compared as plain strings (their lexical order equals
 * chronological order) instead of creating 2 Date objects per comparison, and strings use a
 * cached Intl.Collator instead of String.prototype.localeCompare.
 */
export function sortRecords(records, sort) {
  const dir = sort.dir === 'asc' ? 1 : -1;
  const { key } = sort;
  const sample = records[0]?.[key];
  let compare;
  if (key === 'lastScanned' || key === 'firstSeen') {
    compare = (a, b) => (a[key] < b[key] ? -dir : a[key] > b[key] ? dir : 0);
  } else if (typeof sample === 'string') {
    compare = (a, b) => collator.compare(a[key], b[key]) * dir;
  } else {
    compare = (a, b) => (a[key] - b[key]) * dir;
  }
  return [...records].sort(compare);
}

/**
 * Aggregates for the statistics panel.
 * OPTIMIZED: ONE pass over the records with counters (O(n)) instead of a filter() per
 * verdict / country / category. The median is taken from a 101-bucket histogram
 * (risk scores have 2 decimals) instead of sorting all scores (O(n log n)).
 */
export function computeStats(records, { countries, categories }) {
  const total = records.length;
  const verdictCount = { safe: 0, suspicious: 0, fraudulent: 0 };
  const riskyByCountry = Object.fromEntries(countries.map((c) => [c, 0]));
  const byCategoryCount = Object.fromEntries(categories.map((c) => [c, 0]));
  const histogram = new Array(101).fill(0);
  let riskSum = 0;
  let sslIssues = 0;
  let youngDomains = 0;

  for (const r of records) {
    riskSum += r.riskScore;
    verdictCount[r.verdict] += 1;
    if (r.verdict !== 'safe') riskyByCountry[r.country] += 1;
    byCategoryCount[r.category] += 1;
    histogram[Math.round(r.riskScore * 100)] += 1;
    if (r.ssl !== 'valid') sslIssues += 1;
    if (r.domainAgeDays < 30) youngDomains += 1;
  }

  let medianRisk = 0;
  const middle = Math.floor(total / 2); // same element as sorted[floor(n / 2)]
  for (let bucket = 0, seen = 0; bucket <= 100 && total; bucket += 1) {
    seen += histogram[bucket];
    if (seen > middle) {
      medianRisk = bucket / 100;
      break;
    }
  }

  const toList = (counts) =>
    Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

  return {
    total,
    avgRisk: total ? riskSum / total : 0,
    medianRisk,
    verdicts: ['safe', 'suspicious', 'fraudulent'].map((name) => ({
      name,
      count: verdictCount[name],
    })),
    byCountry: toList(riskyByCountry).slice(0, 6),
    byCategory: toList(byCategoryCount),
    sslIssues,
    youngDomains,
  };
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
