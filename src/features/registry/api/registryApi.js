// Data access for the URL Registry. The http client is injected (see app/api.js).
export function createRegistryApi(http) {
  return {
    fetchRegistry: () => http.get('/registry'),
  };
}
