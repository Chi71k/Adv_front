// The table is built from the same config that the guards use, so it can never be outdated.
import { Card } from '@/shared/ui';
import { AccessMatrix } from '../components/AccessMatrix';

export default function AccessPage() {
  return (
    <Card title="Who can do what">
      <AccessMatrix />
    </Card>
  );
}
