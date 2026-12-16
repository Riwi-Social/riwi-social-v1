---
name: implementar-hu
description: >-
  Standard end-to-end procedure to implement a Riwi Social User Story (HU-01 to
  HU-32). Use whenever the user asks to implement, build, or work on a specific
  HU from PRODUCT_BACKLOG.md.
---

# Procedimiento Estándar para Implementar una HU

1. **Lectura de Contexto:**
   - Lee la `HU-XX` solicitada en `PRODUCT_BACKLOG.md` (historia, criterios de aceptación y checklist técnico).
   - Consulta las reglas aplicables en `docs/BUSINESS_RULES.md`.
   - Verifica los endpoints, DTOs, enums y eventos exactos en `contracts/api-and-events.md`.
2. **Plan Breve antes de Codificar:**
   - Lista los archivos a crear/modificar y confirma que no se rompen límites de módulos ni contratos congelados.
   - Si la HU involucra seguridad, concurrencia o WebSockets (`HU-07`, `HU-10`, `HU-12`, `HU-17`, `HU-20`, `HU-23`, `HU-29`), detalla explícitamente el manejo de permisos/estados antes de editar.
3. **Implementación:**
   - Activa las skills complementarias necesarias (`react-feature-builder`, `socketio-contract-handler`, `figma-design-to-code`, `modern-web-guidance`).
   - Escribe código en inglés y textos de UI en español (con soporte ES/EN solo en Perfil, Showcase y CV).
4. **Verificación Obligatoria:**
   - Ejecuta `npx tsc --noEmit` y `npm run build` (y tests si existen).
   - Confirma punto por punto cada criterio de aceptación de la HU y reporta los archivos modificados.
