// Servidor simulado (JSON Server 0.17.4) para HU-06. SOLO desarrollo.
// No implementa autenticación ni autorización. Persiste en mock-server/db.json.
import { copyFileSync, existsSync, readFileSync, renameSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import jsonServer from 'json-server';

const dir = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(dir, 'db.json');
const SEED_PATH = path.join(dir, 'db.seed.json');
const PORT = Number(process.env.MOCK_API_PORT ?? 3001);
const BASE = '/api/v1';

const SCHEMA_VERSION = JSON.parse(readFileSync(SEED_PATH, 'utf8')).meta?.schemaVersion;

function readSchemaVersion() {
  try {
    return JSON.parse(readFileSync(DB_PATH, 'utf8')).meta?.schemaVersion;
  } catch {
    return undefined;
  }
}

if (!existsSync(DB_PATH)) {
  copyFileSync(SEED_PATH, DB_PATH);
  console.log('[mock-api] db.json no existía: creado desde db.seed.json');
} else if (readSchemaVersion() !== SCHEMA_VERSION) {
  // db.json de una versión anterior del esquema (p. ej. con tamaños de equipo): se respalda y se regenera.
  renameSync(DB_PATH, `${DB_PATH}.bak`);
  copyFileSync(SEED_PATH, DB_PATH);
  console.log('[mock-api] db.json tenía un esquema anterior: respaldado en db.json.bak y regenerado desde db.seed.json');
}

const GROUP_TYPES = ['CLAN', 'ROUTE'];
const COHORT_STATUSES = ['ACTIVE', 'FINISHED'];
const READ_COLLECTIONS = ['cohorts', 'academic-groups', 'users', 'academic-group-tls'];

const server = jsonServer.create();
const router = jsonServer.router(DB_PATH);
const db = router.db;

const fail = (res, statusCode, message, error) =>
  res.status(statusCode).json({ statusCode, message, error });
const badRequest = (res, message) => fail(res, 400, message, 'Bad Request');
const notFound = (res, message) => fail(res, 404, message, 'Not Found');
const conflict = (res, message) => fail(res, 409, message, 'Conflict');

const isObject = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);
const isNonEmptyString = (v) => typeof v === 'string' && v.trim().length > 0;
const parseDate = (v) => {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}/.test(v)) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
};

// REGLA DE NEGOCIO (solo aplicada en el mock): a lo sumo UNA cohorte ACTIVE a la vez.
const otherActiveCohort = (exceptId) =>
  db.get('cohorts').find((c) => c.status === 'ACTIVE' && c.id !== exceptId).value();
const activeConflict = (res, active) =>
  conflict(res, `Ya existe una cohorte activa («${active.name}»). Solo puede haber una cohorte activa a la vez: finalízala antes de activar o crear otra.`);

function createCohort(body, res) {
  const errors = [];
  if (!isNonEmptyString(body.name)) errors.push('name es obligatorio');
  const start = parseDate(body.startDate);
  const end = parseDate(body.endDate);
  if (!start) errors.push('startDate debe ser una fecha ISO 8601 válida');
  if (!end) errors.push('endDate debe ser una fecha ISO 8601 válida');
  if (start && end && end < start) errors.push('endDate debe ser mayor o igual a startDate');
  // `status` es una extensión SOLO del mock (el contrato no lo confirma al crear).
  if ('status' in body && !COHORT_STATUSES.includes(body.status)) {
    errors.push(`status debe ser uno de: ${COHORT_STATUSES.join(', ')}`);
  }
  if (errors.length) return badRequest(res, errors);
  const status = body.status ?? 'ACTIVE';
  if (status === 'ACTIVE') {
    const active = otherActiveCohort(null);
    if (active) return activeConflict(res, active);
  }
  const cohort = {
    id: randomUUID(),
    name: body.name.trim(),
    startDate: start.toISOString(),
    endDate: end.toISOString(),
    // Supuesto provisional: el contrato real no confirma qué valores asigna el backend.
    currentPhase: status === 'ACTIVE' ? 'BASIC' : 'GRADUATED',
    status,
  };
  db.get('cohorts').push(cohort).write();
  return res.status(201).json(cohort);
}

function patchCohort(id, body, res) {
  const cohort = db.get('cohorts').find({ id }).value();
  if (!cohort) return notFound(res, `Cohorte ${id} no encontrada`);
  // `status` es una extensión SOLO del mock (permite finalizar/reactivar para probar la regla de una sola activa).
  const allowed = ['startDate', 'endDate', 'status'];
  const extra = Object.keys(body).filter((k) => !allowed.includes(k));
  const errors = [];
  if (extra.length) errors.push(`Campos no permitidos: ${extra.join(', ')}`);
  if (!allowed.some((k) => k in body)) errors.push('Se requiere startDate, endDate y/o status');
  if ('status' in body && !COHORT_STATUSES.includes(body.status)) {
    errors.push(`status debe ser uno de: ${COHORT_STATUSES.join(', ')}`);
  }
  const startRaw = 'startDate' in body ? body.startDate : cohort.startDate;
  const endRaw = 'endDate' in body ? body.endDate : cohort.endDate;
  const start = parseDate(startRaw);
  const end = parseDate(endRaw);
  if (!start) errors.push('startDate debe ser una fecha ISO 8601 válida');
  if (!end) errors.push('endDate debe ser una fecha ISO 8601 válida');
  if (start && end && end < start) errors.push('endDate debe ser mayor o igual a startDate');
  if (errors.length) return badRequest(res, errors);
  const status = 'status' in body ? body.status : cohort.status;
  if (status === 'ACTIVE') {
    const active = otherActiveCohort(id);
    if (active) return activeConflict(res, active);
  }
  const updated = { ...cohort, startDate: start.toISOString(), endDate: end.toISOString(), status };
  db.get('cohorts').find({ id }).assign(updated).write();
  return res.status(200).json(updated);
}

function createGroup(body, res) {
  const errors = [];
  if (!isNonEmptyString(body.name)) errors.push('name es obligatorio');
  if (!GROUP_TYPES.includes(body.type)) errors.push(`type debe ser uno de: ${GROUP_TYPES.join(', ')}`);
  if (!isNonEmptyString(body.cohortId)) errors.push('cohortId es obligatorio');
  // `specialty` es una extensión SOLO del mock (no existe en el contrato real).
  if ('specialty' in body && body.specialty != null && typeof body.specialty !== 'string') {
    errors.push('specialty debe ser texto');
  }
  if (errors.length) return badRequest(res, errors);
  if (!db.get('cohorts').find({ id: body.cohortId }).value()) {
    return notFound(res, `Cohorte ${body.cohortId} no encontrada`);
  }
  const group = {
    id: randomUUID(),
    cohortId: body.cohortId,
    name: body.name.trim(),
    type: body.type,
    specialty: typeof body.specialty === 'string' ? body.specialty.trim() : '',
  };
  db.get('academic-groups').push(group).write();
  return res.status(201).json(group);
}

function assignTl(groupId, body, res) {
  const group = db.get('academic-groups').find({ id: groupId }).value();
  if (!group) return notFound(res, `Grupo académico ${groupId} no encontrado`);
  const errors = [];
  if (!isNonEmptyString(body.tlId)) errors.push('tlId es obligatorio');
  if (errors.length) return badRequest(res, errors);
  const user = db.get('users').find({ id: body.tlId }).value();
  if (!user) return notFound(res, `Usuario ${body.tlId} no encontrado`);
  if (user.role !== 'TL') return badRequest(res, 'El usuario indicado no tiene rol TL');
  // La especialidad del TL sale de su perfil (users.tlArea): la asignación no lleva `area`
  // (si el cliente la envía, se ignora; el perfil del TL nunca se modifica).
  // Clave de duplicado: grupo + Team Leader.
  if (db.get('academic-group-tls').find({ academicGroupId: groupId, tlId: body.tlId }).value()) {
    return conflict(res, 'Este Team Leader ya está asignado a este grupo');
  }
  const assignment = { id: randomUUID(), academicGroupId: groupId, tlId: body.tlId };
  db.get('academic-group-tls').push(assignment).write();
  return res.status(201).json(assignment);
}

// Valida y enruta todo lo que escribe; deja pasar solo las lecturas permitidas al router.
function api(req, res, next) {
  const segments = req.path.split('/').filter(Boolean);
  const [resource, id, sub] = segments;
  const body = isObject(req.body) ? req.body : {};

  if (req.method === 'GET' || req.method === 'HEAD') {
    if (segments.length === 1 && READ_COLLECTIONS.includes(resource)) return next();
    return notFound(res, `Ruta no disponible en el mock: ${req.method} ${req.originalUrl}`);
  }

  if (req.method === 'POST' && segments.length === 1 && resource === 'cohorts') return createCohort(body, res);
  if (req.method === 'PATCH' && segments.length === 2 && resource === 'cohorts') return patchCohort(id, body, res);
  if (req.method === 'POST' && segments.length === 1 && resource === 'academic-groups') return createGroup(body, res);
  if (req.method === 'POST' && segments.length === 3 && resource === 'academic-groups' && sub === 'tls') {
    return assignTl(id, body, res);
  }

  const known = [...READ_COLLECTIONS].includes(resource);
  return known
    ? fail(res, 405, `Método ${req.method} no permitido en ${req.path}`, 'Method Not Allowed')
    : notFound(res, `Ruta no disponible en el mock: ${req.method} ${req.originalUrl}`);
}

server.use(BASE, jsonServer.defaults({ logger: true }), jsonServer.bodyParser, api, router);

// Errores no controlados (p. ej. JSON malformado) con el mismo formato que el backend real.
server.use((err, _req, res, _next) => {
  const status = err.status ?? err.statusCode ?? 500;
  fail(res, status, status === 400 ? 'JSON inválido' : 'Error interno del mock', status === 400 ? 'Bad Request' : 'Internal Server Error');
});

server.listen(PORT, () => {
  console.log(`[mock-api] Escuchando en http://localhost:${PORT}${BASE}  (DB: ${DB_PATH})`);
});
