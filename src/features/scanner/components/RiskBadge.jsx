import PropTypes from 'prop-types';
import { Badge } from '@/shared/ui';
import { RISK_TONE } from '@/shared/lib/risk';

export function RiskBadge({ label }) {
  return <Badge tone={RISK_TONE[label]}>{label}</Badge>;
}

RiskBadge.propTypes = { label: PropTypes.oneOf(['safe', 'suspicious', 'fraudulent']).isRequired };
