# Contexto del Proyecto — Riwi Social Frontend (MVP 3 Semanas)

## Stack y Arquitectura
- **Framework:** React 19 + TypeScript (`strict: true`) + Vite + Tailwind CSS v4.
- **Estado:** TanStack Query v5 (server state) + Zustand (global app state: `authStore`, `uiStore`, `profileLangStore`) + hooks nativos (local state).
- **Tiempo Real y Video:** Socket.IO Client (encapsulado en `SocketProvider`) + Jitsi Meet IFrame API (con Excalidraw nativo).
- **Arquitectura:** SPA modular orientada a características (`src/modules/<feature>/`).
- **Fuentes de verdad:** `contracts/api-and-events.md`, `docs/BUSINESS_RULES.md` y `PRODUCT_BACKLOG.md`.

## Restricciones Innegociables
1. **Separación de estado:** Todo dato remoto (posts, perfiles, proyectos, mensajes, notificaciones) vive en TanStack Query con `queryKeys` jerárquicas (ej. `['posts', { scope, groupId }]`). Zustand se reserva exclusivamente para sesión JWT, estado del socket, UI global y conmutador de idioma (`profileLangStore`).
2. **WebSockets acotados:** En el MVP, Socket.IO se usa únicamente para Chat (`NEW_MESSAGE`) y Notificaciones (`NEW_NOTIFICATION`). El Feed opera sobre REST + TanStack Query. Prohibido instanciar `io()` dentro de componentes.
3. **Subida multimedia:** Prohibido subir imágenes en base64 o multipart al backend. Usar `POST /api/v1/storage/presigned-url` + `PUT` directo a S3 (`useS3Upload`).
4. **Layout y UX (`RNF-01`):** Desarrollo **Mobile-First** obligatorio (diseñar primero para móvil en 1 columna y escalar progresivamente con `sm:`/`md:`/`lg:`). `MainLayout` inicia en 1 columna con bottom bar y drawer en móvil y escala a 3 columnas en escritorio (navegación izquierda, contenido central, widgets derecha). Respetar los diseños de Figma.
5. **Alcance bilingüe (`RN-14`):** El conmutador `ES/EN` aplica estrictamente a Perfil, Portal `/showcase/:token` y descarga de CV PDF (con fallback automático a `bio_es`).
6. **Idioma:** Código, variables, tipos, rutas y commits en inglés; textos de interfaz y mensajes al usuario en español (salvo vistas bilingües `RN-14`).
7. **Verificación obligatoria:** Antes de dar por terminada cualquier HU, ejecutar `npx tsc --noEmit` y `npm run build` (y tests aplicables).

## Estructura Objetivo (`src/`)
- `src/app/`: `routes/`, `providers/` (`QueryClientProvider`, `AuthProvider`, `SocketProvider`), `layouts/` (`MainLayout`, `AuthLayout`, `AdminLayout`, `ShowcaseLayout`).
- `src/components/`: `ui/`, `layout/`.
- `src/services/`: `api/api-client.ts`, `websocket/`.
- `src/store/`: `auth.store.ts`, `ui.store.ts`, `profile-lang.store.ts`.
- `src/shared/`: `i18n/`, `hooks/`, `types/`, `utils/`.
- `src/modules/`: `auth/`, `profile/`, `coders/`, `feed/`, `projects/`, `chat/`, `notifications/`, `employability/`, `administration/`.
