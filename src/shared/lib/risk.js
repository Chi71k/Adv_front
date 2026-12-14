import { RISK_LABELS, RISK_THRESHOLDS } from './constants';

/** Maps a 0..1 score to a risk level. Pure function, used by several features. */
export function riskLevel(score) {
  if (score >= RISK_THRESHOLDS.fraudulent) return RISK_LABELS.FRAUDULENT;
  if (score >= RISK_THRESHOLDS.suspicious) return RISK_LABELS.SUSPICIOUS;
  return RISK_LABELS.SAFE;
}

/** Badge tone for each risk level (UI concern kept next to the mapping). */
export const RISK_TONE = Object.freeze({ safe: 'green', suspicious: 'amber', fraudulent: 'red' });
