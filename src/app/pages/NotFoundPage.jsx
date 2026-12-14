import { Link } from 'react-router-dom';
import { Card } from '@/shared/ui';

export function NotFoundPage() {
  return (
    <Card title="Page not found">
      <Link to="/" className="text-indigo-600 hover:underline">
        Back to dashboard
      </Link>
    </Card>
  );
}
