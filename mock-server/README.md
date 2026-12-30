# Mock server (JSON Server) — HU-06

API simulada y **persistente** para desarrollar la gestión académica (cohortes, grupos y asignaciones de Team Leaders) sin backend real. **Solo desarrollo**: no tiene autenticación ni autorización.

- JSON Server **0.17.4** (fijado a propósito; `latest` en npm es una beta 1.x con otra semántica) + un middleware propio de validación.
- Misma base que el contrato: `http://localhost:3001/api/v1` (puerto configurable con `MOCK_API_PORT`).
- Errores con el formato del backend: `{ statusCode, message, error }`.

## Cómo iniciarlo

```bash
npm run dev:mock    # React (vite --mode mock) + JSON Server, juntos
```

O por separado: `npm run mock:api` (API) y `npx vite --mode mock` (web). `npm run dev` **no cambia**: sigue apuntando a `VITE_API_URL` (por defecto `http://localhost:3000/api/v1`).

`.env.mock` define `VITE_API_URL=http://localhost:3001/api/v1` y `VITE_ENABLE_AUTH_MOCK=true` (JSON Server no implementa `/auth`). Para entrar al panel usa `admin@riwi.io` (gestión) o `tl@riwi.io` (solo lectura) con cualquier contraseña; ver `docs/DEV_AUTH_MOCK.md`. Para volver al backend real basta usar `npm run dev`.

## Cómo funciona la persistencia

| Archivo | Rol |
| :--- | :--- |
| `db.seed.json` | Datos iniciales **versionados** (3 cohortes —1 activa—, 5 grupos, 5 usuarios TL/ADMIN + 50 coders, 9 asignaciones). No se modifica en ejecución. |
| `db.json` | Base **viva**. Se crea copiando el seed si no existe y se escribe en cada alta/edición. **Está en `.gitignore`**. |

`db.seed.json` incluye `meta.schemaVersion`. Si al arrancar el `db.json` existente tiene otra versión (esquema anterior), se respalda en `db.json.bak` (ignorado por Git) y se regenera desde el seed.

Los datos sobreviven a reinicios del servidor y recargas del navegador. El front no usa `localStorage` ni datos embebidos.

## Restaurar la base desde el seed

```bash
npm run mock:reset
```

Sobrescribe `db.json` con `db.seed.json` (detén antes el servidor si está corriendo, o reinícialo después: lee el archivo al arrancar). También sirve borrar `db.json` a mano: se regenera al arrancar.

## Endpoints

Del contrato (HU-06):

| Método y ruta | Respuestas |
| :--- | :--- |
| `GET /cohorts`, `GET /academic-groups` | 200 |
| `POST /cohorts` `{name, startDate, endDate}` | 201 · 400 · 409 (ya hay una activa) |
| `PATCH /cohorts/:id` `{startDate?, endDate?}` | 200 · 400 · 404 · 409 |
| `POST /academic-groups` `{name, type, cohortId}` | 201 · 400 · 404 (cohorte) |
| `POST /academic-groups/:id/tls` `{tlId}` | 201 · 400 · 404 · 409 |

**Solo del mock** (el contrato no los define; el front los marca como tales en `academic.service.ts`):

- `GET /users?role=TL` — Team Leaders candidatos (la especialidad es `tlArea`, del perfil).
- `GET /users?role=CODER[&academicGroupId=…]` — coders (integrantes) de un grupo. La relación persistente es `users.academicGroupId` (campo que el contrato ya define para el usuario); no hay endpoint nuevo.
- `GET /academic-group-tls` — asignaciones existentes.
- `specialty` (texto opcional) al crear un grupo, y devuelto en `GET /academic-groups`.
- `status` (`ACTIVE`|`FINISHED`) opcional en `POST` y `PATCH /cohorts`, para poder finalizar/reactivar y probar la regla de cohorte única activa.

Cualquier otra ruta responde 404, y otros métodos sobre las colecciones conocidas (DELETE, PUT…) responden 405.

## Reglas validadas

- Cohorte: `name` obligatorio, fechas ISO 8601 válidas, `endDate >= startDate`. `PATCH` solo admite `startDate`/`endDate`/`status` y valida contra los valores ya guardados.
- **Una sola cohorte activa** (solo en el mock): se rechaza con 409 crear una cohorte `ACTIVE`, reactivar una `FINISHED` o aplicar un `PATCH` que deje dos activas. Para crear una cohorte activa hay que finalizar antes la vigente (`PATCH` con `status: "FINISHED"`) o crearla explícitamente con `status: "FINISHED"`. El mensaje del 409 indica cuál es la activa.
- Grupo: `name`, `type` (`CLAN`|`ROUTE`), `cohortId` existente. Un grupo es un **salón completo**: no hay tamaños mínimo/máximo ni límite de integrantes (si el cliente los envía, se ignoran).
- Asignación: grupo existente, usuario existente con rol `TL`. **No lleva área**: la especialidad es `tlArea` del perfil del TL y la asignación no la modifica. Un mismo TL no puede repetirse en un grupo (409), se envíe o no un `area`, que el mock ignora.

## Supuestos provisionales

- Una cohorte nueva se guarda con `currentPhase: "BASIC"` y `status: "ACTIVE"` (si ya hay una activa: 409). Si se crea como `FINISHED`, la fase es `GRADUATED`. El contrato no confirma qué asigna el backend real.
- Seed: solo «Cohorte 6» está activa; «Cohorte 5» (terminó el 15-dic-2026) pasó a `FINISHED`/`GRADUATED` para cumplir la regla. Los coders son datos ficticios (`@example.com`).
- `specialty` es una extensión del mock; no forma parte de `CreateAcademicGroupPayload`.

## Limitaciones

- Sin autenticación/autorización: cualquiera puede llamar a la API.
- Una sola instancia: no está pensada para escrituras concurrentes (lowdb sobre un archivo).
- No hay eliminación, edición de grupos ni desasignación (tampoco existen en el contrato).
