import { useAuth } from '../hooks/useAuth';
import { UserMenuView } from '../components/UserMenuView';

export function UserMenuContainer() {
  const { user, logout } = useAuth();
  if (!user) return null;
  return <UserMenuView name={user.name} role={user.role} onLogout={logout} />;
}
