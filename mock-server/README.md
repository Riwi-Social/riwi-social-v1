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

El modo mock solo cambia una variable: `.env.mock` define `VITE_API_URL=http://localhost:3001/api/v1`. Para volver al backend real basta usar `npm run dev`.

## Cómo funciona la persistencia

| Archivo | Rol |
| :--- | :--- |
| `db.seed.json` | Datos iniciales **versionados** (3 cohortes, 5 grupos, 5 usuarios, 9 asignaciones). No se modifica en ejecución. |
| `db.json` | Base **viva**. Se crea copiando el seed si no existe y se escribe en cada alta/edición. **Está en `.gitignore`**. |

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
| `POST /cohorts` `{name, startDate, endDate}` | 201 · 400 |
| `PATCH /cohorts/:id` `{startDate?, endDate?}` | 200 · 400 · 404 |
| `POST /academic-groups` `{name, type, cohortId, minTeamSize, maxTeamSize}` | 201 · 400 · 404 (cohorte) |
| `POST /academic-groups/:id/tls` `{tlId, area}` | 201 · 400 · 404 · 409 |

**Solo del mock** (el contrato no los define; el front los marca como tales en `academic.service.ts`):

- `GET /users?role=TL` — Team Leaders candidatos.
- `GET /academic-group-tls` — asignaciones existentes.
- `specialty` (texto opcional) al crear un grupo, y devuelto en `GET /academic-groups`.

Cualquier otra ruta responde 404, y otros métodos sobre las colecciones conocidas (DELETE, PUT…) responden 405.

## Reglas validadas

- Cohorte: `name` obligatorio, fechas ISO 8601 válidas, `endDate >= startDate`. `PATCH` solo admite `startDate`/`endDate` y valida contra los valores ya guardados.
- Grupo: `name`, `type` (`CLAN`|`ROUTE`), `cohortId` existente, tamaños enteros positivos con `max >= min`.
- Asignación: grupo existente, usuario existente con rol `TL`, `area` (`DEV`|`HSE`|`ENGLISH`) y **un mismo TL no puede repetirse en un grupo, sea cual sea el área** (409). El área no tiene que coincidir con la del perfil del TL.

## Supuestos provisionales

- Una cohorte nueva se guarda con `currentPhase: "BASIC"` y `status: "ACTIVE"`. El contrato no confirma qué asigna el backend real.
- `specialty` es una extensión del mock; no forma parte de `CreateAcademicGroupPayload`.

## Limitaciones

- Sin autenticación/autorización: cualquiera puede llamar a la API.
- Una sola instancia: no está pensada para escrituras concurrentes (lowdb sobre un archivo).
- No hay eliminación, edición de grupos ni desasignación (tampoco existen en el contrato).
