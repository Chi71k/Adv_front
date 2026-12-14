// Container: loads data via useDashboardData and passes chart-ready props to presenters.
import { Card, ErrorState, Spinner } from '@/shared/ui';
import { useAsyncStatus } from '@/shared/hooks';
import { useTheme } from '@/shared/context/ThemeContext';
import { useDashboardData } from '../hooks/useDashboardData';
import { CHART_THEME } from '../components/chartTheme';
import { KpiCards } from '../components/KpiCards';
import { DetectionsChart } from '../components/DetectionsChart';
import { SimpleBarChart } from '../components/SimpleBarChart';
import { CaseStatusChart } from '../components/CaseStatusChart';

export default function DashboardPage() {
  const { status, error, retry, kpis, detections, histogram, tlds, caseStatuses } =
    useDashboardData();
  const { isLoading, isError } = useAsyncStatus(status);
  const chartTheme = CHART_THEME[useTheme().theme];

  if (isError) return <ErrorState message={error} onRetry={retry} />;
  if (isLoading) return <Spinner label="Loading analytics…" />;

  return (
    <div className="flex flex-col gap-6">
      <KpiCards kpis={kpis} />
      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="Detections per day (last 14 days)">
          <DetectionsChart data={detections} theme={chartTheme} />
        </Card>
        <Card title="Risk score distribution">
          <SimpleBarChart
            data={histogram}
            categoryKey="range"
            valueKey="count"
            valueName="Scans"
            theme={chartTheme}
          />
        </Card>
        <Card title="Top TLDs among risky URLs">
          <SimpleBarChart
            data={tlds}
            categoryKey="tld"
            valueKey="count"
            valueName="Risky scans"
            theme={chartTheme}
            layout="vertical"
          />
        </Card>
        <Card title="Cases by status">
          <CaseStatusChart data={caseStatuses} theme={chartTheme} />
        </Card>
      </div>
    </div>
  );
}
