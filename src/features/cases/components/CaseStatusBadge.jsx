import PropTypes from 'prop-types';
import { Badge } from '@/shared/ui';
import { CASE_STATUS_LABELS } from '@/shared/lib/constants';

const TONE = { new: 'blue', in_review: 'amber', confirmed_fraud: 'red', false_positive: 'green' };

export function CaseStatusBadge({ status }) {
  return <Badge tone={TONE[status]}>{CASE_STATUS_LABELS[status]}</Badge>;
}

CaseStatusBadge.propTypes = { status: PropTypes.oneOf(Object.keys(TONE)).isRequired };
