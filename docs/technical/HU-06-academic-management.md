# HU-06 — Gestión de Cohortes, Clanes/Rutas y asignación de Team Leaders

> **Estado:** interfaz implementada con **datos simulados (mock)**. No hay peticiones HTTP, persistencia ni autenticación real.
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
| Crear grupos `CLAN`/`ROUTE` (`maxTeamSize >= minTeamSize`) | `POST /academic-groups` |
| Listar grupos | `GET /academic-groups` |
| Asignar TL a un grupo por área | `POST /academic-groups/:id/tls` |
| Solo `ADMIN` crea o modifica | — |

**Fuera de alcance** (otras HU): graduar cohortes (`POST /cohorts/:id/graduate`, HU-12), usuarios/CSV (HU-08), moderación (HU-18), login/logout (HU-07), notificaciones (HU-26).

---

## 2. Funcionalidades implementadas

Todo vive en `/admin/academic`. Los datos provienen de mocks (sección 4).

| Funcionalidad | Estado | Detalle |
| :--- | :---: | :--- |
| Visualización de cohortes | ✅ | Tarjetas con estado (Activa/Finalizada), fase, nº de grupos y fechas de inicio/fin. |
| Visualización de clanes y rutas | ✅ | Tarjetas con tipo, cohorte, especialidad, equipo mín./máx. y Team Leaders con su área. |
| Filtros y contadores | ✅ | Filtros por cohorte y tipo; contador de grupos (sigue el filtro), de cohortes y de asignaciones (ver abajo). |
| Asignaciones de Team Leaders | ✅ | Tabla de solo lectura *Team Leader / Área / Grupo*. |
| Detalle de cohorte y de grupo | ✅ | Modales armados con los datos de las listas (el contrato no define endpoints de detalle). |
| Crear cohorte | 🟡 UI | Formulario nombre + fechas. Valida y muestra aviso; **no guarda**. |
| Editar cohorte | 🟡 UI | Solo **fechas** (lo único que permite `PATCH`). Valida y muestra aviso; **no guarda**. |
| Crear grupo | 🟡 UI | Nombre, cohorte, tipo, especialidad, tamaños. Valida y muestra aviso; **no guarda**. |
| Asignar Team Leader | 🟡 UI | Grupo, TL y área. Valida y muestra aviso; **no guarda**. |
| Permisos visuales ADMIN/TL | ✅ | Ver sección 2.1. |
| Validaciones de formularios | ✅ | Ver sección 2.2. |
| Estados de carga, error y vacío | 🟡 | Componentes listos y conectados, pero con mocks la página siempre está en `ready` (ver abajo). |

🟡 = interfaz funcional sin persistencia.

**Contadores y filtros.**
- *Cohortes:* total de cohortes. Cada tarjeta muestra los grupos de su cohorte (sin filtrar).
- *Clanes y rutas:* "N grupos" refleja el resultado de los filtros. Sin coincidencias se muestra un estado vacío con "Limpiar filtros".
- *Asignaciones:* cuenta solo las asignaciones cuyo grupo existe. Usa **la misma lista** (`visibleAssignments`) que la tabla, así nunca discrepan. La tabla y su contador **no** dependen de los filtros de grupos.

**Estados de carga/error/vacío.** `AcademicListState` resuelve los tres casos con `Skeleton`, `ErrorState` y `EmptyState`. En [`AcademicManagementPage.tsx`](../../src/modules/administration/pages/AcademicManagementPage.tsx) el estado es la constante `DATA_STATUS = 'ready'`, así que *loading* y *error* **no son alcanzables desde la interfaz** hasta conectar la API. El estado vacío sí aparece (filtros sin resultados).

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
| Crear grupo | Nombre, cohorte y especialidad obligatorios; tamaños enteros positivos; `máx >= mín`. |
| Asignar TL | Grupo, TL y área obligatorios; aviso local si ya existe esa asignación (grupo + TL + área). Este aviso es de UI, **no** una regla del contrato. |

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
│   │   ├── AcademicGroupFormModal, GroupTlModal, AssignTlModal
│   │   ├── AcademicListState, AcademicSkeletons   # loading / empty / error
│   │   └── ActionLink, FormActions                # piezas auxiliares
│   └── shell/                     # Shell administrativo
│       └── AdminSidebar, AdminTopbar, AdminLogo, PageHeader
├── hooks/useValidatedForm.ts      # Estado de formulario + validación al enviar
├── mocks/
│   ├── academic-data.json         # Copia sin cambios de academic-data.json (raíz)
│   └── academic.mocks.ts          # Adaptador snake_case -> camelCase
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
`AcademicManagementPage` lee los mocks, calcula filtros/contadores/permisos y mantiene el estado de qué diálogo está abierto. Pasa datos y callbacks por props a los componentes de `components/academic/`, que son presentacionales. Los modales de formulario usan `useValidatedForm` + `utils/academic-validation`. Los textos y fechas se formatean con `utils/academic-format`. Los tipos salen de `types/academic.types.ts`, que a su vez importa los enums oficiales de `src/shared/types/api.types.ts` (sin modificarlo).

---

## 4. Datos y funcionamiento actual

- **No hay red ni persistencia.** No existe `fetch`, `apiClient`, `useQuery` ni `localStorage` en `src/modules/`.
- **Origen de los datos.** [`mocks/academic-data.json`](../../src/modules/administration/mocks/academic-data.json) es una copia idéntica de `academic-data.json` (raíz): 3 cohortes, 5 grupos, 4 usuarios `TL` (más 1 `ADMIN`) y 9 asignaciones.
- **Adaptación** en [`mocks/academic.mocks.ts`](../../src/modules/administration/mocks/academic.mocks.ts):
  - `snake_case` → `camelCase`.
  - Solo los usuarios con rol `TL` pasan a `MOCK_TL_CANDIDATES`; el `ADMIN` no se ofrece como TL.
  - La especialidad legible se **deriva** del código (`NODE_NEST_AM` → "Node Nest AM"); no se modifica el original.
  - Una asignación que apunte a un TL inexistente lanza error al cargar.
- **Los formularios no cambian lo que se ve.** Al enviar uno válido se cierra el modal y aparece un aviso "Los cambios aún no se guardan: falta conectar el backend". Las listas **no se actualizan**.
- **Payloads para la integración futura** (en `types/academic.types.ts`): `CreateCohortPayload`, `UpdateCohortPayload`, `CreateAcademicGroupPayload`, `AssignTlPayload`. Hoy **no se usan** en ningún sitio (ni tampoco `fromDateInputValue`, que convertirá `yyyy-mm-dd` a ISO 8601 UTC). Existen para que, al integrar, se envíen solo los campos que respalda el contrato.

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
3. **Especialidad ≠ área del TL.** La especialidad es una etiqueta del grupo (píldora neutra); el área es el enum `TlArea` (`DEV`/`HSE`/`ENGLISH`) y se muestra como badge.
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

**Integración con backend**
- Conectar `GET/POST/PATCH /cohorts`, `GET/POST /academic-groups` y `POST /academic-groups/:id/tls` con `api-client.ts`, y construir los payloads con los tipos reservados.
- Sustituir `mocks/` por hooks de **TanStack Query** (`queryKeys` jerárquicas) y mutaciones con invalidación; reemplazar el aviso "no se guardan" por el resultado real. `DATA_STATUS` pasaría a derivarse de la consulta, activando *loading* y *error*.

**Contratos por confirmar con backend**
- Si `POST /cohorts` acepta fase y estado, y si `POST /academic-groups` acepta `specialty` (y con qué formato: texto libre o códigos como `NODE_NEST_AM`).
- El contrato **no define** endpoints para: listar TLs candidatos, listar las asignaciones de un grupo ni contar integrantes. Hoy esos datos solo existen en mocks.
- Los cuerpos de respuesta de `GET` no están especificados; `Cohort` y `AcademicGroup` siguen los campos del JSON.

**Autorización (HU-07)**
- Sustituir `user === null` (hoy equivale a ADMIN) por un guard de ruta; hoy cualquiera puede abrir `/admin/*`.
- Los permisos TL de solo lectura son visuales; deben reforzarse en backend.
- Sin logout ni contador de notificaciones (HU-26).

**Otras limitaciones**
- Los datos de ejemplo tienen la Cohorte 5 como `ACTIVE` aunque su fecha de fin (15-dic-2026) ya pasó; son datos originales del JSON.
- El botón de cerrar del aviso queda inerte mientras haya un modal abierto (el aviso se descarta solo a los 5 s). Deducido por hit-testing; no se probó el clic directo.
- Con interacción sintética (sin gesto real), Chrome cerró dos diálogos apilados con un solo Escape. Con clics reales de ratón no se reprodujo.
- Los logos pesan ~670–700 KB cada uno (sin optimizar por decisión explícita).
- Dos copias del JSON (raíz, sin versionar, y `mocks/`) hasta decidir cuál se conserva.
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
- Permisos ADMIN/TL/sin sesión: comprobados renderizando la página en servidor con cada rol (no desde la interfaz, que aún no permite cambiar de rol).

**Lo que NO existe.** El proyecto no tiene *runner* de pruebas (ni `vitest` ni `jest`) y no hay pruebas automatizadas de la HU. Los scripts de navegador fueron temporales y **no están en el repositorio**, por lo que estas pruebas manuales no son reproducibles por el equipo tal cual.
