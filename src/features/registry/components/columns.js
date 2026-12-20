// UI configuration of the registry grid: columns (header, sorting, widths) and badge colors.
export const COLUMNS = [
  { key: 'url', label: 'URL', sortable: true, width: 'w-[30%]' },
  { key: 'riskScore', label: 'Risk', sortable: true, width: 'w-[11%]' },
  { key: 'verdict', label: 'Verdict', sortable: true, width: 'w-[10%]' },
  { key: 'category', label: 'Category', sortable: true, width: 'w-[10%]' },
  { key: 'country', label: 'Country', sortable: true, width: 'w-[7%]' },
  { key: 'ssl', label: 'SSL', sortable: true, width: 'w-[9%]' },
  { key: 'domainAgeDays', label: 'Domain age', sortable: true, width: 'w-[9%]' },
  { key: 'lastScanned', label: 'Last scanned', sortable: true, width: 'w-[11%]' },
];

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
