import { useState, type FormEvent } from 'react';
import { CheckCircle2, Eye, EyeOff, Lock, LogOut, ShieldCheck } from 'lucide-react';
import { Badge, Button, Input } from '@/components/ui';
import { ApiClientError } from '@/services/api/api-client';
import { useAuthStore } from '@/store/auth.store';
import { useChangePassword, useLogout } from '../hooks/useAuth';

interface ChangePasswordErrors {
  currentPassword?: string;
  newPassword?: string;
  confirmPassword?: string;
}

/**
 * Mandatory provisional password change (and voluntary update) view per HU-07.
 */
export function ChangePasswordPage() {
  const user = useAuthStore((s) => s.user);
  const changePasswordMutation = useChangePassword();
  const logout = useLogout();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [errors, setErrors] = useState<ChangePasswordErrors>({});

  const isProvisional = Boolean(user?.mustChangePassword);

  const validate = (): boolean => {
    const nextErrors: ChangePasswordErrors = {};

    if (!currentPassword) {
      nextErrors.currentPassword = 'Ingresa tu contraseña actual.';
    }

    if (!newPassword) {
      nextErrors.newPassword = 'Ingresa una nueva contraseña.';
    } else if (newPassword.length < 8) {
      nextErrors.newPassword = 'Debe tener al menos 8 caracteres.';
    } else if (newPassword === currentPassword) {
      nextErrors.newPassword = 'La nueva contraseña debe ser diferente a la actual.';
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Confirma tu nueva contraseña.';
    } else if (confirmPassword !== newPassword) {
      nextErrors.confirmPassword = 'Las contraseñas no coinciden.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validate()) return;

    changePasswordMutation.mutate({
      currentPassword,
      newPassword,
    });
  };

  const serverError =
    changePasswordMutation.error instanceof ApiClientError
      ? changePasswordMutation.error.message
      : changePasswordMutation.error
        ? 'No pudimos actualizar tu contraseña. Intenta nuevamente.'
        : null;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Badge variant={isProvisional ? 'warning' : 'primary'} className="uppercase tracking-wider">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          {isProvisional ? 'Cambio obligatorio' : 'Seguridad de cuenta'}
        </Badge>
        <h2 className="text-2xl font-bold tracking-tight text-fg">
          Actualiza tu contraseña
        </h2>
        <p className="text-sm text-fg-muted">
          {isProvisional
            ? 'Por seguridad, debes reemplazar tu contraseña provisional antes de ingresar a la plataforma.'
            : 'Elige una contraseña segura de al menos 8 caracteres.'}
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
          type={showCurrent ? 'text' : 'password'}
          label="Contraseña actual"
          placeholder="Ingresa tu contraseña actual"
          autoComplete="current-password"
          value={currentPassword}
          onChange={(e) => {
            setCurrentPassword(e.target.value);
            if (errors.currentPassword) {
              setErrors((prev) => ({ ...prev, currentPassword: undefined }));
            }
          }}
          error={errors.currentPassword}
          leftIcon={<Lock className="h-4 w-4" />}
          rightElement={
            <button
              type="button"
              onClick={() => setShowCurrent((prev) => !prev)}
              aria-label={showCurrent ? 'Ocultar contraseña actual' : 'Mostrar contraseña actual'}
              className="rounded-lg p-1 text-fg-muted transition hover:bg-muted hover:text-fg"
            >
              {showCurrent ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          }
        />

        <Input
          type={showNew ? 'text' : 'password'}
          label="Nueva contraseña"
          placeholder="Mínimo 8 caracteres"
          autoComplete="new-password"
          hint="Usa una combinación de letras, números o símbolos."
          value={newPassword}
          onChange={(e) => {
            setNewPassword(e.target.value);
            if (errors.newPassword) {
              setErrors((prev) => ({ ...prev, newPassword: undefined }));
            }
          }}
          error={errors.newPassword}
          leftIcon={<Lock className="h-4 w-4" />}
          rightElement={
            <button
              type="button"
              onClick={() => setShowNew((prev) => !prev)}
              aria-label={showNew ? 'Ocultar nueva contraseña' : 'Mostrar nueva contraseña'}
              className="rounded-lg p-1 text-fg-muted transition hover:bg-muted hover:text-fg"
            >
              {showNew ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          }
        />

        <Input
          type={showNew ? 'text' : 'password'}
          label="Confirmar nueva contraseña"
          placeholder="Repite tu nueva contraseña"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value);
            if (errors.confirmPassword) {
              setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
            }
          }}
          error={errors.confirmPassword}
          leftIcon={<Lock className="h-4 w-4" />}
        />

        <Button
          type="submit"
          size="lg"
          isLoading={changePasswordMutation.isPending}
          rightIcon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
          className="w-full"
        >
          Guardar nueva contraseña
        </Button>
      </form>

      <div className="border-t border-subtle pt-4 text-center">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={logout}
          leftIcon={<LogOut className="h-4 w-4" aria-hidden="true" />}
        >
          Cerrar sesión
        </Button>
      </div>
    </div>
  );
}
