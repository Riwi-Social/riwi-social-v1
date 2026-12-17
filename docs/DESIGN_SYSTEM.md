# Design System — Riwi Social

Guía visual y técnica para mantener consistencia en **modo claro y modo oscuro** en todos los módulos de `src/modules/`.

---

## 1. Paleta de Marca (Riwi)

| Token Tailwind | Light Mode | Dark Mode | Uso |
| :--- | :--- | :--- | :--- |
| `bg-riwi-primary` / `text-riwi-primary` | `#6b5cff` | `#7c6fff` | Botones primarios, enlaces activos, acento `</>` del logo |
| `hover:bg-riwi-primary-hover` | `#5746e8` | `#6b5cff` | Hover de acciones primarias |
| `bg-riwi-soft` | `#f3f1ff` | `rgb(124 111 255 / 0.16)` | Pills, tags técnicos, ítem activo de navegación |
| `text-riwi-dark` | `#181e4b` | `#ffffff` | Palabra `Riwi` del logo y títulos de marca |
| `bg-riwi-accent` / `text-riwi-accent` | `#5acca4` | `#5acca4` | Indicador en línea, badges de logro/acento |

---

## 2. Tokens Semánticos (Obligatorios)

> **Regla:** Prohibido hardcodear colores (`bg-white`, `bg-slate-900`, `text-gray-600`) en pantallas o módulos nuevos. Usar siempre los tokens semánticos de `src/index.css` para que el cambio Light/Dark funcione automáticamente.

### Superficies y Bordes
- `bg-app`: Fondo general de la aplicación (`#f8f9fc` / `#0b0e17`)
- `bg-surface`: Tarjetas, paneles laterales, inputs (`#ffffff` / `#131826`)
- `bg-muted`: Contenedores secundarios, skeletons, hover sutil (`#f1f3f9` / `#1b2236`)
- `bg-elevated`: Dropdowns, popovers, toasts (`#ffffff` / `#1a2135`)
- `border-subtle`: Bordes estándar (`#e6e8f0` / `#252d45`)
- `border-strong`: Bordes con énfasis (`#cbd2e1` / `#354061`)

### Tipografía (`Space Grotesk` + `Open Sans`)
- `font-display` (`h1`, `h2`, `h3`): **Space Grotesk** para titulares de marca y encabezados
- `font-sans` (`body`): **Open Sans** para textos de lectura, formularios, etiquetas y UI
- `text-fg`: Títulos y texto principal
- `text-fg-secondary`: Cuerpo de posts y descripciones
- `text-fg-muted`: Metadatos, fechas, placeholders y subtítulos

### Estados Semánticos
- Éxito: `text-status-success`, `bg-status-success-soft`
- Advertencia: `text-status-warning`, `bg-status-warning-soft`
- Error: `text-status-danger`, `bg-status-danger-soft`
- Información: `text-status-info`, `bg-status-info-soft`

---

## 3. Primitivos UI Compartidos (`@/components/ui`)

Importar desde `@/components/ui` antes de crear componentes nuevos:

| Componente | Uso principal |
| :--- | :--- |
| `RiwiLogo` | Logo oficial `</Riwi> Social` en `.webp` con cambio automático Light/Dark (`size`, `showTagline`, `inverted`) |
| `ThemeToggle` | Conmutador Light/Dark conectado a `useUiStore` |
| `Button` | Variantes `primary`, `secondary`, `outline`, `ghost`, `danger` + `isLoading` |
| `Input` | Campo accesible con `label`, `hint`, `error`, `leftIcon`, `rightElement` |
| `Card` | Contenedor estándar `rounded-2xl border-subtle bg-surface` |
| `Badge` | Etiquetas de rol, skills y estados (`default`, `primary`, `accent`, `success`, `warning`, `danger`, `info`) |
| `Avatar` | Imagen con fallback automático a iniciales e indicador `online` |
| `Skeleton` | Placeholders animados para estado `loading` |
| `EmptyState` | Estado vacío estándar con ícono, título, descripción y acción opcional |
| `ErrorState` | Estado de error estándar con botón `Reintentar` |
| `ToastBanner` | Notificaciones flotantes globales controladas por `useUiStore().showToast(...)` |

---

## 4. Reglas Rápidas de Layout y UI

- **Mobile-First obligatorio:** Diseñar y maquetar primero para viewport móvil (`< 640px`, 1 columna, sin scroll horizontal, áreas táctiles cómodas `>= 40px` y formularios/acciones a ancho completo) y escalar progresivamente hacia tablet y escritorio con `sm:`, `md:` y `lg:`.
- **Radios:** `rounded-2xl` para cards y modales; `rounded-xl` para botones, inputs e ítems de menú; `rounded-full` para avatares, badges y pills.
- **Íconos:** Usar exclusivamente `lucide-react` (`h-4 w-4` o `h-5 w-5` con `aria-hidden="true"`).
- **Estados obligatorios:** Toda vista asíncrona debe renderizar `Skeleton` (`loading`), `EmptyState` (`empty`) y `ErrorState` (`error`).
- **Dark Mode:** Se controla mediante `useUiStore` (`theme`, `toggleTheme`, `setTheme`) aplicando la clase `.dark` en `<html>`.
