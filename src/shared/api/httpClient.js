// Single axios instance factory for the whole app.
// It is created once in the composition root (app/api.js) and INJECTED into feature API modules,
// so features never create their own HTTP clients and never know the base URL.
import axios from 'axios';
import { tokenStorage } from '../lib/storage';

/** Converts any axios error into a plain, serializable { message, status } object. */
export function normalizeError(error) {
  if (error.response) {
    return {
      message: error.response.data?.message || `Request failed (${error.response.status})`,
      status: error.response.status,
    };
  }
  if (error.request)
    return { message: 'Server is unreachable. Is the mock API running?', status: 0 };
  return { message: error.message || 'Unexpected error', status: null };
}

export function createHttpClient({ baseURL } = {}) {
  const http = axios.create({ baseURL, timeout: 10000 });

  // Request interceptor: attach the auth token to every call.
  http.interceptors.request.use((config) => {
    const token = tokenStorage.get();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  // Response interceptor: unwrap data, normalize errors in ONE place.
  http.interceptors.response.use(
    (response) => response.data,
    (error) => Promise.reject(normalizeError(error)),
  );

  return http;
}
