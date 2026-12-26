// Shared enums: one source of truth for string literals used across features.
export const ASYNC_STATUS = Object.freeze({
  IDLE: 'idle',
  LOADING: 'loading',
  SUCCEEDED: 'succeeded',
  FAILED: 'failed',
});

export const RISK_LABELS = Object.freeze({
  SAFE: 'safe',
  SUSPICIOUS: 'suspicious',
  FRAUDULENT: 'fraudulent',
});

// Must match LABEL_THRESHOLDS in mock-server/scoring.js (the backend owns the real classification).
export const RISK_THRESHOLDS = Object.freeze({ suspicious: 0.4, fraudulent: 0.7 });

export const CASE_STATUS = Object.freeze({
  NEW: 'new',
  IN_REVIEW: 'in_review',
  CONFIRMED_FRAUD: 'confirmed_fraud',
  FALSE_POSITIVE: 'false_positive',
});

export const CASE_STATUS_LABELS = Object.freeze({
  new: 'New',
  in_review: 'In review',
  confirmed_fraud: 'Confirmed fraud',
  false_positive: 'False positive',
});

// Human-readable names of the ML features (keys come from the scoring service).
export const FEATURE_LABELS = Object.freeze({
  longUrl: 'URL longer than 75 characters',
  noHttps: 'No HTTPS',
  ipHost: 'IP address instead of domain',
  atSymbol: '"@" symbol in URL',
  manyHyphensOrSubdomains: 'Many hyphens or subdomains',
  suspiciousTld: 'Suspicious TLD',
  keywords: 'Sensitive keywords',
  typosquatting: 'Looks like a known brand',
});
