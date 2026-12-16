import { useState, type FormEvent } from 'react';
import { ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { Badge, Button, Input } from '@/components/ui';
import { ApiClientError } from '@/services/api/api-client';
import { useLogin } from '../hooks/useAuth';

interface LoginFormErrors {
  email?: string;
  password?: string;
}

/**
 * Credential-only login screen (no public self-registration per HU-07).
 */
export function LoginPage() {
  const loginMutation = useLogin();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<LoginFormErrors>({});

  const validate = (): boolean => {
    const nextErrors: LoginFormErrors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      nextErrors.email = 'Ingresa tu correo electrónico.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Ingresa un correo electrónico válido.';
    }

    if (!password) {
      nextErrors.password = 'Ingresa tu contraseña.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validate()) return;

    loginMutation.mutate({
      email: email.trim().toLowerCase(),
      password,
    });
  };

  const serverError =
    loginMutation.error instanceof ApiClientError
      ? loginMutation.error.message
      : loginMutation.error
        ? 'No fue posible iniciar sesión. Intenta nuevamente.'
        : null;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Badge variant="primary" className="uppercase tracking-wider">
          Bienvenido de nuevo
        </Badge>
        <h2 className="text-2xl font-bold tracking-tight text-fg">
          ¡Qué bueno tenerte de vuelta!
        </h2>
        <p className="text-sm text-fg-muted">
          Inicia sesión con tus credenciales asignadas para acceder a tu comunidad.
        </p>
      </div>

      {serverError ? (
        <div
          role="alert"
          className="rounded-xl border border-status-danger/30 bg-status-danger-soft px-4 py-3 text-sm font-medium text-status-danger"
        >
          {serverError}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          type="email"
          label="Correo electrónico"
          placeholder="nombre@correo.com"
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
          }}
          error={errors.email}
          leftIcon={<Mail className="h-4 w-4" />}
        />

        <Input
          type={showPassword ? 'text' : 'password'}
          label="Contraseña"
          placeholder="Ingresa tu contraseña"
          autoComplete="current-password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
          }}
          error={errors.password}
          leftIcon={<Lock className="h-4 w-4" />}
          rightElement={
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              className="rounded-lg p-1 text-fg-muted transition hover:bg-muted hover:text-fg"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          }
        />

        <Button
          type="submit"
          size="lg"
          isLoading={loginMutation.isPending}
          rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
          className="w-full"
        >
          Iniciar sesión
        </Button>
      </form>

      <div className="border-t border-subtle pt-5 text-center">
        <p className="text-xs text-fg-muted">
          ¿No tienes acceso o olvidaste tu contraseña? Solicita tus credenciales a{' '}
          <span className="font-semibold text-fg-secondary">Administración</span> o a tu{' '}
          <span className="font-semibold text-fg-secondary">Team Leader</span>.
        </p>
      </div>
    </div>
  );
}
