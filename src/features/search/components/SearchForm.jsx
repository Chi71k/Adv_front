import PropTypes from 'prop-types';
import { Button, SelectField, TextField } from '@/shared/ui';

const options = (allLabel, values) => [
  { value: 'all', label: allLabel },
  ...values.map((value) => ({ value, label: value })),
];

export function SearchForm({
  text,
  onTextChange,
  filters,
  verdicts,
  categories,
  onFilterChange,
  onReset,
}) {
  return (
    <div className="mb-4 grid items-end gap-3 sm:grid-cols-[2fr_1fr_1fr_auto]">
      <TextField
        label="Search URL"
        type="search"
        placeholder="e.g. kaspi"
        value={text}
        onChange={(e) => onTextChange(e.target.value)}
      />
      <SelectField
        label="Verdict"
        options={options('All verdicts', verdicts)}
        value={filters.verdict}
        onChange={(e) => onFilterChange({ verdict: e.target.value })}
      />
      <SelectField
        label="Category"
        options={options('All categories', categories)}
        value={filters.category}
        onChange={(e) => onFilterChange({ category: e.target.value })}
      />
      <Button variant="secondary" onClick={onReset}>
        Reset
      </Button>
    </div>
  );
}

SearchForm.propTypes = {
  text: PropTypes.string.isRequired,
  onTextChange: PropTypes.func.isRequired,
  filters: PropTypes.shape({ verdict: PropTypes.string, category: PropTypes.string }).isRequired,
  verdicts: PropTypes.arrayOf(PropTypes.string).isRequired,
  categories: PropTypes.arrayOf(PropTypes.string).isRequired,
  onFilterChange: PropTypes.func.isRequired,
  onReset: PropTypes.func.isRequired,
};
