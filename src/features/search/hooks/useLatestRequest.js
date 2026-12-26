import { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';

/**
 * Sends thunk(arg) every time `arg` changes and cancels the previous request.
 * This is what switchMap() does in RxJS: only the latest request matters.
 * Returns retry().
 */
export function useLatestRequest(thunk, arg) {
  const dispatch = useDispatch();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const request = dispatch(thunk(arg));
    return () => request.abort(); // runs before the next request and when the page is closed
  }, [dispatch, thunk, arg, attempt]);

  return useCallback(() => setAttempt((n) => n + 1), []);
}
