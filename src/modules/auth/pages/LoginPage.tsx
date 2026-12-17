import { useId, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, Check, Eye, EyeOff, Info, Lock, Mail } from 'lucide-react';
import { Badge, Button, Input } from '@/components/ui';
import { ApiClientError } from '@/services/api/api-client';
import { useLogin } from '../hooks/useAuth';

interface LoginFormErrors {
  email?: string;
  password?: string;
}

const REMEMBERED_EMAIL_KEY = 'riwi_remembered_email';

function getInitialRememberedEmail(): { email: string; remember: boolean } {
  try {
    const saved = localStorage.getItem(REMEMBERED_EMAIL_KEY);
    return saved ? { email: saved, remember: true } : { email: '', remember: false };
  } catch {
    return { email: '', remember: false };
  }
}

function validateEmail(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return 'Ingresa tu correo electrónico.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return 'Ingresa un correo electrónico en el formato nombre@correo.com.';
  }
  return undefined;
}

function validatePassword(value: string): string | undefined {
  if (!value) return 'Ingresa tu contraseña.';
  return undefined;
}

/**
 * Credential-only login screen aligned with the Figma prototype and HU-07 (no public sign-up).
 */
export function LoginPage() {
  const loginMutation = useLogin();
  const initial = getInitialRememberedEmail();

  const [email, setEmail] = useState(initial.email);
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(initial.remember);
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotHelp, setShowForgotHelp] = useState(false);
  const [touched, setTouched] = useState<{ email: boolean; password: boolean }>({
    email: false,
    password: false,
  });
  const [errors, setErrors] = useState<LoginFormErrors>({});

  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const rememberId = useId();
  const forgotPanelId = useId();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);
    setTouched({ email: true, password: true });
    setErrors({ email: emailError, password: passwordError });

    if (emailError) {
      emailRef.current?.focus();
      return;
    }
    if (passwordError) {
      passwordRef.current?.focus();
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    try {
      if (rememberMe) {
        localStorage.setItem(REMEMBERED_EMAIL_KEY, normalizedEmail);
      } else {
        localStorage.removeItem(REMEMBERED_EMAIL_KEY);
      }
    } catch {
      // Ignore storage errors in restricted contexts
    }

    loginMutation.mutate({
      email: normalizedEmail,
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
      <div className="space-y-2.5">
        <Badge
          variant="primary"
          className="rounded-lg px-3 py-1 text-[11px] font-bold tracking-[0.12em] uppercase"
        >
          Acceso a la plataforma
        </Badge>
        <h2 className="text-balance text-[1.75rem] leading-tight font-bold tracking-tight text-fg sm:text-[1.875rem]">
          ¡Qué bueno tenerte de vuelta!
        </h2>
        <p className="text-sm leading-relaxed text-fg-muted">
          Inicia sesión con tus credenciales asignadas por Riwi para ingresar a tu comunidad.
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
          ref={emailRef}
          type="email"
          name="email"
          label="Correo electrónico"
          placeholder="nombre@correo.com"
          autoComplete="username"
          spellCheck={false}
          enterKeyHint="next"
          required
          className="h-12"
          value={email}
          onChange={(e) => {
            const next = e.target.value;
            setEmail(next);
            if (touched.email || errors.email) {
              setErrors((prev) => ({ ...prev, email: validateEmail(next) }));
            }
          }}
          onBlur={() => {
            if (!email) return;
            setTouched((prev) => ({ ...prev, email: true }));
            setErrors((prev) => ({ ...prev, email: validateEmail(email) }));
          }}
          error={errors.email}
          leftIcon={<Mail className="h-[18px] w-[18px]" />}
        />

        <Input
          ref={passwordRef}
          type={showPassword ? 'text' : 'password'}
          name="password"
          label="Contraseña"
          placeholder="Ingresa tu contraseña"
          autoComplete="current-password"
          enterKeyHint="done"
          required
          className="h-12"
          value={password}
          onChange={(e) => {
            const next = e.target.value;
            setPassword(next);
            if (touched.password || errors.password) {
              setErrors((prev) => ({ ...prev, password: validatePassword(next) }));
            }
          }}
          onBlur={() => {
            if (!password) return;
            setTouched((prev) => ({ ...prev, password: true }));
            setErrors((prev) => ({ ...prev, password: validatePassword(password) }));
          }}
          error={errors.password}
          leftIcon={<Lock className="h-[18px] w-[18px]" />}
          rightElement={
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              aria-pressed={showPassword}
              className="rounded-lg p-1.5 text-fg-muted transition hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-riwi-primary"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          }
        />

        {/* Options row: Remember email + Provisional password assistance */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <label
            htmlFor={rememberId}
            className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-fg-secondary select-none"
          >
            <span className="relative flex h-[18px] w-[18px] items-center justify-center">
              <input
                id={rememberId}
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0"
              />
              <span
                aria-hidden="true"
                className="flex h-[18px] w-[18px] items-center justify-center rounded-[5px] border border-strong bg-surface transition peer-checked:border-riwi-primary peer-checked:bg-riwi-primary peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-riwi-primary"
              >
                {rememberMe ? <Check className="h-3 w-3 stroke-[3] text-white" /> : null}
              </span>
            </span>
            <span>Recordarme</span>
          </label>

          <button
            type="button"
            aria-expanded={showForgotHelp}
            aria-controls={forgotPanelId}
            onClick={() => setShowForgotHelp((prev) => !prev)}
            className="text-sm font-semibold text-riwi-primary transition hover:text-riwi-primary-hover focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-riwi-primary"
          >
            ¿Olvidaste tu contraseña?
          </button>
        </div>

        {showForgotHelp ? (
          <div
            id={forgotPanelId}
            className="flex items-start gap-2.5 rounded-xl border border-riwi-primary/20 bg-riwi-soft px-3.5 py-3 text-xs leading-relaxed text-fg-secondary"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-riwi-primary" aria-hidden="true" />
            <p>
              El acceso es gestionado internamente por Riwi. Solicita un restablecimiento de
              contraseña a <span className="font-semibold text-fg">Administración</span> o a tu{' '}
              <span className="font-semibold text-fg">Team Leader</span>.
            </p>
          </div>
        ) : null}

        <Button
          type="submit"
          size="lg"
          isLoading={loginMutation.isPending}
          rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
          className="h-12 w-full text-[15px] shadow-[0_10px_24px_-6px_rgba(107,92,255,0.45)]"
        >
          Iniciar sesión
        </Button>
      </form>

      {/* Private-community notice box (HU-07: no public self-registration) */}
      <div className="flex items-start gap-2.5 rounded-xl border border-riwi-primary/15 bg-riwi-soft/70 px-4 py-3 text-xs leading-relaxed text-fg-secondary dark:border-subtle dark:bg-muted/70">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-riwi-primary" aria-hidden="true" />
        <p>
          Acceso exclusivo para miembros registrados. ¿No tienes credenciales?{' '}
          <span className="font-semibold text-fg">
            Solicítalas a tu Team Leader o Administración.
          </span>
        </p>
      </div>
    </div>
  );
}
