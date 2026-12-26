// /settings/detection: a business rule (Redux, read by app/listeners.js). Administrator only.
import { Button, Card } from '@/shared/ui';
import { useSettings } from '../hooks/useSettings';
import { ThresholdSlider } from '../components/ThresholdSlider';

export default function DetectionPage() {
  const { riskThreshold, setRiskThreshold, reset } = useSettings();
  return (
    <Card
      title="Detection"
      actions={
        <Button variant="ghost" size="sm" onClick={reset}>
          Reset to default
        </Button>
      }
    >
      <ThresholdSlider value={riskThreshold} onChange={setRiskThreshold} />
    </Card>
  );
}
