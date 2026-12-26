import PropTypes from 'prop-types';
import { SelectField, TextField } from '@/shared/ui';
import { CASE_STATUS_LABELS } from '@/shared/lib/constants';
import { analystShape } from './propTypes';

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

export function CaseFilters({
  filters,
  analysts,
  searchInput,
  onSearchInputChange,
  onFilterChange,
}) {
  const assigneeOptions = [
    { value: 'all', label: 'Everyone' },
    { value: 'none', label: 'Unassigned' },
    ...analysts.map((a) => ({ value: a.id, label: a.name })),
  ];
  return (
    <div className="grid gap-3 sm:grid-cols-4">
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
        value={filters.status}
        onChange={(e) => onFilterChange({ status: e.target.value })}
      />
      <SelectField
        label="Risk level"
        options={RISK_OPTIONS}
        value={filters.risk}
        onChange={(e) => onFilterChange({ risk: e.target.value })}
      />
      <SelectField
        label="Assignee"
        options={assigneeOptions}
        value={filters.assignee}
        onChange={(e) => onFilterChange({ assignee: e.target.value })}
      />
    </div>
  );
}

CaseFilters.propTypes = {
  filters: PropTypes.shape({
    status: PropTypes.string.isRequired,
    risk: PropTypes.string.isRequired,
    assignee: PropTypes.string.isRequired,
  }).isRequired,
  analysts: PropTypes.arrayOf(analystShape).isRequired,
  searchInput: PropTypes.string.isRequired,
  onSearchInputChange: PropTypes.func.isRequired,
  onFilterChange: PropTypes.func.isRequired,
};
