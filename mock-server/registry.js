/**
 * URL Registry generator (Assignment 2 data set).
 *
 * Produces a deterministic list of N scanned URLs (default 5000) for the "URL Registry"
 * data grid. Records are generated in memory at server start instead of being stored in
 * db.json, so the repository stays small and the size can be changed with REGISTRY_SIZE
 * (e.g. 10000 for a scaling experiment).
 *
 * Every record is scored by the SAME computeRiskScore() as /api/scan, so verdicts are
 * consistent with the rest of the application.
 */
import { computeRiskScore } from './scoring.js';

const DAY = 24 * 60 * 60 * 1000;
// Fixed "now" keeps the data set identical between runs (important for fair benchmarks).
const BASE_TIME = Date.parse('2026-12-01T12:00:00.000Z');

function createRandom(seed) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 2 ** 32;
    return state / 2 ** 32;
  };
}

// Building blocks for URLs. All domains are invented / example ones.
const SAFE_HOSTS = [
  'kaspi.kz',
  'egov.kz',
  'halykbank.kz',
  'shop.example.com',
  'news.example.net',
  'docs.example.org',
  'university.example.edu',
  'travel.example.com',
  'market.example.kz',
  'media.example.ru',
];
const LOOKALIKE_HOSTS = [
  'kaspl.kz',
  'kaspi-bonus.xyz',
  'halyk-verify.top',
  'egov-kz.online',
  'goog1e.com',
  'paypa1.com',
  'kaspii.kz',
  'halyk-bank.site',
  'egov-portal.icu',
  'secure-kaspi.live',
];
const NEUTRAL_HOSTS = [
  'deals.example.top',
  'free-gift.click',
  'promo.example.buzz',
  'crypto-x.example.info',
  'lottery.example.biz',
  'delivery-track.example.online',
];
const PATHS = [
  '',
  '/',
  '/shop',
  '/login',
  '/account/verify',
  '/secure/login',
  '/bonus/claim',
  '/news/today',
  '/catalog/phones',
  '/payment/confirm',
  '/support/ticket',
  '/cms/ru/services',
];

export const REGISTRY_CATEGORIES = [
  'banking',
  'marketplace',
  'government',
  'crypto',
  'lottery',
  'delivery',
  'news',
  'education',
  'social',
  'other',
];
export const REGISTRY_COUNTRIES = ['KZ', 'RU', 'US', 'DE', 'NL', 'TR', 'CN', 'SG', 'UZ', 'KG'];
const REGISTRARS = ['PS Internet', 'Hostkey', 'NameCheap', 'GoDaddy', 'REG.RU', 'Hostinger'];
const SOURCES = ['user', 'crawler', 'feed', 'partner'];
const SSL = ['valid', 'valid', 'valid', 'self-signed', 'expired', 'none'];

export function generateRegistry(size = 5000, seed = 2026) {
  const rand = createRandom(seed);
  const pick = (list) => list[Math.floor(rand() * list.length)];

  return Array.from({ length: size }, (_, i) => {
    // ~45% safe, ~35% lookalike (phishing-like), ~20% neutral-suspicious hosts.
    const roll = rand();
    let host;
    if (roll < 0.45) host = pick(SAFE_HOSTS);
    else if (roll < 0.8) host = pick(LOOKALIKE_HOSTS);
    else host = pick(NEUTRAL_HOSTS);
    // A unique sub-domain or query makes every URL distinct.
    const sub = rand() < 0.3 ? `m${Math.floor(rand() * 900 + 100)}.` : '';
    const scheme = rand() < 0.75 ? 'https' : 'http';
    const url = `${scheme}://${sub}${host}${pick(PATHS)}?ref=${(i * 7919).toString(36)}`;

    const scored = computeRiskScore(url);
    const firstSeen = BASE_TIME - Math.floor(rand() * 180) * DAY - Math.floor(rand() * DAY);
    const lastScanned = Math.min(BASE_TIME, firstSeen + Math.floor(rand() * 60) * DAY);

    return {
      id: `r${String(i + 1).padStart(5, '0')}`,
      url,
      host: scored.host,
      riskScore: scored.riskScore,
      verdict: scored.label,
      triggered: scored.features.filter((f) => f.triggered).map((f) => f.key),
      category: pick(REGISTRY_CATEGORIES),
      country: pick(REGISTRY_COUNTRIES),
      registrar: pick(REGISTRARS),
      ssl: scheme === 'http' ? 'none' : pick(SSL),
      domainAgeDays: Math.floor(rand() * (scored.riskScore >= 0.7 ? 60 : 4000)),
      source: pick(SOURCES),
      scanCount: 1 + Math.floor(rand() * 40),
      firstSeen: new Date(firstSeen).toISOString(),
      lastScanned: new Date(lastScanned).toISOString(),
    };
  });
}
