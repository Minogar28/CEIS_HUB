# CEIS HUB — Frontend

Portal del Consejo Estudiantil de Ingeniería de Sistemas (UdeC). Sitio público + panel administrativo multi-empresa con control por roles y permisos.

## Stack tecnológico

| Capa | Tecnología |
|---|---|
| Framework | React 19 + TypeScript |
| Bundler | Vite 8 |
| Estilos | Tailwind CSS 4 (tema CSS-first con tokens `--color-*` en `src/index.css` + modo oscuro por clase) |
| Routing | React Router 7 (tabla declarativa + `React.lazy` por módulo) |
| Estado | React Context (`states/`) — sin Redux/Zustand |
| HTTP | `fetch` nativo (`services/http.ts`: `request` JSON, `requestBlob`, `upload` con progreso vía XHR) |
| Formularios | React Hook Form + Zod |
| Iconos / Notificaciones | lucide-react · sonner |

## Arquitectura

**Por capas + features autocontenidos.** La dependencia fluye en una sola dirección:

```
types/ → helpers/ → services/ → hooks/ → components/pages/
```

- **`pages/<modulo>/`** — cada módulo es una feature autocontenida: vista `index.tsx` (solo composición/presentación) + `components/` (UI propia), `hooks/` (toda la lógica y estado) y `helpers/` (funciones puras, schemas, constantes).
- **`services/`** — única capa que habla con el backend. Ningún componente llama HTTP directamente. Los nombres de campos son los mismos que devuelve la API (`firstName`, `lastName`, `publishedAt`, `startDate`…): no hay capa de traducción.
- **`states/`** — contextos globales (`AuthContext`, `ThemeContext`, `ScrollContext`). Los permisos vienen resueltos del backend (`user.permissions`); el frontend solo filtra navegación, **la seguridad real vive en el servidor**.
- **`routes/appRoutes.tsx`** — FUENTE ÚNICA DE VERDAD de navegación: alimenta el Router, los guards de permiso y el menú lateral (`useAppMenu`).
- **`layouts/`** — `DefaultLayout` (zona pública: `PublicHeader`/`PublicFooter`), `VerticalLayout` (panel: `LeftSideBar`/`Topbar`), `AuthLayout`, `PageHeader`; hooks de layout en `layouts/hooks/`.
- **`data/`** — contenido institucional estático que no se edita desde el panel (pensum, direcciones, comités).

## Árbol de carpetas

```
src/
├── assets/
├── components/          # UI compartida
│   ├── ui/              # primitivas agnósticas (Button, Input, Card, DataTable…)
│   └── auth/
├── config/api.ts        # API_URL (VITE_API_URL)
├── helpers/             # utils, apiError, permissions (SSOT), validations/
├── hooks/               # hooks globales (useAuth, usePaginatedList…)
├── layouts/             # DefaultLayout, VerticalLayout, PageHeader
│   ├── LeftSideBar/  Topbar/   PublicHeader.tsx  PublicFooter.tsx
│   └── hooks/           # useAppMenu, useSidebar, usePublicHeader
├── data/                # contenido estático (pensum, info institucional)
├── pages/               # features
│   └── <modulo>/
│       ├── index.tsx        # vista: solo JSX + su hook
│       ├── components/      # UI del módulo (sin lógica)
│       ├── hooks/           # estado + efectos + llamadas a services
│       ├── helpers/         # funciones puras, schemas zod, constantes
│       └── admin/           # vistas ruteadas del panel (seedbeds)
├── routes/              # routes.ts (paths), appRoutes.tsx (tabla), Router.tsx, ProtectedRoute.tsx
├── services/            # http.ts, <dominio>.service.ts
├── states/              # AuthContext, ThemeContext, ScrollContext
└── types/               # <modulo>.types.ts + api/auth/security
```

## Agregar un nuevo módulo

Ejemplo: módulo **proyectos** con página de panel.

1. **Tipos** — `src/types/proyectos.types.ts`.
2. **Permisos** — códigos en `src/helpers/permissions.ts` (`proyectos.read`, …) y en el backend (`seguridad.permisos` + `rol_permiso`).
3. **Service** — `src/services/proyecto.service.ts` usando `request` de `http.ts`.
4. **Feature** — `src/pages/proyectos/{index.tsx, components/, hooks/, helpers/}`: la lógica va en `hooks/useProyectos.ts`, la vista solo compone.
5. **Ruta** — una fila en `appRoutes.tsx` (`ADMIN_ROUTES` con `permission` + `menu`, o `PUBLIC_ROUTES`): el Router, el guard y el sidebar se generan solos.

Reglas rápidas: nada de lógica en `components/` ni HTTP fuera de `services/`; colores siempre por tokens (`ceis-*`, `surface-*`), nunca hex; imports con alias `@/`.

## Variables de entorno (`.env`)

```env
VITE_API_URL=/api        # el proxy de vite.config.ts lo manda al backend (:8090)
# VITE_PORT=5173         # puerto base del dev server; si esta ocupado Vite usa el siguiente
# VITE_BACKEND_PORT=8091 # override manual del puerto del backend para el proxy
```

- `ECONNREFUSED` en la consola de Vite = backend apagado. Levántalo con `npm run dev` en `BACKEND/` (puerto 8090).
- **Puertos ocupados:** el backend salta al siguiente libre y lo escribe en `BACKEND/.backend-port` (el proxy lo lee al arrancar — reinicia `npm run dev` si el backend cambió de puerto). Vite hace lo propio con `strictPort: false`. En dev el CORS del backend acepta cualquier `localhost:*`.
- Datos de demostración: `DEMO_USERS_PASSWORD=Demo1234 npm run db:seed:demo` en `BACKEND/` crea semilleros, noticias, eventos y las cuentas `superadmin@`, `admin@`, `editor@`, `estudiante@`, `tutor.sidca@`… (`@unicartagena.edu.co`) con esa contraseña.

## Scripts

```bash
npm run dev        # desarrollo (http://localhost:5173)
npm run build      # tsc + vite build
npm run lint       # eslint
npm test           # vitest: funciones puras de src/helpers
npm run test:e2e   # playwright: levanta el backend (:8191, BD <DB_NAME>_E2E) y el build con vite preview (:5183)
```
