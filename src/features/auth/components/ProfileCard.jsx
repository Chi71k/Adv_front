import PropTypes from 'prop-types';
import { Badge, Card } from '@/shared/ui';
import { formatDate } from '@/shared/lib/format';

const ROLE_TONE = { admin: 'blue', analyst: 'gray' };

export function ProfileCard({ user }) {
  const rows = [
    ['Name', user.name],
    ['Email', user.email],
    [
      'Role',
      <Badge key="role" tone={ROLE_TONE[user.role]}>
        {user.role}
      </Badge>,
    ],
    ['Registered', formatDate(user.createdAt)],
  ];
  return (
    <Card title="Profile" className="max-w-md">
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
    role: PropTypes.oneOf(['analyst', 'admin']).isRequired,
    createdAt: PropTypes.string,
  }).isRequired,
};
