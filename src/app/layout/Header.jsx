// The header is part of app/ because it composes widgets of several features
// (notification bell, user menu), so features never render each other's widgets.
import { Link } from 'react-router-dom';
import { useTheme } from '@/shared/context/ThemeContext';
import { Button } from '@/shared/ui';
import { UserMenu } from '@/features/auth';
import { NotificationBell } from '@/features/notifications';

export function Header() {
  const { theme, toggleTheme } = useTheme();
  return (
    <header className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 dark:border-slate-800 dark:bg-slate-900">
      <Link to="/" className="flex items-center gap-2 font-semibold">
        <img src="/shield.svg" alt="" className="h-6 w-6" />
        FraudShield
      </Link>
      <div className="flex items-center gap-2">
        <NotificationBell />
        <UserMenu />
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
        >
          {theme === 'dark' ? '☀' : '☾'}
        </Button>
      </div>
    </header>
  );
}
