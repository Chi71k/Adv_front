import { useEffect, useRef, useState } from 'react';
import { useNotifications } from '../hooks/useNotifications';
import { BellButton } from '../components/BellButton';
import { NotificationList } from '../components/NotificationList';

export function NotificationBell() {
  const { items, unreadCount, markRead, markAllRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  // Close the dropdown on outside click or Escape.
  useEffect(() => {
    if (!open) return undefined;
    const onClick = (e) => !rootRef.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const handleItemClick = (id) => {
    markRead(id);
    setOpen(false);
  };

  return (
    <div ref={rootRef} className="relative">
      <BellButton unreadCount={unreadCount} expanded={open} onClick={() => setOpen((v) => !v)} />
      {open && (
        <div className="absolute right-0 z-30 mt-2 rounded-md border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-900">
          <NotificationList
            items={items}
            onItemClick={handleItemClick}
            onMarkAllRead={markAllRead}
          />
        </div>
      )}
    </div>
  );
}
