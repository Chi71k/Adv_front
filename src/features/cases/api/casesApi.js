// Data access for case management. Only HTTP calls; the http client is injected.
export function createCasesApi(http) {
  return {
    fetchCases: () => http.get('/cases', { params: { _sort: 'createdAt', _order: 'desc' } }),
    createCase: (data) => http.post('/cases', data),
    updateCase: (id, changes) => http.patch(`/cases/${id}`, changes),
    addComment: (id, text) => http.post(`/cases/${id}/comments`, { text }),
    fetchAnalysts: () => http.get('/auth/users'),
  };
}
