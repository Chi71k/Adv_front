// Shown when a page crashes or its lazy chunk cannot be downloaded (e.g. no network).
// The menu stays on the screen, so the user can open another page.
import { Button, Card } from '@/shared/ui';

export function RouteErrorPage() {
  return (
    <Card title="This page could not be opened">
      <p role="alert" className="mb-3 text-sm">
        Check the connection and try again.
      </p>
      <Button onClick={() => window.location.reload()}>Reload the page</Button>
    </Card>
  );
}
