// Thin wrappers around localStorage; safe when storage is unavailable or JSON is broken.
const PREFIX = 'fraudshield:';

export function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeJson(key, value) {
  try {
    if (value === undefined || value === null) window.localStorage.removeItem(PREFIX + key);
    else window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // storage may be full or disabled - the app still works without persistence
  }
}

export const tokenStorage = {
  get: () => readJson('token', null),
  set: (token) => writeJson('token', token),
  clear: () => writeJson('token', null),
};
