import { ASYNC_STATUS } from '../lib/constants';

/** Turns the unified slice status string into booleans for the UI. */
export function useAsyncStatus(status) {
  return {
    isIdle: status === ASYNC_STATUS.IDLE,
    isLoading: status === ASYNC_STATUS.LOADING,
    isSuccess: status === ASYNC_STATUS.SUCCEEDED,
    isError: status === ASYNC_STATUS.FAILED,
  };
}
