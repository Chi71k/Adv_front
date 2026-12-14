import { useEffect, useState } from 'react';
import { readJson, writeJson } from '../lib/storage';

/** useState that is persisted in localStorage under a prefixed key. */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => readJson(key, initialValue));
  useEffect(() => writeJson(key, value), [key, value]);
  return [value, setValue];
}
