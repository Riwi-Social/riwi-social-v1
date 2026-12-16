---
name: sincronizar-contratos
description: >-
  Audits and synchronizes REST DTOs, enums, and Socket.IO event payloads between
  contracts/api-and-events.md and src/shared/types/ (or module types). Use
  whenever an endpoint, enum, or WebSocket payload changes.
---

# Sincronizar Contratos Front/Back — Riwi Social

1. Lee `contracts/api-and-events.md` como fuente de verdad.
2. Compara los tipos e interfaces en `src/shared/types/` y `src/modules/*/types/` contra los endpoints y payloads documentados.
3. Verifica que los enums coincidan exactamente (`Role`, `TlArea`, `PostStatus`, `ProjectType`, `ProjectVisibility`, `ProjectStatus`, `ProjectRole`, `ProjectMemberStatus`, `ConversationType`).
4. Si se agregó o modificó un campo en el backend o frontend:
   - Actualiza `contracts/api-and-events.md`.
   - Actualiza los tipos TypeScript afectados.
   - Ejecuta `npx tsc --noEmit` para detectar cualquier componente o hook desalineado.
5. Resume el diff de contrato para que el equipo lo replique en el otro repositorio (`riwi-social-backend` / `riwi-social-frontend`).
