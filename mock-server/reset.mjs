// Restaura mock-server/db.json desde db.seed.json (descarta los datos creados en desarrollo).
import { copyFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
copyFileSync(path.join(dir, 'db.seed.json'), path.join(dir, 'db.json'));
console.log('[mock-api] db.json restaurado desde db.seed.json');
