import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { riskThresholdChanged, selectRiskThreshold, settingsReset } from '../model/settingsSlice';

export function useSettings() {
  const dispatch = useDispatch();
  return {
    riskThreshold: useSelector(selectRiskThreshold),
    setRiskThreshold: useCallback((value) => dispatch(riskThresholdChanged(value)), [dispatch]),
    reset: useCallback(() => dispatch(settingsReset()), [dispatch]),
  };
}
