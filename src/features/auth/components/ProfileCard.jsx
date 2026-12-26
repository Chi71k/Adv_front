import PropTypes from 'prop-types';
import { Badge, Card } from '@/shared/ui';
import { formatDate } from '@/shared/lib/format';
import { PERMISSION_LABELS, ROLE_LABELS, ROLE_PERMISSIONS } from '@/shared/lib/permissions';

const ROLE_TONE = { admin: 'blue', manager: 'amber', analyst: 'gray' };

export function ProfileCard({ user }) {
  const rows = [
    ['Name', user.name],
    ['Email', user.email],
    [
      'Role',
      <Badge key="role" tone={ROLE_TONE[user.role]}>
        {ROLE_LABELS[user.role] ?? user.role}
      </Badge>,
    ],
    ['Registered', formatDate(user.createdAt)],
    [
      'I can',
      <ul key="permissions" className="list-inside list-disc">
        {(ROLE_PERMISSIONS[user.role] ?? []).map((permission) => (
          <li key={permission}>{PERMISSION_LABELS[permission]}</li>
        ))}
      </ul>,
    ],
  ];
  return (
    <Card title="Profile" className="max-w-xl">
      <dl className="grid grid-cols-[8rem_1fr] gap-y-2 text-sm">
        {rows.map(([term, value]) => (
          <div key={term} className="contents">
            <dt className="text-slate-500">{term}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

ProfileCard.propTypes = {
  user: PropTypes.shape({
    name: PropTypes.string.isRequired,
    email: PropTypes.string.isRequired,
    role: PropTypes.string.isRequired,
    createdAt: PropTypes.string,
  }).isRequired,
};
