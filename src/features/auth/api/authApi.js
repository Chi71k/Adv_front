// Data-access layer of the auth feature: ONLY HTTP calls, no state, no UI.
// The http client is injected (factory), so the feature never imports axios or a base URL.
export function createAuthApi(http) {
  return {
    login: (credentials) => http.post('/auth/login', credentials),
    fetchMe: () => http.get('/auth/me'),
  };
}
