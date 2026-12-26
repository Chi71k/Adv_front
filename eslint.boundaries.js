// "Enforced architecture": import rules checked by ESLint (no-restricted-imports).
// Dependency direction: app -> features -> shared. Features talk only via public APIs.
const FEATURES = [
  'auth',
  'scanner',
  'cases',
  'dashboard',
  'notifications',
  'settings',
  'registry',
  'search',
  'team',
  'users',
];

// The ONLY allowed feature -> feature edges (read-only, through index.js):
// notifications reacts to cases actions; dashboard and team derive data from scanner and cases.
export const ALLOWED_FEATURE_DEPS = {
  notifications: ['cases'],
  dashboard: ['scanner', 'cases'],
  team: ['cases'],
  // Assignment 3: these features ask auth "may the current user do this?" (useCan).
  cases: ['auth'],
  settings: ['auth'],
  users: ['auth'],
};

const deepImports = {
  group: ['@/features/*/*'],
  message: 'Import a feature only through its public API: "@/features/<name>" (index.js).',
};

const noApp = { group: ['@/app', '@/app/*'], message: 'Only app/ may depend on app/.' };

const forbiddenFeatures = (feature) => {
  const allowed = new Set([feature, ...(ALLOWED_FEATURE_DEPS[feature] ?? [])]);
  return FEATURES.filter((f) => !allowed.has(f)).map((f) => ({
    group: [`@/features/${f}`],
    message: `Feature "${feature}" must not depend on "${f}". Put cross-feature logic in app/ (listeners).`,
  }));
};

const featurePatterns = (feature) => [
  deepImports,
  noApp,
  ...forbiddenFeatures(feature),
  {
    group: ['../../*'],
    message: 'Do not reach outside the feature with relative paths; use "@/...".',
  },
];

// Presenters (components/) are pure functions of props: no store, no API, no domain model.
const presenterPatterns = [
  {
    group: ['react-redux', '@reduxjs/toolkit', '@/shared/api', '@/shared/api/*'],
    message: 'Presenters must not access Redux or the API. Receive data and callbacks via props.',
  },
  {
    group: ['../model', '../model/*', '../hooks', '../hooks/*', '../api', '../api/*'],
    message: 'Presenters must not import model/hooks/api. Let the container pass it via props.',
  },
  {
    group: ['../containers', '../containers/*'],
    message: 'Presenters must not import containers.',
  },
];

export const boundaryConfigs = [
  {
    files: ['src/app/**/*.{js,jsx}'],
    rules: { 'no-restricted-imports': ['error', { patterns: [deepImports] }] },
  },
  ...FEATURES.map((feature) => ({
    files: [`src/features/${feature}/**/*.{js,jsx}`],
    rules: { 'no-restricted-imports': ['error', { patterns: featurePatterns(feature) }] },
  })),
  // Later configs override earlier ones for the same files, so the feature rules are repeated.
  ...FEATURES.map((feature) => ({
    files: [`src/features/${feature}/components/**/*.{js,jsx}`],
    ignores: ['**/*.test.{js,jsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [...featurePatterns(feature), ...presenterPatterns] },
      ],
    },
  })),
  {
    files: ['src/shared/**/*.{js,jsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            noApp,
            {
              group: ['@/features', '@/features/*'],
              message: 'shared/ must not depend on features.',
            },
          ],
        },
      ],
    },
  },
];
