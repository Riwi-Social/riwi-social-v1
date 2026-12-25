# HU-06 — Gestión de Cohortes, Clanes/Rutas y asignación de Team Leaders

> **Estado:** interfaz conectada a una **API simulada y persistente (JSON Server)** por la capa de servicios. Hasta que exista el backend real, los datos viven en `mock-server/db.json`. No hay autenticación real. Ver [`mock-server/README.md`](../../mock-server/README.md).
> **Fuentes de verdad:** [`PRODUCT_BACKLOG.md`](../../PRODUCT_BACKLOG.md), [`contracts/api-and-events.md`](../../contracts/api-and-events.md), [`docs/BUSINESS_RULES.md`](../BUSINESS_RULES.md), [`docs/DESIGN_SYSTEM.md`](../DESIGN_SYSTEM.md).
> **Mockups de referencia:** `docs/mockups/admin/academic-management/`.

---

## 1. Descripción de HU-06

**Objetivo.** Que el `ADMIN` estructure el entorno académico de Riwi: cohortes, clanes/rutas y Team Leaders por especialidad (`DEV`, `HSE`, `ENGLISH`).

**Problema que resuelve.** Sin esta estructura no existen los ámbitos sobre los que se aíslan feed, proyectos y chats (`RN-06`).

**Alcance de la HU (según el backlog).**

| Criterio | Endpoint del contrato |
| :--- | :--- |
| Crear cohortes (`endDate >= startDate`) | `POST /cohorts` |
| Ajustar fechas de cohortes, incluso activas | `PATCH /cohorts/:id` |
| Listar cohortes | `GET /cohorts` (`ADMIN`, `TL`) |
| Crear grupos `CLAN`/`ROUTE` (salones completos; sin tamaños de equipo) | `POST /academic-groups` |
| Listar grupos | `GET /academic-groups` |
| Asignar TL a un grupo (su especialidad sale de su perfil) | `POST /academic-groups/:id/tls` |
| Solo `ADMIN` crea o modifica | — |

**Fuera de alcance** (otras HU): graduar cohortes (`POST /cohorts/:id/graduate`, HU-12), usuarios/CSV (HU-08), moderación (HU-18), login/logout (HU-07), notificaciones (HU-26).

---

## 2. Funcionalidades implementadas

Todo vive en `/admin/academic`. Los datos vienen de la API simulada (sección 4) y las altas/ediciones **se guardan**.

| Funcionalidad | Estado | Detalle |
| :--- | :---: | :--- |
| Visualización de cohortes | ✅ | Tarjetas con estado (Activa/Finalizada), fase, nº de grupos y fechas de inicio/fin. |
| Visualización de clanes y rutas | ✅ | Tarjetas con tipo, cohorte, especialidad, nº de **Coders** y nº de **Team Leaders asignados**. |
| Filtros y contadores | ✅ | Filtros por cohorte y tipo; contador de grupos (sigue el filtro), de cohortes y de asignaciones (ver abajo). |
| Asignaciones de Team Leaders | ✅ | Tabla de solo lectura *Team Leader / Especialidad / Grupo*. |
| Detalle de cohorte | ✅ | Modal armado con los datos de las listas (el contrato no define endpoints de detalle). |
| Ver grupo | ✅ | Modal según `docs/mockups/admin/academic-management/show-group.png`: nombre, tipo, cohorte · especialidad, **Coders del grupo** (buscador por nombre, avatar, correo, estado, nº de integrantes, scroll, estados de carga/error/vacío) y, como sección secundaria, **Team Leaders asignados** con su especialidad. |
| Crear cohorte | ✅ | Nombre + fechas (`POST /cohorts`). Se guarda con fase `BASIC` y estado `ACTIVE` (supuesto provisional); si ya hay una cohorte activa, el servidor responde 409 y el modal queda abierto con el mensaje. |
| Editar cohorte | ✅ | **Fechas** (`PATCH /cohorts/:id`) y, solo en el mock, el **estado** (Activa/Finalizada) con la regla de una única activa. |
| Crear grupo | ✅ | Nombre, cohorte, tipo (`POST /academic-groups`); sin tamaños de equipo. La especialidad solo la acepta el mock. |
| Asignar Team Leader | ✅ | Solo **grupo y TL**; la especialidad aparece automáticamente, de solo lectura, desde el perfil del TL (`POST /academic-groups/:id/tls`). |
| Permisos visuales ADMIN/TL | ✅ | Ver sección 2.1. |
| Validaciones de formularios | ✅ | Ver sección 2.2. |
| Estados de carga, error y vacío | ✅ | Derivados de las consultas; el error ofrece «Reintentar» (ver abajo). |
| Avisos y envío | ✅ | Toast de éxito/error; botones deshabilitados con estado de carga mientras se envía; el modal se cierra solo si la petición tuvo éxito. |

**Contadores y filtros.**
- *Cohortes:* total de cohortes. Cada tarjeta muestra los grupos de su cohorte (sin filtrar).
- *Clanes y rutas:* "N grupos" refleja el resultado de los filtros. Sin coincidencias se muestra un estado vacío con "Limpiar filtros".
- *Asignaciones:* cuenta solo las asignaciones cuyo grupo existe. Usa **la misma lista** (`visibleAssignments`) que la tabla, así nunca discrepan. La tabla y su contador **no** dependen de los filtros de grupos.

**Estados de carga/error/vacío.** `AcademicListState` resuelve los tres casos con `Skeleton`, `ErrorState` y `EmptyState`. El estado sale de `useAcademicData` (cargando si falta alguna consulta, error si alguna falla); «Reintentar» relanza solo las consultas fallidas.

### 2.1 Permisos visuales

`canManage = user === null || user.role === 'ADMIN'` (en `AcademicManagementPage`).

| Rol | Botones de gestión (crear, editar fechas, gestionar/asignar TL) | "Ver detalles" / "Ver grupo" |
| :--- | :---: | :---: |
| `ADMIN` | Visibles | Visibles |
| `TL` | Ocultos | Visibles |
| Sin sesión | Visibles (provisional: aún no hay login) | Visibles |

> ⚠️ Es **solo control visual**. No hay guard de ruta ni autorización; ver sección 7.

### 2.2 Validaciones

Funciones puras en [`utils/academic-validation.ts`](../../src/modules/administration/utils/academic-validation.ts) (sin React). Los formularios trabajan con `string`.

| Formulario | Reglas |
| :--- | :--- |
| Crear cohorte / Editar fechas | Nombre obligatorio (solo al crear); fechas obligatorias y válidas; `fin >= inicio`. |
| Crear grupo | Nombre, cohorte y especialidad obligatorios. Sin tamaños: un clan/ruta es un salón completo. |
| Asignar TL | Grupo y TL obligatorios; aviso local si el TL ya está asignado al grupo (clave **grupo + TL**). El mock también responde 409; no es una regla del contrato. |

Los errores aparecen al primer envío y se actualizan al escribir (hook `useValidatedForm`).

---

## 3. Arquitectura y organización

```
src/modules/administration/
├── index.ts                       # Exporta AcademicManagementPage
├── pages/
│   └── AcademicManagementPage.tsx # Orquesta datos, filtros, permisos y diálogos
├── components/
│   ├── academic/                  # Pantalla de gestión académica
│   │   ├── CohortCard, AcademicGroupCard, TlAssignmentsTable, TlAssignmentList
│   │   ├── CohortFormModal, CohortEditDatesModal, CohortDetailsModal
│   │   ├── AcademicGroupFormModal, GroupDetailsModal, AssignTlModal
│   │   ├── AcademicListState, AcademicSkeletons   # loading / empty / error
│   │   └── ActionLink, FormActions                # piezas auxiliares
│   └── shell/                     # Shell administrativo
│       └── AdminSidebar, AdminTopbar, AdminLogo, PageHeader
├── services/academic.service.ts   # Llamadas HTTP tipadas sobre api-client
├── hooks/
│   ├── academicQueryKeys.ts       # queryKeys jerárquicas ['academic', ...]
│   ├── useAcademicData.ts         # Consultas + vistas ensambladas + estado
│   ├── useAcademicMutations.ts    # Mutaciones con invalidación
│   └── useValidatedForm.ts        # Estado de formulario + validación al enviar
├── types/academic.types.ts        # Tipos de contrato, de UI/mock y de formularios
└── utils/
    ├── academic-format.ts         # Fechas, etiquetas y textos
    └── academic-validation.ts     # Validaciones
```

**Archivos fuera del módulo que se tocaron:**

| Archivo | Cambio |
| :--- | :--- |
| [`src/app/layouts/AdminLayout.tsx`](../../src/app/layouts/AdminLayout.tsx) | Reescrito: sidebar, topbar y drawer con tokens. |
| [`src/app/routes/AppRouter.tsx`](../../src/app/routes/AppRouter.tsx) | Ruta `academic`, redirección de `/admin`, y `PlaceholderView` con tokens. |
| [`src/components/ui/Modal.tsx`](../../src/components/ui/Modal.tsx), [`Select.tsx`](../../src/components/ui/Select.tsx) | Primitivos nuevos (exportados en `ui/index.ts`). |
| [`src/components/ui/ToastBanner.tsx`](../../src/components/ui/ToastBanner.tsx) | Ahora se muestra sobre los diálogos. |
| `src/assets/logoRS.png`, `logoRS-darkMode.png` | Logos claro/oscuro (originales, sin optimizar). |

**Cómo se relacionan.**
`AcademicManagementPage` lee los datos con `useAcademicData`, ejecuta las mutaciones, calcula filtros/contadores/permisos y mantiene el estado de qué diálogo está abierto. Pasa datos y callbacks por props a los componentes de `components/academic/`, que son presentacionales. Los modales de formulario usan `useValidatedForm` + `utils/academic-validation`. Los textos y fechas se formatean con `utils/academic-format`. Los tipos salen de `types/academic.types.ts`, que a su vez importa los enums oficiales de `src/shared/types/api.types.ts` (sin modificarlo).

---

## 4. Datos y funcionamiento actual (API simulada)

```
Página → hooks (TanStack Query) → academic.service.ts → apiClient → VITE_API_URL
       → JSON Server :3001/api/v1 (validación + router) → mock-server/db.json
```

- **Persistencia real en archivo.** `mock-server/db.json` (ignorado por Git) se crea desde `mock-server/db.seed.json` y se escribe en cada alta/edición; sobrevive a reinicios. No se usa `localStorage` ni hay datos embebidos en componentes.
- **Semilla.** `db.seed.json` conserva los ids y datos de las 3 cohortes, 5 grupos, 4 TL (+1 `ADMIN`) y 9 asignaciones del JSON original, en `camelCase`. Las asignaciones reciben `id` y la especialidad legible se guarda como texto (`Node Nest AM`).
- **Un único punto de configuración.** `VITE_API_URL`: `.env.mock` apunta a `http://localhost:3001/api/v1` (solo con `--mode mock`); `npm run dev` no cambia. Pasar al backend real es cambiar esa variable.
- **Contrato vs. extensiones del mock.** Los endpoints de HU-06 siguen el contrato (`GET/POST/PATCH /cohorts`, `GET/POST /academic-groups`, `POST /academic-groups/:id/tls`). Son **solo del mock** `GET /users?role=TL`, `GET /academic-group-tls` y `specialty` al crear un grupo; el servicio los marca así y `CreateAcademicGroupPayload` **no** incluye `specialty` (se envía con un tipo local del servicio).
- **Validaciones del servidor** (400/404/409, ver `mock-server/README.md`): fechas y `end >= start`, tamaños y `max >= min`, campos obligatorios, enums, existencia de cohorte/grupo/TL, usuario con rol `TL` y duplicado grupo + TL.
- **Valores por defecto provisionales.** Cohorte nueva: `currentPhase: BASIC`, `status: ACTIVE`; el contrato no confirma qué asigna el backend real.
- **Tras cada mutación** se invalidan las consultas afectadas (`['academic','cohorts' | 'groups' | 'tl-assignments']`). Las fechas del formulario (`yyyy-mm-dd`) se envían como ISO 8601 UTC con `fromDateInputValue`.
- **Comandos:** `npm run dev:mock` (web + API), `npm run mock:api`, `npm run mock:reset` (restaura la base desde el seed).

---

## 5. Rutas e integración

| Ruta | Comportamiento |
| :--- | :--- |
| `/admin/academic` | Renderiza `AcademicManagementPage` dentro de `AdminLayout`. |
| `/admin` | Redirige a `/admin/academic` con `<Navigate replace />` (no deja entrada en el historial). |
| `/admin/users`, `/admin/moderation`, `/admin/employability` | Sin cambios: siguen siendo placeholders de otras HU. |
| `/admin/xyz` (no existente) | Cae en `/` por el comodín que ya existía. |

**`AdminLayout`.** Sidebar fija (15 rem) en escritorio; en móvil, drawer con `<dialog>` nativo (mismo patrón que `MainLayout`, estado `isMobileDrawerOpen` de `useUiStore`). Incluye topbar (tema, campana **sin** contador, usuario) y enlaces solo a las 4 rutas existentes más "Volver al Feed" (`/`). El drawer se cierra al navegar, con Escape y al pasar al breakpoint de escritorio (`matchMedia`), para no dejar la página inerte. El logo se elige según el tema (`AdminLogo`) manteniendo la proporción 2:1.

---

## 6. Decisiones técnicas relevantes

1. **Tipos de contrato vs. tipos de UI.** `types/academic.types.ts` separa tres bloques: contrato (`Cohort`, `AcademicGroup`, payloads), solo UI/mock (`AcademicGroupView` con `specialty`, `TlAssignmentView`, `TlCandidate`) y estado de formularios. Así nada que el contrato no respalda se puede enviar por accidente.
2. **No se inventan campos.** Crear cohorte **no** incluye fase ni estado, y crear grupo guarda `specialty` solo como dato de UI: el contrato no confirma que `POST` los acepte. No hay contador de "integrantes" porque el contrato no lo expone. No hay acciones de eliminar, editar grupo ni quitar TL, porque no existen endpoints.
3. **Especialidad del grupo ≠ especialidad del TL.** La del grupo es una etiqueta (píldora); la del TL es `tlArea` (`DEV`/`HSE`/`ENGLISH`), vive en su perfil, se muestra como badge y **no se elige ni cambia al asignar**.
4. **Coders ≠ Team Leaders.** Los integrantes de un grupo son usuarios `CODER` con `academicGroupId` (relación persistente en `users`, campo que el contrato ya define); los TL se relacionan por la tabla de asignaciones. Un grupo es un salón completo: no hay tamaños mín./máx. ni límite de integrantes.
5. **Una sola cohorte activa (nueva regla).** Aplicada en el servidor simulado (409), no solo en la UI. Para crear una cohorte activa hay que finalizar antes la vigente («Editar cohorte» → Estado). El estado editable es una extensión del mock.
4. **`Modal` y `Select` reutilizables.**
   - `Modal` usa `<dialog>` nativo con `showModal()`: el navegador aporta el foco atrapado, el fondo inerte y Escape. Es controlado (`open`/`onClose`), monta los hijos solo cuando está abierto (los formularios arrancan limpios) y no cierra al hacer clic fuera por defecto (`closeOnBackdropClick`).
   - `Select` replica la anatomía de `Input` (etiqueta, pista, error, deshabilitado).
5. **Validaciones independientes de React.** Funciones puras y sin estado, fáciles de probar. Devuelven mensajes en español.
6. **Tokens semánticos.** Sin colores fijos en el módulo ni en `AdminLayout`/`PlaceholderView`; el cambio claro/oscuro es automático. La única excepción es el velo del fondo del modal (`black/55`), equivalente al del drawer existente.
7. **Navegación entre modales.**
   - Desde el detalle de cohorte, "Editar fechas", "Crear grupo" y los enlaces de grupo **reemplazan** el modal.
   - Desde el modal de grupo, "Agregar asignación" abre el de asignación **encima**; al cerrarlo o asignar se vuelve al de grupo.
8. **`ToastBanner` sobre diálogos.** Un `<dialog>` modal vive en la *top layer* del navegador, por encima de cualquier `z-index`. El aviso es ahora un `popover="manual"`, que entra en la misma capa y se re-inserta con cada aviso para quedar arriba. Sin soporte de Popover cae a `fixed` + `z-50`.

---

## 7. Pendientes y limitaciones

**Integración con backend real**
- Al existir el backend, apuntar `VITE_API_URL` a él y retirar `mock-server/`, `.env.mock` y las dependencias `json-server`/`concurrently` si ya no se necesitan.
- Retirar las extensiones solo del mock: `getTlUsers`, `getTlAssignments` y `specialty` (en `academic.service.ts`).

**Contratos por confirmar con backend**
- Si `POST /cohorts` acepta fase y estado, y si `POST /academic-groups` acepta `specialty` (y con qué formato).
- El contrato **no define** endpoints para: listar TLs candidatos, listar asignaciones ni contar integrantes. Hoy esos datos solo los sirve el mock.
- Los cuerpos de respuesta de `GET` no están especificados; `Cohort` y `AcademicGroup` siguen los campos del JSON.

**Autorización (HU-07)**
- Sustituir `user === null` (hoy equivale a ADMIN) por un guard de ruta; hoy cualquiera puede abrir `/admin/*`.
- Los permisos TL de solo lectura son visuales; deben reforzarse en backend.
- Sin logout ni contador de notificaciones (HU-26).

**Otras limitaciones**
- Seed: para cumplir la regla de una sola activa, «Cohorte 5» (terminó el 15-dic-2026) pasó de `ACTIVE`/`ADVANCED` a `FINISHED`/`GRADUATED`; «Cohorte 6» queda activa.
- **Diferencias con el contrato** (`contracts/api-and-events.md`, sin modificar): lista `POST /academic-groups` con `maxTeamSize >= minTeamSize` y `POST /academic-groups/:id/tls` con `{tlId, area}`; el front ya no envía tamaños ni área. Hay que reconciliarlo con backend. Tampoco existen en el contrato `GET /users?role=…`, `status` en `PATCH /cohorts` ni la regla de cohorte única (solo en el mock).
- El botón de cerrar del aviso queda inerte mientras haya un modal abierto (el aviso se descarta solo a los 5 s). Deducido por hit-testing; no se probó el clic directo.
- Con interacción sintética (sin gesto real), Chrome cerró dos diálogos apilados con un solo Escape. Con clics reales de ratón no se reprodujo.
- Los logos pesan ~670–700 KB cada uno (sin optimizar por decisión explícita).
- `academic-data.json` (raíz) queda sin uso por el código (solo documentación): era la fuente original del seed. Se recomienda eliminarlo en una tarea aparte, al igual que decidir si se mantiene el `.env.mock`.
- El mock no valida permisos (cualquiera puede escribir) y no es apto para escrituras concurrentes.
- `DESIGN_SYSTEM.md` aún no lista `Modal` ni `Select` entre los primitivos.
- `MainLayout` tiene el mismo problema del drawer al redimensionar y colores fijos que rompen el modo oscuro (fuera del alcance de esta HU).

---

## 8. Verificaciones realizadas

**Automatizadas** (comandos reproducibles; resultado final: todas con código 0)

| Comando | Resultado |
| :--- | :---: |
| `npx tsc -p tsconfig.app.json --noEmit` | ✅ |
| `npx eslint src/modules src/components/ui src/app` | ✅ |
| `npm run build` (`tsc -b` + `vite build`) | ✅ |
| `npx eslint .` (todo el proyecto, informativo) | ✅ |

> `npx tsc --noEmit` a secas **no verifica nada** en este repo: el `tsconfig.json` raíz solo referencia a los de `app` y `node`. Usar `-p tsconfig.app.json` o `npm run build`.

**Pruebas manuales en navegador** (Chrome real, controlado con scripts temporales y clics/teclado reales)

- Rutas: `/admin` → `/admin/academic` sin entrada extra en el historial, carga directa, placeholders, estados activos, "Volver al Feed".
- Modales: reemplazo desde el detalle de cohorte, apilado de asignación sobre grupo, Escape cierra solo el diálogo superior, fondo inerte, errores de validación y aviso de duplicado.
- Filtros y contadores; toast visible sobre el modal sin cerrarlo; drawer móvil (abrir, Escape, navegar, redimensionar a escritorio).
- Temas claro y oscuro (valores computados contra tokens y contraste > 4,5), móvil de 390 px sin desbordamiento horizontal y cero errores de consola.
- **API simulada (JSON Server):** crear cohorte (persiste tras recargar), editar fechas, crear grupo, asignar TL (contador 9 → 10), aviso local de duplicado (grupo + TL), error 409 del servidor con toast y modal abierto, API caída → estado de error con «Reintentar» y recuperación, y reinicio del servidor conservando los datos. Escrituras en `db.json` no recargan Vite.
- Permisos ADMIN/TL/sin sesión: comprobados renderizando la página en servidor con cada rol (no desde la interfaz, que aún no permite cambiar de rol).

**Servidor simulado** (probado con `curl`): 201/200 en altas y edición válidas; 400 por campos vacíos, fechas invertidas, tipo inválido, cuerpo JSON mal formado y usuario sin rol `TL`; 404 por cohorte/grupo/usuario inexistente; 409 por TL repetido en el grupo (también con otra área); 405 en DELETE/PUT; persistencia tras reinicio; `mock:reset` deja `db.json` idéntico al seed.

**Cambio funcional (coders, asignación sin área, cohorte única activa)** — `curl` y navegador (25 comprobaciones): tarjetas con Coders/Team Leaders sin tamaños; «Ver grupo» con 10 coders (búsqueda, sin coincidencias, scroll) y TL con especialidad del perfil; formulario de asignación sin «Área» y con especialidad de solo lectura que se completa al elegir el TL; duplicado grupo + TL (local y 409, también si se envía otra área); el perfil del TL no cambia; crear cohorte/reactivar/`PATCH` con otra activa → 409 con mensaje y modal abierto; finalizar la activa y crear otra → una sola «Activa»; grupo nuevo con 0 coders y estados vacíos; persistencia tras reiniciar la API; `mock:reset` idéntico al seed.

**Lo que NO existe.** El proyecto no tiene *runner* de pruebas (ni `vitest` ni `jest`) y no hay pruebas automatizadas de la HU. Los scripts de `curl` y de navegador fueron temporales y **no están en el repositorio**, por lo que estas pruebas manuales no son reproducibles por el equipo tal cual.
