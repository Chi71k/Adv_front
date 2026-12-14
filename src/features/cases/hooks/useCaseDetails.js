import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  addCaseComment,
  assignCase,
  changeCaseStatus,
  fetchAnalysts,
  fetchCases,
} from '../model/casesSlice';
import {
  selectAnalysts,
  selectAnalystsById,
  selectCaseById,
  selectCaseMutation,
  selectCasesListState,
} from '../model/selectors';

/** One case + the actions an analyst can perform on it. */
export function useCaseDetails(id) {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchCases()); // no-op if already loaded (thunk condition)
    dispatch(fetchAnalysts());
  }, [dispatch]);

  return {
    caseItem: useSelector((state) => selectCaseById(state, id)),
    analysts: useSelector(selectAnalysts),
    analystsById: useSelector(selectAnalystsById),
    list: useSelector(selectCasesListState),
    mutation: useSelector(selectCaseMutation),
    retry: useCallback(() => dispatch(fetchCases()), [dispatch]),
    changeStatus: useCallback(
      (status) => dispatch(changeCaseStatus({ id, status })),
      [dispatch, id],
    ),
    assign: useCallback(
      (assigneeId) => dispatch(assignCase({ id, assigneeId: assigneeId || null })),
      [dispatch, id],
    ),
    addComment: useCallback(
      (text) => dispatch(addCaseComment({ id, text })).unwrap(),
      [dispatch, id],
    ),
  };
}
