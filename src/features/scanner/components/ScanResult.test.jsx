import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ScanResult } from './ScanResult';

// Presenter test: no store, no API - just props in, markup out.
const scan = {
  url: 'https://halyk-bonus-verify.xyz/account',
  riskScore: 0.85,
  label: 'fraudulent',
  features: [
    { key: 'suspiciousTld', label: 'Suspicious TLD (.xyz)', triggered: true, contribution: 0.2 },
    { key: 'noHttps', label: 'No HTTPS', triggered: false, contribution: 0 },
  ],
};

describe('<ScanResult />', () => {
  it('shows score, label and feature contributions', () => {
    render(<ScanResult scan={scan} />);
    expect(screen.getByText('fraudulent')).toBeInTheDocument();
    expect(screen.getByRole('meter', { name: 'Risk score' })).toHaveAttribute(
      'aria-valuenow',
      '0.85',
    );
    expect(screen.getByText('+0.20')).toBeInTheDocument();
    expect(screen.getByText(/Mock scoring heuristic/)).toBeInTheDocument();
  });
});
