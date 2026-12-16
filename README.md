# Riwi Social — Frontend (`riwi-social-v1`)

Riwi Social es una plataforma web centralizada diseñada para unificar la información, comunicación y recursos académicos de Riwi en un único entorno profesional. Además, facilita al equipo de empleabilidad de Riwi identificar el talento y los proyectos alineados con las necesidades de las empresas aliadas.

---

## Stack Tecnológico

- **Framework:** React 19 + TypeScript (`strict: true`) + Vite
- **Estilos:** Tailwind CSS v4
- **Server State:** TanStack Query v5
- **Client State:** Zustand (`authStore`, `uiStore`, `profileLangStore`)
- **Tiempo Real y Video:** Socket.IO Client + Jitsi Meet IFrame API

---

## Puesta en Marcha (Onboarding)

1. Clonar el repositorio y ubicarse en la rama `develop`:
   ```powershell
   git clone https://github.com/Riwi-Social/riwi-social-v1.git
   cd riwi-social-v1
   git checkout develop
   npm install
   ```
2. Crear el archivo de variables de entorno a partir de `.env.example`:
   ```powershell
   Copy-Item .env.example .env
   ```
3. Iniciar el servidor de desarrollo:
   ```powershell
   npm run dev
   ```

---

## Flujo de Trabajo con Git y Pull Requests

- **`main`:** Rama de producción/estable (protegida).
- **`develop`:** Rama de integración del equipo (protegida; requiere al menos 1 aprobación).
- **Para cada Historia de Usuario (HU):**
  1. Actualiza `develop` y crea tu rama desde ahí:
     ```powershell
     git checkout develop
     git pull origin develop
     git checkout -b feat/hu-XX-descripcion-corta
     ```
  2. Antes de subir cambios o abrir PR, ejecuta las verificaciones obligatorias:
     ```powershell
     npx tsc --noEmit
     npm run lint
     npm run build
     ```
  3. Abre el Pull Request apuntando hacia **`develop`** (nunca directo a `main`) y solicita revisión a un compañero con acceso `Write`.

### Convención de Nombres de Ramas

Usar **minúsculas, `kebab-case` y en inglés**, saliendo siempre desde `develop`:

```text
<tipo>/<referencia>-<descripcion-corta>
```

- `feat/hu-02-login-jwt` — Nueva funcionalidad o Historia de Usuario
- `fix/hu-15-edit-timer-validation` — Corrección de bug
- `refactor/feed-query-keys` — Mejora interna sin cambiar comportamiento
- `docs/update-readme` — Documentación
- `chore/setup-eslint` — Configuración, dependencias o mantenimiento

### Convención de Commits (*Conventional Commits*)

Todos los mensajes de commit deben escribirse **en inglés** siguiendo el formato:

```text
<type>(<scope>): <imperative short description>
```

- **Tipos permitidos:**
  - `feat`: nueva funcionalidad o HU
  - `fix`: corrección de error
  - `refactor`: refactorización de código sin cambios funcionales
  - `style`: formato, CSS/Tailwind o ajustes visuales sin lógica
  - `docs`: cambios en documentación (`README.md`, `contracts/`, etc.)
  - `test`: pruebas unitarias o de integración
  - `chore`: dependencias, scripts, CI/CD o configuración
- **Ejemplos:**
  - `feat(HU-02): implement login form and protected routes`
  - `fix(chat): prevent duplicate messages using clientMessageId`
  - `refactor(feed): extract post card into reusable component`
  - `docs(readme): add git branch and commit conventions`

---

## Arquitectura de Carpetas (`src/`)

El proyecto sigue una **Arquitectura Modular por Características (*Feature-Based Architecture*)**:

```text
src/
├── app/                     # Núcleo de la aplicación
│   ├── layouts/             # MainLayout (3 columnas), AuthLayout, AdminLayout, ShowcaseLayout
│   ├── providers/           # QueryProvider, SocketProvider
│   └── routes/              # AppRouter y protección de rutas/roles
│
├── components/              # Componentes reutilizables globales (sin lógica de negocio)
│   ├── ui/                  # Botones, inputs, modales, badges, ToastBanner, skeletons
│   └── layout/              # Navbar, Sidebar, BottomBar, RightWidgets (crear al implementar)
│
├── services/                # Clientes de infraestructura (capa base)
│   ├── api/                 # api-client.ts (Bearer JWT, manejo 401/403)
│   └── websocket/           # socket-context.ts (Socket.IO)
│
├── store/                   # Estado global de cliente (Zustand)
│   ├── auth.store.ts        # Sesión JWT y usuario actual
│   ├── ui.store.ts          # Modales, drawer móvil, toasts
│   └── profile-lang.store.ts# Conmutador ES/EN (RN-14)
│
├── shared/                  # Utilidades transversales
│   ├── hooks/               # useDebounce, useS3Upload, etc.
│   ├── i18n/                # Diccionarios ES/EN para Perfil, Showcase y CV (crear al implementar)
│   ├── types/               # DTOs y enums compartidos (contracts/api-and-events.md)
│   └── utils/               # Formateo de fechas, validadores, helpers (crear al implementar)
│
└── modules/                 # Dominios funcionales (se crean conforme se implementan las HUs)
    ├── auth/
    ├── profile/
    ├── coders/
    ├── feed/
    ├── projects/
    ├── chat/
    ├── notifications/
    ├── employability/
    └── administration/
```

### Estructura interna de cada módulo en `src/modules/<feature>/`

Cada vez que creen un módulo nuevo (por ejemplo `src/modules/feed/`), mantengan esta convención interna:

```text
src/modules/feed/
├── pages/          # Vistas conectadas al router (ej. FeedPage.tsx)
├── components/     # Componentes propios del módulo (ej. PostCard.tsx, PostComposer.tsx)
├── hooks/          # Hooks de TanStack Query / sockets (ej. useFeedPosts.ts, useCreatePost.ts)
├── services/       # Funciones que llaman a api-client.ts (ej. feed.service.ts)
└── types/          # Tipos/DTOs locales si no son compartidos (ej. feed.types.ts)
```

### Reglas de oro para evitar acoplamiento

- **`modules/` puede importar** de `components/`, `services/`, `store/` y `shared/`.
- **Eviten que un módulo importe componentes internos de otro módulo.** Si algo se usa en 2 o más módulos, muévanlo a `src/components/ui/` o `src/shared/`.
- **Todo dato del servidor** vive en `hooks/` con TanStack Query (`queryKeys` jerárquicas, ej. `['posts', { scope, groupId }]`). **Nada de guardar listas o entidades del backend en Zustand.**

---

## Reglas Técnicas y de Negocio Obligatorias

1. **HTTP:** Usar exclusivamente `src/services/api/api-client.ts` (inyecta Bearer JWT, maneja `401` limpiando sesión sin bucles y `403` con feedback visual).
2. **Socket.IO:** En el MVP se usa únicamente para **Chat** (`NEW_MESSAGE`) y **Notificaciones** (`NEW_NOTIFICATION`). Prohibido instanciar `io()` dentro de componentes; usar `SocketProvider` y limpiar listeners en `useEffect`. Implementar idempotencia con `clientMessageId` (UUID temporal + optimistic update).
3. **Subida de imágenes/archivos:** Prohibido enviar `base64` o `multipart` al backend. Usar subida directa a S3 vía Presigned URL (`POST /api/v1/storage/presigned-url` + `PUT` directo a S3).
4. **Idioma:**
   - Código, variables, tipos, rutas y commits en **inglés**.
   - Textos de interfaz y mensajes al usuario en **español** (salvo las vistas bilingües `ES/EN` de `RN-14`: Perfil, `/showcase/:token` y CV PDF con fallback automático a `bio_es`).
5. **Reglas de negocio clave en UI:**
   - **RN-08:** Ocultar/deshabilitar botón de editar post al vencer los 10 minutos.
   - **RN-09:** Los posts en `UNDER_REVIEW` no aparecen en el feed hasta aprobación manual.
   - **RN-12:** Un `GRADUATE` no puede iniciar chats 1 a 1 con `CODER` activos, solo responder.
   - **RNF-01:** `MainLayout` en 3 columnas en escritorio, colapsando a 1 columna con bottom bar y drawer en móvil.

---

## Documentación de Referencia

- [PRODUCT_BACKLOG.md](PRODUCT_BACKLOG.md) — Historias de usuario (`HU-01` a `HU-32`) y asignación del equipo.
- [contracts/api-and-events.md](contracts/api-and-events.md) — Contratos REST (`/api/v1`) y eventos Socket.IO.
- [docs/BUSINESS_RULES.md](docs/BUSINESS_RULES.md) — Reglas de negocio (`RN-01` a `RN-14`) y decisiones de producto.
- [GEMINI.md](GEMINI.md) y [AGENTS.md](AGENTS.md) — Reglas y guías para agentes de IA en el repositorio.
