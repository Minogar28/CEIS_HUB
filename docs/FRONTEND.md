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
| Iconos / Notificaciones | lucide-react (única librería; el logo de WhatsApp va en línea) · sonner |
| Diagramas | React Flow (`@xyflow/react`): malla curricular descargable en PNG |
| Efectos | Componentes de React Bits copiados en `components/reactbits/` (BranchedMenu, SpotlightCard, PulseHeart, PeekRating, Lanyard, ChromaGrid, Stepper, FoldSend, ProfileCard, ReflectiveCard…) |

## Arquitectura

**Por capas + features autocontenidos.** La dependencia fluye en una sola dirección:

```
types/ → helpers/ → services/ → hooks/ → components/pages/
```

- **`pages/<modulo>/`** — cada módulo es una feature autocontenida: vista `index.tsx` (solo composición/presentación) + `components/` (UI propia), `hooks/` (toda la lógica y estado) y `helpers/` (funciones puras, schemas, constantes).
- **`services/`** — única capa que habla con el backend. Ningún componente llama HTTP directamente. Los nombres de campos son los mismos que devuelve la API (`firstName`, `lastName`, `publishedAt`, `startDate`…): no hay capa de traducción.
- **`states/`** — contextos globales (`AuthContext`, `ThemeContext`, `ScrollContext`). Los permisos vienen resueltos del backend (`user.permissions`); el frontend solo filtra navegación, **la seguridad real vive en el servidor**.
- **`routes/appRoutes.tsx`** — FUENTE ÚNICA DE VERDAD de navegación del panel: alimenta el Router, los guards de permiso y el menú lateral (`useAppMenu`).
- **`routes/publicNav.ts`** — las páginas públicas (`PUBLIC_PAGES`): nombre, descripción, ícono y grupo. De ahí salen la barra superior y la paleta de comandos.
- **Datos del servidor compartidos** (pie, contenido de las páginas, catálogos): `hooks/createSharedResource.ts`, un pedido por pestaña.
- **Hooks sin JSX:** devuelven datos (`icon: 'arrow'`, `decor: 'logo'`) y el componente decide qué pintar.
- **Colores:** tokens en `index.css` (`ceis-*`, `circuit`, `night`, `footer-*`, `whatsapp`, `danger` para errores). Los botones principales son de un solo color.
- **Enlaces con aspecto de botón:** `buttonClasses()` (`components/ui/buttonStyles.ts`). Nunca un `<button>` dentro de un `<a>`.
- **Diálogos:** `Modal` / `ConfirmDialog` dan nombre, descripción y gestión de foco. Otro diálogo usa `useDialogFocus` (entra, no sale con Tab, vuelve a quien lo abrió) y `useEscapeKey`, que solo atiende a la capa de arriba. En confirmaciones destructivas el foco empieza en «Cancelar».
- **Detalle con dirección propia:** `/noticias/:id?` y `/eventos/:id?` (id o slug). El listado no se desmonta; `useContentDetail` abre el detalle, distingue «no existe» de «falló el servidor» y al cerrar vuelve atrás. Se enlaza con `detailPath()`; desde el propio listado, con `state={FROM_LIST}`.
- **`components/dusk/`** — Carousel y su variante coverflow (`CoverflowCarousel`, `CoverflowGallery`; DuskUI, adaptados) y HyperText (propia, con la API de DuskUI). Los de React Bits siguen en `components/reactbits/` en `.jsx`; se pasan a `.tsx` cuando se cambian.
- **`layouts/`** — `DefaultLayout` (zona pública: `PublicHeader`/`PublicFooter`), `VerticalLayout` (panel: `LeftSideBar`/`Topbar`), `AuthLayout`, `PageHeader`; hooks de layout en `layouts/hooks/`.
- **Botón «Panel»:** `canUsePanel` (`helpers/permissions.ts`) lo muestra a toda cuenta con algún permiso distinto de los
  de un estudiante (`seedbeds.read`, `documents.read`). Así un tutor, un editor o un rol nuevo llegan al panel sin
  tocar código, y el menú lateral les muestra solo lo que su rol permite.
- **`data/`** — solo catálogos fijos (áreas del pensum). El contenido de las páginas y del pie **no** está en el código: sale de la BD (`/site`) y mientras llega se ve el esqueleto.

### Sesión

Los tokens viven en cookies `HttpOnly`; el frontend solo guarda el usuario para pintar sin esperar. Ante un 401, `http.ts` renueva la sesión una sola vez aunque fallen varias peticiones (`services/session.ts`) y repite la petición.

### Tablas y listados

- Toda tabla usa `DataTable` con `<Pagination />` en `footer`; la paginación se ve siempre, también con una sola página (solo se oculta si la carga falló).
- `DataTable` pide `label` (nombre accesible) y distingue cuatro estados: cargando, error con «Reintentar», «aún no hay registros» y «ningún registro coincide» con «Limpiar filtros» (`helpers/tableState.ts`). Con un listado paginado basta `{...tableProps(list)}`; en las paginadas en el cliente se pasan `error`, `onRetry`, `isFiltered` y `onClearFilters`.
- Columnas: la de botones se llama `actions` (queda fija a la derecha); `numeric` alinea cifras; `primary` marca la que identifica la fila (por defecto la primera). En móvil cada fila se apila (`.ceis-table` en `components/ui/DataTable.css`).
- Encima solo va `<TableToolbar search filters />`: un buscador y **un único icono de filtros** (`FilterMenu`) que abre los de esa tabla. No se ponen desplegables sueltos.
- Las acciones de cada fila son `IconButton` (`label` obligatorio, `danger` para eliminar); no se arman botones de icono a mano.
- El pie de un modal de formulario es `<ModalActions onCancel onConfirm confirmLabel busy />`.
- Las páginas públicas con listados (noticias, eventos, pensum, guía de estudio) usan la misma `TableToolbar`: los filtros van
  en el icono de filtros y el cambio de vista (`ViewSwitch`) al lado. Para opciones de texto excluyentes, `SegmentedControl`.
- El estado de crear, editar y eliminar sale de `useCrudResource`; la vista elegida (cuadrícula, lista, calendario) se recuerda con `useStoredChoice`.

## Árbol de carpetas

```
src/
├── assets/
├── components/          # UI compartida
│   ├── ui/              # primitivas agnósticas (Button, Input, Card, DataTable…)
│   ├── reactbits/       # componentes de React Bits adaptados (jsx + css + d.ts)
│   ├── effects/         # CircuitBackdrop, GlowCard, Reveal, UserCursor
│   ├── reactions/       # corazón y estrellas (useReactions)
│   ├── account/         # menú de la cuenta y cambio de contraseña
│   └── auth/  ceis/  charts/  media/
├── config/api.ts        # API_URL (VITE_API_URL)
├── helpers/             # utils, apiError, permissions (SSOT), validations/
├── hooks/               # hooks globales (useAuth, usePaginatedList…)
├── layouts/             # DefaultLayout, VerticalLayout, PageHeader
│   ├── LeftSideBar/  Topbar/   PublicHeader.tsx  PublicFooter.tsx
│   └── hooks/           # useAppMenu, useSidebar, usePublicHeader
├── data/                # colores por defecto de las áreas (los catálogos están en la BD)
├── pages/               # features
│   └── <modulo>/
│       ├── index.tsx        # vista: solo JSX + su hook
│       ├── components/      # UI del módulo (sin lógica)
│       ├── hooks/           # estado + efectos + llamadas a services
│       ├── helpers/         # funciones puras, schemas zod, constantes
│       └── admin/           # vistas del panel junto a su página pública (about, curriculum, events, news, seedbeds, studyguide)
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
npm test           # vitest: funciones puras y contrato con el backend
npm run test:e2e   # playwright: levanta el backend (:8191, BD <DB_NAME>_E2E) y el build con vite preview (:5183)
```
## Cuentas de acceso (solo desarrollo)

| Cuenta | Correo |
|---|---|
| Superadministrador | superadmin@unicartagena.edu.co |
| Administrador CEIS | admin@unicartagena.edu.co |
| Editor de contenidos | editor@unicartagena.edu.co |
| Estudiante | estudiante@unicartagena.edu.co |
| Tutor SIDCA | tutor.sidca@unicartagena.edu.co |
| Tutor GIA | tutor.gia@unicartagena.edu.co |

- Contraseña en desarrollo: la indicada en DEMO_USERS_PASSWORD al ejecutar `npm run db:seed:demo`.
- Contraseña en pruebas E2E: Secreta123.
- Superadministrador propio: SEED_ADMIN_EMAIL y SEED_ADMIN_PASSWORD de `BACKEND/.env`.
