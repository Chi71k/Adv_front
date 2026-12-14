import PropTypes from 'prop-types';
import { formatScore } from '@/shared/lib/format';

export function ThresholdSlider({ value, onChange }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="risk-threshold" className="text-sm font-medium">
        Auto-create a case when risk score ≥ <span className="font-mono">{formatScore(value)}</span>
      </label>
      <input
        id="risk-threshold"
        type="range"
        min="0"
        max="1"
        step="0.05"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full max-w-md accent-indigo-600"
      />
      <p className="text-xs text-slate-500">
        Lower value = more cases (higher recall), higher value = fewer false positives.
      </p>
    </div>
  );
}

ThresholdSlider.propTypes = {
  value: PropTypes.number.isRequired,
  onChange: PropTypes.func.isRequired,
};
