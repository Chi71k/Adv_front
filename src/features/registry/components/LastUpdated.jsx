import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { isTickerPaused } from '@/shared/lib/perf';

/**
 * "Updated N s ago" label.
 * OPTIMIZATION (state colocation): the 1-second timer state lives HERE, in a leaf component,
 * instead of in RegistryPage. A tick now re-renders one <span>, not the page with 5000 rows.
 */
export function LastUpdated({ since }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => {
      if (!isTickerPaused()) setNow(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);
  const seconds = since ? Math.max(0, Math.round((now - Date.parse(since)) / 1000)) : 0;
  return <span className="text-xs text-slate-500">Updated {seconds}s ago</span>;
}

LastUpdated.propTypes = { since: PropTypes.string };
