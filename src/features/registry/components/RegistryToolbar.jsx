import { memo } from 'react';
import PropTypes from 'prop-types';
import { SelectField, TextField } from '@/shared/ui';
import { filtersShape } from './propTypes';

const withAll = (label, values) => [
  { value: 'all', label },
  ...values.map((v) => ({ value: v, label: v })),
];

/** Search + filters of the registry grid (presentational). */
function RegistryToolbarComponent({ filters, categories, countries, onChange, onReset }) {
  return (
    <div className="grid items-end gap-3 md:grid-cols-6">
      <TextField
        className="md:col-span-2"
        label="Search URL or registrar"
        type="search"
        placeholder="e.g. kaspi"
        value={filters.search}
        onChange={(e) => onChange({ search: e.target.value })}
      />
      <SelectField
        label="Verdict"
        options={withAll('All verdicts', ['fraudulent', 'suspicious', 'safe'])}
        value={filters.verdict}
        onChange={(e) => onChange({ verdict: e.target.value })}
      />
      <SelectField
        label="Category"
        options={withAll('All categories', categories)}
        value={filters.category}
        onChange={(e) => onChange({ category: e.target.value })}
      />
      <SelectField
        label="Country"
        options={withAll('All countries', countries)}
        value={filters.country}
        onChange={(e) => onChange({ country: e.target.value })}
      />
      <div className="flex flex-col gap-1">
        <label
          htmlFor="registry-min-risk"
          className="text-sm font-medium text-slate-700 dark:text-slate-300"
        >
          Min risk: {filters.minRisk.toFixed(2)}
        </label>
        <div className="flex items-center gap-2">
          <input
            id="registry-min-risk"
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={filters.minRisk}
            onChange={(e) => onChange({ minRisk: Number(e.target.value) })}
            className="flex-1 accent-indigo-600"
          />
          <button
            type="button"
            onClick={onReset}
            className="text-xs text-indigo-600 hover:underline"
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}

RegistryToolbarComponent.propTypes = {
  filters: filtersShape.isRequired,
  categories: PropTypes.arrayOf(PropTypes.string).isRequired,
  countries: PropTypes.arrayOf(PropTypes.string).isRequired,
  onChange: PropTypes.func.isRequired,
  onReset: PropTypes.func.isRequired,
};

// OPTIMIZATION (React.memo): the toolbar re-renders only when its props change.
export const RegistryToolbar = memo(RegistryToolbarComponent);
