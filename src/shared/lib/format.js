const dateFormatter = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' });
const dateTimeFormatter = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export const formatDate = (iso) => (iso ? dateFormatter.format(new Date(iso)) : '—');
export const formatDateTime = (iso) => (iso ? dateTimeFormatter.format(new Date(iso)) : '—');
export const formatPercent = (value, digits = 0) => `${(value * 100).toFixed(digits)}%`;
export const formatScore = (value) => Number(value).toFixed(2);
