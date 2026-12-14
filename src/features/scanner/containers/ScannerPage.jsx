import { ScanContainer } from './ScanContainer';
import { ScanHistoryContainer } from './ScanHistoryContainer';

export default function ScannerPage() {
  return (
    <div className="flex flex-col gap-6">
      <ScanContainer />
      <ScanHistoryContainer />
    </div>
  );
}
