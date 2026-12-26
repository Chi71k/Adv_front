// `signal` lets the caller cancel the HTTP request (AbortController).
export function createSearchApi(http) {
  return {
    search: (params, signal) => http.get('/registry/search', { params, signal }),
    fetchRecord: (id, signal) => http.get(`/registry/${encodeURIComponent(id)}`, { signal }),
  };
}
