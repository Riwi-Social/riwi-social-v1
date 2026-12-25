import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Button, ErrorState, RiwiLogo, Skeleton } from '@/components/ui';
import { useAuthMe, useLogout } from '@/modules/auth/hooks/useAuth';
import type { Role } from '@/shared/types/api.types';
import { useAuthStore } from '@/store/auth.store';

interface ProtectedRouteProps {
  allowedRoles?: Role[];
}

/**
 * Guards private routes, hydrates /auth/me on reload, and enforces provisional password change.
 */
export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const location = useLocation();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const logout = useLogout();
  const { isError, refetch } = useAuthMe();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // Keep waiting until the user reaches the store: /auth/me can resolve one render before
  // `useAuthMe` copies it there, and redirecting in that gap breaks reloads and deep links.
  if (!user && !isError) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-app p-6">
        <RiwiLogo size="md" />
        <div className="w-full max-w-xs space-y-2.5">
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-3/4 mx-auto" />
        </div>
        <p className="text-xs text-fg-muted">Verificando sesión...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-app p-6">
        <div className="w-full max-w-md space-y-4">
          <ErrorState
            title="No pudimos validar tu sesión"
            description="Verifica tu conexión con el servidor o vuelve a iniciar sesión."
            onRetry={() => void refetch()}
          />
          <div className="text-center">
            <Button variant="ghost" size="sm" onClick={logout}>
              Volver a iniciar sesión
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (user.mustChangePassword && location.pathname !== '/change-password') {
    return <Navigate to="/change-password" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

/**
 * Redirects already-authenticated users away from /login.
 */
export function GuestRoute() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  useAuthMe();

  if (isAuthenticated && user) {
    return (
      <Navigate
        to={user.mustChangePassword ? '/change-password' : '/'}
        replace
      />
    );
  }

  return <Outlet />;
}
