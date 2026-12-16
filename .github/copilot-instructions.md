# GitHub Copilot Instructions — Riwi Social Frontend

Sigue estrictamente las convenciones definidas en `AGENTS.md`, `contracts/api-and-events.md` y `docs/BUSINESS_RULES.md`.

- Usa **React 19 + TypeScript estricto (`strict: true`) + Tailwind CSS v4**.
- Mantén la arquitectura feature-based en `src/modules/<feature>/` (`pages/`, `components/`, `hooks/`, `services/`, `types/`).
- Usa **TanStack Query** para datos remotos y **Zustand** solo para sesión (`authStore`), UI (`uiStore`) e idioma de perfil (`profileLangStore`).
- Nunca instancies Socket.IO dentro de un componente; consume `SocketProvider`.
- Nunca subas imágenes en base64 o multipart al backend; usa el flujo S3 Presigned URL.
- Escribe código en inglés y textos de UI en español (con soporte `ES/EN` solo en Perfil, Showcase y CV).
- Respeta los enums exactos de `contracts/api-and-events.md` (`ProjectRole: LEADER | DEVELOPER`, `TlArea: DEV | HSE | ENGLISH`, etc.).
