// UI configuration of the registry grid: columns (header, sorting, widths) and badge colors.
// Widths are flex classes: the grid is built from <div>s (virtualized rows cannot be <tr>s
// inside a normal <table>), so header and rows share these classes to stay aligned.
export const COLUMNS = [
  { key: 'url', label: 'URL', sortable: true, width: 'min-w-0 flex-1' },
  { key: 'riskScore', label: 'Risk', sortable: true, width: 'w-[11%] shrink-0' },
  { key: 'verdict', label: 'Verdict', sortable: true, width: 'w-[10%] shrink-0' },
  { key: 'category', label: 'Category', sortable: true, width: 'w-[10%] shrink-0' },
  { key: 'country', label: 'Country', sortable: true, width: 'w-[7%] shrink-0' },
  { key: 'ssl', label: 'SSL', sortable: true, width: 'w-[9%] shrink-0' },
  { key: 'domainAgeDays', label: 'Domain age', sortable: true, width: 'w-[9%] shrink-0' },
  { key: 'lastScanned', label: 'Last scanned', sortable: true, width: 'w-[11%] shrink-0' },
];

export const ROW_HEIGHT = 40; // px, fixed: react-window computes positions without measuring
export const GRID_MAX_HEIGHT = 640;

export const VERDICT_TONE = Object.freeze({
  safe: 'green',
  suspicious: 'amber',
  fraudulent: 'red',
});
export const SSL_TONE = Object.freeze({
  valid: 'green',
  'self-signed': 'amber',
  expired: 'amber',
  none: 'red',
});
