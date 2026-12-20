// Loads the registry once and exposes data + request status to the page.
import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchRegistry } from '../model/registrySlice';
import {
  selectRegistryError,
  selectRegistryItems,
  selectRegistryLoadedAt,
  selectRegistryStatus,
} from '../model/selectors';

export function useRegistry() {
  const dispatch = useDispatch();
  const records = useSelector(selectRegistryItems);
  const status = useSelector(selectRegistryStatus);
  const error = useSelector(selectRegistryError);
  const loadedAt = useSelector(selectRegistryLoadedAt);

  useEffect(() => {
    dispatch(fetchRegistry());
  }, [dispatch]);

  const retry = useCallback(() => dispatch(fetchRegistry()), [dispatch]);
  return { records, status, error, loadedAt, retry };
}
