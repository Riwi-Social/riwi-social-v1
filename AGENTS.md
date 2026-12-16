# AGENTS.md — Riwi Social Frontend (Guía para Agentes y VS Code)

Este archivo replica las reglas base del proyecto para herramientas compatibles con `AGENTS.md` (VS Code, Codex, Cursor, etc.). Ver también `GEMINI.md`, `contracts/api-and-events.md`, `docs/BUSINESS_RULES.md` y `PRODUCT_BACKLOG.md`.

## Stack
- React 19 + TypeScript (`strict: true`) + Vite + Tailwind CSS v4 + TanStack Query v5 + Zustand + Socket.IO Client + Jitsi Meet IFrame API.

## Reglas Obligatorias
1. **Estado:** Server state en TanStack Query (`queryKeys` jerárquicas); sesión/UI/idioma de perfil en Zustand; formularios en estado local.
2. **HTTP:** Usar exclusivamente `src/services/api/api-client.ts` (inyecta Bearer JWT, maneja `401` limpiando sesión sin bucles y `403` con feedback visual).
3. **Socket.IO:** Solo Chat y Notificaciones. Usar `SocketProvider` y hooks (`useChatSocket`, `useNotificationsSocket`) limpiando listeners en `useEffect`. Implementar idempotencia con `clientMessageId` (UUID temporal + optimistic update).
4. **Imágenes:** Subida directa a S3 vía Presigned URL (`useS3Upload`). Nunca enviar base64 o multipart al backend.
5. **Reglas de Negocio en UI:**
   - Ocultar/deshabilitar botón de editar post al vencer los 10 minutos (`RN-08`).
   - Los posts en `UNDER_REVIEW` no aparecen en el feed hasta aprobación manual (`RN-09`).
   - Un `GRADUATE` no puede iniciar chats 1 a 1 con `CODER` activos, solo responder (`RN-12`).
   - El selector `ES/EN` aplica solo a Perfil, `/showcase/:token` y CV PDF (`RN-14`).
6. **Verificación:** Correr `npx tsc --noEmit` y `npm run build` antes de cerrar cada tarea.
