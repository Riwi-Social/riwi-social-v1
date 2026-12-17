# Mock Temporal de Autenticación (`VITE_ENABLE_AUTH_MOCK`)

Guía para probar en local los flujos protegidos del frontend (cambio obligatorio de contraseña `/change-password`, `MainLayout`, `AdminLayout` y roles) **mientras no exista backend levantado**.

> **Seguridad:** El mock solo se activa cuando `import.meta.env.DEV` es `true` **y** `VITE_ENABLE_AUTH_MOCK=true`. En builds de producción (`npm run build`), Vite elimina este módulo automáticamente.

---

## 1. Cómo activarlo en desarrollo local

1. Asegúrate de tener tu archivo `.env` local (ignorado por Git):
   ```powershell
   Copy-Item .env.example .env
   ```
2. Abre `.env` y cambia la variable a `true`:
   ```env
   VITE_ENABLE_AUTH_MOCK=true
   ```
3. Inicia (o reinicia) el servidor de desarrollo:
   ```powershell
   npm run dev
   ```

---

## 2. Cuentas de prueba disponibles

Puedes ingresar **cualquier contraseña** en `/login` usando alguno de estos correos según el escenario que quieras validar:

| Correo | Rol | `mustChangePassword` | Qué permite probar |
| :--- | :--- | :---: | :--- |
| `provisional@riwi.io` | `CODER` | `true` | Flujo completo `HU-07`: Login → redirección forzada a `/change-password` → bloqueo de otras rutas → desbloqueo hacia `/`. |
| `coder@riwi.io` *(o cualquier otro correo)* | `CODER` | `false` | Acceso directo al `MainLayout` de 3 columnas (sin acceso a `/admin`). |
| `graduate@riwi.io` | `GRADUATE` | `false` | Verifica ocultamiento de `Explorar Coders` y `Proyectos` en navegación para egresados. |
| `tl@riwi.io` | `TL` (`DEV`) | `false` | Acceso a `MainLayout` y rutas de `/admin`. |
| `admin@riwi.io` | `ADMIN` | `false` | Acceso completo a `MainLayout` y `/admin`. |

> **Nota:** La sesión simulada se guarda en `sessionStorage`, así que puedes recargar con `F5` sin perder el estado; cerrar sesión limpia el almacenamiento.

---

## 3. Cómo cambiar al backend real cuando esté listo

Cuando el backend NestJS (`riwi-social-backend`) ya esté corriendo:

1. En tu `.env` local, cambia el flag a `false` (o borra la línea):
   ```env
   VITE_API_URL=http://localhost:3000/api/v1
   VITE_WS_URL=http://localhost:3000
   VITE_ENABLE_AUTH_MOCK=false
   ```
2. Reinicia `npm run dev` y cierra sesión si tenías una sesión mock abierta.
3. A partir de ese momento todas las peticiones (`POST /auth/login`, `GET /auth/me`, `POST /auth/change-password`) irán directo contra `VITE_API_URL`.

---

## 4. Cómo eliminar el mock por completo cuando ya no se necesite

Una vez que el backend de autenticación esté estable en `develop`/staging, sigue estos 4 pasos para limpiar el código:

1. Elimina el archivo `src/modules/auth/services/auth.mock.ts`.
2. En `src/modules/auth/services/auth.service.ts`, quita el `import` de `./auth.mock` y deja las llamadas directas a `apiClient`:
   ```ts
   import { apiClient } from '@/services/api/api-client';
   import type { AuthUser } from '@/shared/types/api.types';
   import type {
     ChangePasswordPayload,
     LoginPayload,
     LoginResponse,
   } from '../types/auth.types';

   export const authService = {
     login: (payload: LoginPayload) =>
       apiClient.post<LoginResponse>('/auth/login', payload, { skipAuth: true }),

     getMe: () => apiClient.get<AuthUser>('/auth/me'),

     changePassword: (payload: ChangePasswordPayload) =>
       apiClient.post<void>('/auth/change-password', payload),
   };
   ```
3. Elimina `VITE_ENABLE_AUTH_MOCK=false` de `.env.example` (y de tu `.env` local).
4. Elimina esta guía `docs/DEV_AUTH_MOCK.md`.
5. Verifica antes de hacer commit:
   ```powershell
   npx tsc --noEmit
   npm run lint
   npm run build
   ```
