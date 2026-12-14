// One page, two state mechanisms on purpose:
// - risk threshold -> Redux (business rule, read by app/listeners.js)
// - theme / density -> ThemeContext (UI only)
import { Button, Card } from '@/shared/ui';
import { useTheme } from '@/shared/context/ThemeContext';
import { useSettings } from '../hooks/useSettings';
import { ThresholdSlider } from '../components/ThresholdSlider';
import { ChoiceGroup } from '../components/ChoiceGroup';

const THEME_OPTIONS = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];
const DENSITY_OPTIONS = [
  { value: 'comfortable', label: 'Comfortable' },
  { value: 'compact', label: 'Compact' },
];

export default function SettingsPage() {
  const { riskThreshold, setRiskThreshold, reset } = useSettings();
  const { theme, density, setTheme, setDensity } = useTheme();

  return (
    <div className="flex flex-col gap-6">
      <Card
        title="Detection (Redux)"
        actions={
          <Button variant="ghost" size="sm" onClick={reset}>
            Reset to default
          </Button>
        }
      >
        <ThresholdSlider value={riskThreshold} onChange={setRiskThreshold} />
      </Card>
      <Card title="Appearance (Context API)">
        <div className="flex flex-col gap-4">
          <ChoiceGroup
            legend="Theme"
            name="theme"
            options={THEME_OPTIONS}
            value={theme}
            onChange={setTheme}
          />
          <ChoiceGroup
            legend="Density"
            name="density"
            options={DENSITY_OPTIONS}
            value={density}
            onChange={setDensity}
          />
        </div>
      </Card>
    </div>
  );
}
