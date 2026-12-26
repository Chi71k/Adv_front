// Regenerates db.json with demo data: `npm run seed`.
// Scans are produced by the same computeRiskScore() so the seed data is consistent.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { computeRiskScore } from './scoring.js';

const DB_PATH = fileURLToPath(new URL('./db.json', import.meta.url));
const DAY = 24 * 60 * 60 * 1000;

// Deterministic pseudo-random generator, so every seed gives the same data set.
let state = 42;
const rand = () => {
  state = (state * 1664525 + 1013904223) % 2 ** 32;
  return state / 2 ** 32;
};
const pick = (list) => list[Math.floor(rand() * list.length)];

const users = [
  {
    id: 'u1',
    email: 'analyst@fraudshield.kz',
    password: 'analyst123',
    name: 'Aruzhan Analyst',
    role: 'analyst',
    createdAt: '2026-09-01T09:00:00.000Z',
  },
  {
    id: 'u2',
    email: 'admin@fraudshield.kz',
    password: 'admin123',
    name: 'Daniyar Admin',
    role: 'admin',
    createdAt: '2026-08-15T09:00:00.000Z',
  },
  {
    id: 'u3',
    email: 'second@fraudshield.kz',
    password: 'analyst123',
    name: 'Timur Analyst',
    role: 'analyst',
    createdAt: '2026-10-10T09:00:00.000Z',
  },
  {
    id: 'u4',
    email: 'manager@fraudshield.kz',
    password: 'manager123',
    name: 'Madina Manager',
    role: 'manager',
    createdAt: '2026-08-20T09:00:00.000Z',
  },
];

// Invented domains only (no real phishing sites).
const sampleUrls = [
  'https://docs.example.org/guide',
  'https://shop.example.com/catalog',
  'https://news.example.net/today',
  'https://kaspi.kz/shop',
  'https://egov.kz/cms/ru',
  'https://university.example.edu/schedule',
  'http://example-deals.top/sale',
  'https://secure-account-check.example.info/login',
  'http://free-bonus.click/win',
  'https://login.portal.service.example.biz/verify',
  'http://kaspl.kz/login/verify-account',
  'http://192.168.10.24/halyk/secure-login',
  'https://halyk-bonus-verify.xyz/account',
  'http://paypa1.com@login-secure.top/verify',
  'https://egov-kz.online/secure/account-verify',
  'http://goog1e.com/account/login',
];

const now = Date.now();
const scans = Array.from({ length: 48 }, (_, i) => {
  const result = computeRiskScore(pick(sampleUrls));
  const createdAt = new Date(
    now - Math.floor(rand() * 14) * DAY - Math.floor(rand() * DAY),
  ).toISOString();
  return { id: `scan_seed${i}`, ...result, userId: pick(users).id, createdAt };
}).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

const statuses = ['new', 'in_review', 'confirmed_fraud', 'false_positive'];
const cases = scans
  .filter((s) => s.riskScore >= 0.7)
  .slice(0, 14)
  .map((s, i) => ({
    id: `case_seed${i}`,
    scanId: s.id,
    url: s.url,
    host: s.host,
    riskScore: s.riskScore,
    label: s.label,
    status: pick(statuses),
    assigneeId: rand() > 0.3 ? pick(users).id : null,
    comments: [],
    createdAt: s.createdAt,
    updatedAt: s.createdAt,
  }));

writeFileSync(DB_PATH, JSON.stringify({ users, scans, cases }, null, 2));
process.stdout.write(
  `Seeded ${users.length} users, ${scans.length} scans, ${cases.length} cases\n`,
);
