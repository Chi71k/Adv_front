// /settings/appearance: UI preferences, available to every user (ThemeContext, not Redux).
import { Card } from '@/shared/ui';
import { useTheme } from '@/shared/context/ThemeContext';
import { ChoiceGroup } from '../components/ChoiceGroup';

const THEME_OPTIONS = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];
const DENSITY_OPTIONS = [
  { value: 'comfortable', label: 'Comfortable' },
  { value: 'compact', label: 'Compact' },
];

export default function AppearancePage() {
  const { theme, density, setTheme, setDensity } = useTheme();
  return (
    <Card title="Appearance">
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
  );
}
