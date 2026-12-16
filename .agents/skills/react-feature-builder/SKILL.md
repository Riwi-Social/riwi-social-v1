---
name: react-feature-builder
description: >-
  Creates or extends a frontend feature module in src/modules/<feature>/ following
  Riwi Social's React 19, TypeScript strict, Tailwind CSS v4, TanStack Query v5,
  and Zustand conventions. Use whenever building new pages, components, hooks, or
  feature services in riwi-social-frontend.
---

# React Feature Builder — Riwi Social

## Target Directory Structure

Every feature under `src/modules/<feature>/` must follow this layout:

```text
src/modules/<feature>/
├── pages/        # Route-level screens (consume layouts and feature hooks)
├── components/   # Feature-specific UI components
├── hooks/        # TanStack Query hooks (useQuery / useMutation) and socket hooks
├── services/     # API calls using src/services/api/api-client.ts
└── types/        # DTOs synced with contracts/api-and-events.md
```

### Module Boundaries (Anti-Coupling)
- `src/modules/*` may import from `src/components/`, `src/services/`, `src/store/`, and `src/shared/`.
- Never import internal `components/` or `hooks/` from another feature module (`src/modules/<other>/`). If something is needed by 2+ modules, extract it to `src/components/ui/` or `src/shared/`.

## Steps

1. Check `contracts/api-and-events.md` and `docs/BUSINESS_RULES.md` for the exact DTOs, endpoints, enums, and role rules of the feature.
2. Define strict TypeScript interfaces in `types/` matching the backend contract (`camelCase` JSON, exact enum values like `ProjectRole = 'LEADER' | 'DEVELOPER'`).
3. Implement API functions in `services/` using `api-client.ts` (never raw `fetch` with manual tokens).
4. Create TanStack Query hooks in `hooks/` with hierarchical `queryKeys` (e.g. `['posts', { scope, groupId }]`, `['projects', { cohortId, groupId }]`) and proper cache invalidation on mutations.
5. Build components and pages using Tailwind CSS v4 tokens and `src/components/ui/` primitives:
   - Always implement `loading`, `empty`, and `error` states.
   - Respect `MainLayout` 3-column desktop / 1-column mobile responsiveness.
   - Apply ES/EN switcher (`profileLangStore`) ONLY in Profile, `/showcase/:token`, and CV PDF download (`RN-14`).
6. Run `npx tsc --noEmit` and `npm run build` to verify zero type or build errors.
