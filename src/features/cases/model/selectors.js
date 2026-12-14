import { createSelector } from '@reduxjs/toolkit';
import { riskLevel } from '@/shared/lib/risk';
import { casesAdapter } from './casesSlice';
import { isOpenStatus } from './workflow';

// Adapter generates selectAll / selectById bound to state.cases.
export const { selectAll: selectAllCases, selectById: selectCaseById } = casesAdapter.getSelectors(
  (state) => state.cases,
);

export const selectCasesListState = (state) => state.cases.list;
export const selectCaseMutation = (state) => state.cases.mutation;
export const selectCaseFilters = (state) => state.cases.filters;
export const selectAnalysts = (state) => state.cases.analysts;

export const selectAnalystsById = createSelector([selectAnalysts], (analysts) =>
  Object.fromEntries(analysts.map((a) => [a.id, a])),
);

// Filtering is DERIVED data: computed from cases + filters, never stored separately.
export const selectFilteredCases = createSelector(
  [selectAllCases, selectCaseFilters],
  (cases, { status, risk, search }) => {
    const query = search.trim().toLowerCase();
    return cases.filter(
      (c) =>
        (status === 'all' || c.status === status) &&
        (risk === 'all' || riskLevel(c.riskScore) === risk) &&
        (!query || c.url.toLowerCase().includes(query)),
    );
  },
);

export const selectOpenCasesCount = createSelector(
  [selectAllCases],
  (cases) => cases.filter((c) => isOpenStatus(c.status)).length,
);
