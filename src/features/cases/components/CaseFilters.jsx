import PropTypes from 'prop-types';
import { SelectField, TextField } from '@/shared/ui';
import { CASE_STATUS_LABELS } from '@/shared/lib/constants';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  ...Object.entries(CASE_STATUS_LABELS).map(([value, label]) => ({ value, label })),
];
const RISK_OPTIONS = [
  { value: 'all', label: 'All risk levels' },
  { value: 'fraudulent', label: 'Fraudulent' },
  { value: 'suspicious', label: 'Suspicious' },
  { value: 'safe', label: 'Safe' },
];

export function CaseFilters({ status, risk, searchInput, onSearchInputChange, onFilterChange }) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <TextField
        label="Search URL"
        type="search"
        placeholder="e.g. kaspi"
        value={searchInput}
        onChange={(e) => onSearchInputChange(e.target.value)}
      />
      <SelectField
        label="Status"
        options={STATUS_OPTIONS}
        value={status}
        onChange={(e) => onFilterChange({ status: e.target.value })}
      />
      <SelectField
        label="Risk level"
        options={RISK_OPTIONS}
        value={risk}
        onChange={(e) => onFilterChange({ risk: e.target.value })}
      />
    </div>
  );
}

CaseFilters.propTypes = {
  status: PropTypes.string.isRequired,
  risk: PropTypes.string.isRequired,
  searchInput: PropTypes.string.isRequired,
  onSearchInputChange: PropTypes.func.isRequired,
  onFilterChange: PropTypes.func.isRequired,
};
