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
export const selectAnalysts = (state) => state.cases.analysts;
export const selectAnalystsRequest = (state) => state.cases.analystsRequest;

export const selectAnalystsById = createSelector([selectAnalysts], (analysts) =>
  Object.fromEntries(analysts.map((a) => [a.id, a])),
);

// Filtering is DERIVED data: computed from cases (Redux) + filters (URL), never stored separately.
export const selectFilteredCases = createSelector(
  [selectAllCases, (_state, filters) => filters],
  (cases, { status, risk, assignee, q }) => {
    const query = q.trim().toLowerCase();
    return cases.filter(
      (c) =>
        (status === 'all' || c.status === status) &&
        (risk === 'all' || riskLevel(c.riskScore) === risk) &&
        (assignee === 'all' || (c.assigneeId ?? 'none') === assignee) &&
        (!query || c.url.toLowerCase().includes(query)),
    );
  },
);

/** Workload per person: [{ id, name, open, closed }], people without cases included. */
export const selectWorkload = createSelector([selectAllCases, selectAnalysts], (cases, analysts) =>
  [...analysts, { id: 'none', name: 'Unassigned' }].map(({ id, name }) => {
    const own = cases.filter((c) => (c.assigneeId ?? 'none') === id);
    const open = own.filter((c) => isOpenStatus(c.status)).length;
    return { id, name, open, closed: own.length - open };
  }),
);

export const selectOpenCasesCount = createSelector(
  [selectAllCases],
  (cases) => cases.filter((c) => isOpenStatus(c.status)).length,
);
