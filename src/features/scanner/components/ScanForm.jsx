import { useState } from 'react';
import PropTypes from 'prop-types';
import { Button, TextField } from '@/shared/ui';

/**
 * Presenter: URL input. The validation rule is injected by the container (`validate`),
 * so the presenter stays independent of the domain model. Calls onScan(url) when valid.
 */
export function ScanForm({ onScan, validate, isLoading }) {
  const [url, setUrl] = useState('');
  const [error, setError] = useState(null);

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationError = validate(url);
    setError(validationError);
    if (!validationError) onScan(url.trim());
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 sm:flex-row sm:items-start"
      noValidate
    >
      <TextField
        label="URL to check"
        placeholder="https://example.com/login"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        error={error}
        className="flex-1"
      />
      <Button type="submit" disabled={isLoading} className="sm:mt-6">
        {isLoading ? 'Scanning…' : 'Scan'}
      </Button>
    </form>
  );
}

ScanForm.propTypes = {
  onScan: PropTypes.func.isRequired,
  /** (url) => error message or null */
  validate: PropTypes.func.isRequired,
  isLoading: PropTypes.bool,
};
