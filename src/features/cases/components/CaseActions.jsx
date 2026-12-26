import PropTypes from 'prop-types';
import { Button, SelectField } from '@/shared/ui';
import { CASE_STATUS_LABELS } from '@/shared/lib/constants';
import { analystShape } from './propTypes';

/** Presenter: buttons for the allowed next statuses + assignee selector. */
export function CaseActions({
  nextStatuses,
  needsManager,
  onChangeStatus,
  analysts,
  assigneeId,
  canAssign,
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
          <p className="text-sm text-slate-500">
            {needsManager
              ? 'Waiting for a manager: only a manager or administrator can close the case.'
              : 'Final status, no further transitions.'}
          </p>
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
        disabled={busy || !canAssign}
        onChange={(e) => onAssign(e.target.value)}
      />
      {!canAssign && <p className="text-xs text-slate-500">Cases are assigned by a manager.</p>}
    </div>
  );
}

CaseActions.propTypes = {
  nextStatuses: PropTypes.arrayOf(PropTypes.string).isRequired,
  needsManager: PropTypes.bool,
  onChangeStatus: PropTypes.func.isRequired,
  analysts: PropTypes.arrayOf(analystShape).isRequired,
  assigneeId: PropTypes.string,
  canAssign: PropTypes.bool,
  onAssign: PropTypes.func.isRequired,
  busy: PropTypes.bool,
};
