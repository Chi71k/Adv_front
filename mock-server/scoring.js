/**
 * Mock scoring heuristic.
 * In the full system this endpoint is served by the Python ML service (thesis).
 *
 * computeRiskScore(url) is a PURE function: same input -> same output, no I/O.
 * Each feature has a fixed weight; the risk score is the sum of weights of the
 * triggered features, clamped to [0, 1]. This keeps every point of the score
 * explainable, which is what the UI shows as "feature contributions".
 */

export const SUSPICIOUS_TLDS = ['xyz', 'top', 'click', 'online', 'site', 'live', 'icu', 'buzz'];
export const KEYWORDS = ['login', 'verify', 'secure', 'account', 'bonus', 'kaspi', 'halyk', 'egov'];
export const KNOWN_BRANDS = ['kaspi.kz', 'halykbank.kz', 'egov.kz', 'google.com', 'paypal.com'];
export const BRAND_TOKENS = ['kaspi', 'halyk', 'egov', 'google', 'paypal'];

export const WEIGHTS = {
  longUrl: 0.1,
  noHttps: 0.15,
  ipHost: 0.25,
  atSymbol: 0.2,
  manyHyphensOrSubdomains: 0.1,
  suspiciousTld: 0.2,
  keywords: 0.2,
  typosquatting: 0.35,
};

export const LABEL_THRESHOLDS = { suspicious: 0.4, fraudulent: 0.7 };

/** Classic dynamic-programming Levenshtein distance. */
export function levenshtein(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const tmp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return row[b.length];
}

function parseUrl(raw) {
  const withScheme = /^[a-z]+:\/\//i.test(raw) ? raw : `http://${raw}`;
  return new URL(withScheme);
}

/** "login.kaspi.kz.secure.xyz" -> "secure.xyz" (last two labels, good enough for a mock). */
function registeredDomain(host) {
  return host.split('.').slice(-2).join('.');
}

function isOfficialHost(host) {
  return KNOWN_BRANDS.some((brand) => host === brand || host.endsWith(`.${brand}`));
}

export function labelFor(score) {
  if (score >= LABEL_THRESHOLDS.fraudulent) return 'fraudulent';
  if (score >= LABEL_THRESHOLDS.suspicious) return 'suspicious';
  return 'safe';
}

export function computeRiskScore(rawUrl) {
  const url = parseUrl(String(rawUrl).trim());
  const host = url.hostname.toLowerCase();
  const full = url.href.toLowerCase();
  const official = isOfficialHost(host);
  const domain = registeredDomain(host);
  const tld = host.split('.').pop();
  const subdomainCount = Math.max(host.split('.').length - 2, 0);
  const hyphenCount = (host.match(/-/g) || []).length;
  const foundKeywords = KEYWORDS.filter((k) => full.includes(k));
  // Typosquatting: domain is 1-2 edits away from a brand ("kaspl.kz"),
  // or the brand name is embedded into a foreign domain ("halyk-bonus.xyz").
  const lookalike =
    KNOWN_BRANDS.find((brand) => {
      const distance = levenshtein(domain, brand);
      return distance > 0 && distance <= 2;
    }) || BRAND_TOKENS.find((token) => host.includes(token));

  const checks = [
    { key: 'longUrl', label: 'URL longer than 75 characters', hit: rawUrl.length > 75 },
    { key: 'noHttps', label: 'No HTTPS', hit: url.protocol !== 'https:' },
    {
      key: 'ipHost',
      label: 'IP address instead of domain',
      hit: /^\d{1,3}(\.\d{1,3}){3}$/.test(host),
    },
    { key: 'atSymbol', label: '"@" symbol in URL', hit: rawUrl.includes('@') },
    {
      key: 'manyHyphensOrSubdomains',
      label: 'Many hyphens or subdomains',
      hit: hyphenCount >= 2 || subdomainCount >= 3,
    },
    {
      key: 'suspiciousTld',
      label: `Suspicious TLD${SUSPICIOUS_TLDS.includes(tld) ? ` (.${tld})` : ''}`,
      hit: SUSPICIOUS_TLDS.includes(tld),
    },
    {
      key: 'keywords',
      label: `Sensitive keywords on non-official domain${foundKeywords.length ? `: ${foundKeywords.join(', ')}` : ''}`,
      hit: !official && foundKeywords.length > 0,
    },
    {
      key: 'typosquatting',
      label: `Looks like a known brand${lookalike ? ` (${lookalike})` : ''}`,
      hit: !official && Boolean(lookalike),
    },
  ];

  const features = checks.map(({ key, label, hit }) => ({
    key,
    label,
    triggered: hit,
    contribution: hit ? WEIGHTS[key] : 0,
  }));
  const sum = features.reduce((acc, f) => acc + f.contribution, 0);
  const riskScore = Math.round(Math.min(sum, 1) * 100) / 100;

  return { url: rawUrl, host, riskScore, label: labelFor(riskScore), features };
}
