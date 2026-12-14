// Data access for the scanner.
// Mock scoring heuristic. In the full system /scan is served by the Python ML service (thesis):
// only the server behind this URL changes, this file and the UI stay the same.
export function createScannerApi(http) {
  return {
    scanUrl: (url) => http.post('/scan', { url }),
    fetchScans: () => http.get('/scans', { params: { _sort: 'createdAt', _order: 'desc' } }),
  };
}
