// Case workflow rules as pure data + pure functions (easy to test, no React/Redux here).
// new -> in_review -> confirmed_fraud | false_positive
import { CASE_STATUS } from '@/shared/lib/constants';

export const STATUS_TRANSITIONS = Object.freeze({
  [CASE_STATUS.NEW]: [CASE_STATUS.IN_REVIEW],
  [CASE_STATUS.IN_REVIEW]: [CASE_STATUS.CONFIRMED_FRAUD, CASE_STATUS.FALSE_POSITIVE],
  [CASE_STATUS.CONFIRMED_FRAUD]: [],
  [CASE_STATUS.FALSE_POSITIVE]: [],
});

export const getNextStatuses = (status) => STATUS_TRANSITIONS[status] ?? [];

export const canTransition = (from, to) => getNextStatuses(from).includes(to);

/** Closing a case is a separate permission (Manager and Administrator only). */
export const isClosingStatus = (status) =>
  status === CASE_STATUS.CONFIRMED_FRAUD || status === CASE_STATUS.FALSE_POSITIVE;

export const isOpenStatus = (status) =>
  status === CASE_STATUS.NEW || status === CASE_STATUS.IN_REVIEW;

/** Builds a new case from a scan result (used when a risky scan is auto-escalated). */
export const caseFromScan = (scan) => ({
  scanId: scan.id,
  url: scan.url,
  host: scan.host,
  riskScore: scan.riskScore,
  label: scan.label,
  status: CASE_STATUS.NEW,
  assigneeId: null,
  comments: [],
});
