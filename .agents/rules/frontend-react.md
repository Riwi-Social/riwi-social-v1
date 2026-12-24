---
description: Reglas estrictas de desarrollo Frontend (React 19, TypeScript, Tailwind CSS v4, TanStack Query, Zustand) para Riwi Social.
---

# Reglas Frontend — Riwi Social

1. **Separación de Estado (ADR-04):**
   - Server state (posts, perfiles, proyectos, mensajes, notificaciones, shortlists) exclusivamente en **TanStack Query v5** con `queryKeys` jerárquicas que incluyan ámbito (`['posts', { scope, groupId }]`) para evitar fugas entre feeds.
   - Global app state exclusivamente en **Zustand** (`authStore`, `uiStore`, `profileLangStore`).
   - Estado local de formularios y filtros con debounce (300ms) en hooks nativos (`useState`, `useReducer`).
2. **Comunicación HTTP y WebSockets:**
   - Todas las peticiones HTTP pasan por `src/services/api/api-client.ts` (maneja `401` limpiando sesión y `403` con alerta controlada).
   - Prohibido crear instancias de Socket.IO dentro de componentes. Consumir `SocketProvider` vía `useChatSocket` y `useNotificationsSocket`, limpiando listeners en el retorno de `useEffect`.
   - En mensajería, usar `clientMessageId` (UUID) para *optimistic update* e idempotencia al recibir `NEW_MESSAGE`.
3. **Carga Multimedia S3:**
   - Prohibido enviar imágenes en `base64` o `multipart/form-data` al backend NestJS.
   - Usar `useS3Upload`: solicita Presigned URL a `POST /api/v1/storage/presigned-url`, sube binario vía `PUT` a S3 y envía solo la key optimizada.
4. **UI, Responsividad y Bilingüismo:**
   - Usar **Tailwind CSS v4** y los tokens semánticos / primitivos UI definidos en `docs/DESIGN_SYSTEM.md` (`@/components/ui`, `bg-app`, `bg-surface`, `text-fg`, `border-subtle`, `riwi-primary`), evitando colores hardcodeados para soportar Light/Dark mode.
   - **Mobile-First obligatorio:** Maquetar primero para móvil (1 columna, sin scroll horizontal, controles táctiles cómodos) y escalar progresivamente con `sm:`, `md:`, `lg:`.
   - `MainLayout`: 1 columna con bottom bar y drawer en móvil, escalando a 3 columnas en escritorio (`lg:`).
   - El selector `ES/EN` aplica solo en Perfil, `/showcase/:token` y descarga de CV PDF (`RN-14`).
   - Toda vista asíncrona debe manejar estados `loading`, `empty` y `error`.
5. **Arquitectura Modular y Anti-Acoplamiento:**
   - Todo módulo nuevo vive en `src/modules/<feature>/` con subcarpetas `pages/`, `components/`, `hooks/`, `services/`, `types/`.
   - `src/modules/*` puede importar de `src/components/`, `src/services/`, `src/store/` y `src/shared/`.
   - Prohibido importar componentes o hooks internos de otro módulo de `src/modules/*`; si algo se reutiliza en 2+ módulos, moverlo a `src/components/ui/` o `src/shared/`.
