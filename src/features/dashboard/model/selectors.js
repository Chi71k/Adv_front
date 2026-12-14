// The dashboard stores NO data of its own. Every number is derived with memoized
// selectors from the state of `scanner` and `cases` (single source of truth):
// when a scan or a case changes, the dashboard recomputes automatically.
// Dependency: dashboard -> public API (index.js) of scanner and cases, read-only.
import { createSelector } from '@reduxjs/toolkit';
import { selectAllScans } from '@/features/scanner';
import { selectAllCases, selectOpenCasesCount } from '@/features/cases';
import {
  caseStatusBreakdown,
  computeKpis,
  detectionsByDay,
  riskHistogram,
  topTlds,
} from './aggregations';

export const selectKpis = createSelector([selectAllScans, selectOpenCasesCount], computeKpis);
export const selectDetectionsByDay = createSelector([selectAllScans], (scans) =>
  detectionsByDay(scans),
);
export const selectRiskHistogram = createSelector([selectAllScans], riskHistogram);
export const selectTopTlds = createSelector([selectAllScans], (scans) => topTlds(scans));
export const selectCaseStatusBreakdown = createSelector([selectAllCases], caseStatusBreakdown);
