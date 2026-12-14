import PropTypes from 'prop-types';
import { Button, SelectField } from '@/shared/ui';
import { CASE_STATUS_LABELS } from '@/shared/lib/constants';
import { analystShape } from './propTypes';

/** Presenter: buttons for the allowed next statuses + assignee selector. */
export function CaseActions({
  nextStatuses,
  onChangeStatus,
  analysts,
  assigneeId,
  onAssign,
  busy,
}) {
  const assigneeOptions = [
    { value: '', label: 'Unassigned' },
    ...analysts.map((a) => ({ value: a.id, label: a.name })),
  ];
  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="mb-2 text-sm font-medium">Move to</p>
        {nextStatuses.length === 0 ? (
          <p className="text-sm text-slate-500">Final status, no further transitions.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {nextStatuses.map((status) => (
              <Button
                key={status}
                variant={status === 'confirmed_fraud' ? 'danger' : 'secondary'}
                size="sm"
                disabled={busy}
                onClick={() => onChangeStatus(status)}
              >
                {CASE_STATUS_LABELS[status]}
              </Button>
            ))}
          </div>
        )}
      </div>
      <SelectField
        label="Assigned analyst"
        options={assigneeOptions}
        value={assigneeId ?? ''}
        disabled={busy}
        onChange={(e) => onAssign(e.target.value)}
      />
    </div>
  );
}

CaseActions.propTypes = {
  nextStatuses: PropTypes.arrayOf(PropTypes.string).isRequired,
  onChangeStatus: PropTypes.func.isRequired,
  analysts: PropTypes.arrayOf(analystShape).isRequired,
  assigneeId: PropTypes.string,
  onAssign: PropTypes.func.isRequired,
  busy: PropTypes.bool,
};
