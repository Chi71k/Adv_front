// Container: connects the LoginForm presenter to state (useAuth) and routing.
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Card } from '@/shared/ui';
import { ASYNC_STATUS } from '@/shared/lib/constants';
import { useAuth } from '../hooks/useAuth';
import { LoginForm } from '../components/LoginForm';

export default function LoginContainer() {
  const { login, status, error, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/';

  if (isAuthenticated) return <Navigate to={redirectTo} replace />;

  const handleSubmit = async (credentials) => {
    try {
      await login(credentials);
      navigate(redirectTo, { replace: true });
    } catch {
      // error message is already in the store and rendered by the form
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card title="Sign in to FraudShield" className="w-full max-w-sm">
        <LoginForm
          onSubmit={handleSubmit}
          isLoading={status === ASYNC_STATUS.LOADING}
          error={error}
        />
        <p className="mt-4 text-xs text-slate-500">
          Demo: analyst@fraudshield.kz / analyst123 · admin@fraudshield.kz / admin123
        </p>
      </Card>
    </div>
  );
}
