# Plan de desarrollo e implementación — CEIS HUB

> Documento de análisis para revisar **antes** de ejecutar. Cruza lo que existe hoy en
> `BACKEND/` (Express 5 + Sequelize + PostgreSQL) y la BD (`schema.sql`, schema `seguridad`)
> con lo que el `FRONTEND/` (React 19 + Vite + TS) ya consume a través de su capa mock,
> y propone un plan por fases siguiendo el patrón **Routes → Middlewares → Controllers →
> Services → Repositories → Models**.
>
> Fuente de verdad del contrato HTTP: `BACKEND/API_CONTRACT.md`. Este plan no lo reemplaza:
> dice **en qué orden y con qué estructura** se implementa.
>
> Fecha del análisis: 2026-12-17.

---

## Estado de ejecución (actualizado 2026-12-17)

| Fase | Estado | Notas |
|---|---|---|
| 0. Fundaciones | ✅ | Config validada con zod, migraciones/seeders con umzug, `AppError`, paginación, auditoría, Jest |
| 1. Auth y seguridad | ✅ | `/auth/*` completo (me, recuperación, invitación por correo), `/users`, `/roles` con permisos y protecciones |
| 2. Mesa Directiva | ✅ | Piloto del patrón por capas |
| 3. Semilleros | ✅ | Tutores, integrantes, proyectos, postulaciones; política `manage_own` |
| 4. Documentos | ✅ | Almacenamiento local o Google Drive, magic numbers, vista previa firmada |
| 5. Contenido | ✅ | Noticias, eventos con inscripciones (sin sobrecupo concurrente), contacto |
| 6. Dashboard | ✅ | `GET /dashboard/stats` según permisos. El reseteo de mocks de Configuración se retiró; ahora muestra el estado real de la API |
| Frontend | ✅ | Campos estandarizados con la API, capa mock eliminada, panel de noticias/eventos/contacto, Vitest |
| 7. Endurecimiento | ◐ | Hecho: helmet, rate limit, honeypot, CORS, E2E contra backend real. **Pendiente:** docker-compose y CI (Docker no estaba disponible para probarlo) |

Verificación: backend 69 pruebas de integración · frontend 15 unitarias + 39 E2E · `lint` y `build` limpios.
Datos de demostración: `npm run db:seed:demo` en `BACKEND/`.

---

## 1. Resumen ejecutivo

| Área | Estado | Comentario |
|---|---|---|
| Frontend | ~85 % | UI completa de auth, seguridad, semilleros, documentos y mesa directiva, todo contra mocks (`VITE_USE_MOCKS=true`). Noticias, eventos, plan de estudios, contacto y "Sobre el CEIS" usan **datos estáticos** sin service ni contrato. |
| Backend | ~20 % | Solo existe el módulo `seguridad`: login/register y CRUD genérico de 7 tablas. **Sin capa Services, sin middlewares, sin validación, sin autenticación en los CRUD.** |
| Base de datos | ~25 % | 7 tablas del schema `seguridad`. Faltan todas las tablas de dominio, `password_resets`, auditoría y el sistema de migraciones. |
| Integración real front ↔ back | ~5 % | Solo `POST /auth/login` funciona de punta a punta. El resto no coincide en rutas, verbos o forma de respuesta. |

**Riesgo crítico (P0):** hoy cualquier cliente sin token puede llamar `POST /api/usuarios`,
`POST /api/usuario-rol` o `POST /api/rol-permiso` y darse permisos de administrador. Además
`GET /api/usuarios` devuelve `password_hash` y credenciales callcenter. Esto se corrige en la
Fase 1 antes de exponer el backend en cualquier entorno compartido.

---

## 2. Diagnóstico del backend

### 2.1 Lo que existe

```
BACKEND/src/
├── Config/          ✅ por entorno (dev / production) leyendo .env
├── Database/        ✅ instancia Sequelize + schema.sql manual
├── Models/          ✅ 7 modelos seguridad + asociaciones
├── Repositories/    ✅ CRUD genérico por modelo + Auth (include roles→permisos)
├── Controllers/     ✅ un archivo por operación + anotaciones swagger
├── Routes/          ✅ un solo index.js con todas las rutas
├── Middlewares/     ❌ vacío
├── Services/        ❌ vacío
└── docs/            ❌ vacío
```

### 2.2 Problemas encontrados (con archivo)

| # | Severidad | Problema | Dónde |
|---|---|---|---|
| B1 | **P0** | CRUD de seguridad sin autenticación ni permisos | `src/Routes/index.js` |
| B2 | **P0** | *Mass assignment*: `repository.create(req.body)` / `update(id, req.body)` acepta `password_hash`, `id_empresa`, `activo`… | `Controllers/*/create.js`, `update.js` |
| B3 | **P0** | `GET /usuarios` expone `password_hash`, `contrasena_callcenter`, `password_callcenter` | `Repositories/Usuario/index.js` |
| B4 | P1 | Lógica de negocio dentro de los controllers (hash, validación, duplicados, asignación de rol) — no hay capa Service | `Controllers/Auth/register.js` |
| B5 | P1 | El error handler responde `error.message` crudo en 500 (filtra detalles internos en producción) y no usa `code`/`fields` | `src/app.js` |
| B6 | P1 | Rutas y formas distintas a las que consume el front: `/usuarios` vs `/users`, `PUT` vs `PATCH`, sin `/roles/all`, sin paginación `{data,page,limit,total,totalPages}`, modelo crudo en vez de `Role`/`UserAccount` | `Routes/index.js` |
| B7 | P1 | `JWT_SECRET` no se valida al arrancar: si falta, `jwt.sign` falla en el primer login | `Config/*.config.js` |
| B8 | P1 | Sin migraciones versionadas: `schema.sql` manual + `DB_SYNC=alter` (peligroso en producción) | `Database/postgres/` |
| B9 | P2 | `BCRYPT_ROUNDS = 10` fijo, ignora `BCRYPT_ROUNDS` del `.env.example` | `Controllers/Auth/register.js` |
| B10 | P2 | Script `start` apunta a `src/Index.js` (mayúscula); el archivo es `index.js` → falla en Linux/Docker | `package.json` |
| B11 | P2 | Sin `helmet`, sin rate-limit, sin validación de entrada (zod/joi), sin logger estructurado | `src/app.js` |
| B12 | P2 | Sin tests (`"test": "echo Error"`) | `package.json` |
| B13 | P2 | `seguridad.roles` no tiene `slug` ni `is_system`; el slug se deriva en runtime y los roles de sistema se pueden borrar | `Models/Rol` |
| B14 | P3 | `register` del back espera `nombres/apellidos/...`; el front envía `{ name, email, studentCode, semester, password }` | `types/auth.types.ts` vs `register.js` |

### 2.3 Lo que falta construir (alcance backend)

| Módulo | Endpoints | Tablas nuevas | Integraciones |
|---|---|---|---|
| Auth (completar) | `GET /auth/me`, `POST /auth/forgot-password`, `POST /auth/reset-password` | `seguridad.password_resets` | SMTP (nodemailer) |
| Seguridad (rehacer API pública) | `/users`, `/roles`, `/roles/all`, `/permissions` con forma del front | columnas `slug`, `is_system` en `roles`; `semestre` en `usuarios` | — |
| Mesa Directiva | `/ceis/board-members` (5) | `institucional.board_members` | — |
| Semilleros | `/seedbeds` (13 rutas, incl. postulaciones, integrantes, proyectos) | `seedbeds`, `seedbed_tutors`, `seedbed_members`, `seedbed_projects`, `seedbed_applications` | — |
| Documentos | `/documents` (8) | `documental.documents` (espejo de metadatos) | Google Drive API (cuenta de servicio), `multer`, `file-type` |
| Noticias | **sin contrato** — definir | `contenido.news` | almacenamiento de imágenes (Drive o S3) |
| Eventos | **sin contrato** — definir | `contenido.events`, `contenido.event_registrations` | — |
| Contacto | **sin contrato** — definir | `contenido.contact_messages` | SMTP |
| Dashboard | `GET /dashboard/stats` (contadores) | — | — |
| Auditoría | transversal | `auditoria.audit_log` | — |

---

## 3. Diagnóstico de la base de datos

### 3.1 Existe (schema `seguridad`)

`usuarios`, `roles`, `permisos`, `modulos`, `usuario_rol`, `rol_permiso`, `rol_modulo`.
Convenciones ya establecidas que **se mantienen** en todo lo nuevo:

- PK `SERIAL`/`INTEGER` (se serializan a `string` hacia el front).
- `id_empresa` en todas las tablas (multi-empresa).
- Auditoría: `usuario_creacion`, `usuario_actualizacion`, `fecha_creacion`, `fecha_actualizacion`.
- Borrado lógico (`activo` / `estado_activo`).
- Nombres en español y snake_case en BD; el *mapper* traduce al inglés camelCase del front.

### 3.2 Faltan

1. **Restricciones de unicidad** en `seguridad`: `UNIQUE (id_empresa, email)`, `UNIQUE (id_empresa, nombre_usuario)`, `UNIQUE (id_empresa, codigo)` en permisos, `UNIQUE (usuario_id, rol_id)` en `usuario_rol`, `UNIQUE (rol_id, permiso_id)` en `rol_permiso`. Hoy la unicidad depende solo del código.
2. `seguridad.roles`: añadir `slug VARCHAR(60)` (único por empresa) e `is_system BOOLEAN`.
3. `seguridad.usuarios`: añadir `semestre SMALLINT NULL`; cambiar `fecha_nacimiento` a `DATE` (hoy `VARCHAR(20)`); `TIMESTAMP` → `TIMESTAMPTZ`.
4. `seguridad.password_resets` (guardar **hash** del token, no el token en claro).
5. Schemas de dominio (propuesta, un schema por contexto):

| Schema | Tablas |
|---|---|
| `semilleros` | `seedbeds`, `seedbed_tutors`, `seedbed_members`, `seedbed_projects`, `seedbed_applications` |
| `documental` | `documents` |
| `institucional` | `board_members` |
| `contenido` | `news`, `events`, `event_registrations`, `contact_messages` |
| `auditoria` | `audit_log` |

> **Cambio respecto al contrato:** en lugar de `usuarios.tutored_seedbed_id`, una pivote
> `semilleros.seedbed_tutors (seedbed_id, usuario_id, departamento)` con
> `UNIQUE (usuario_id)`. Mantiene la regla "un tutor = un semillero", no ensucia el schema
> `seguridad` con conceptos de dominio y evita la FK circular. El front no cambia: el
> mapper sigue devolviendo `tutoredSeedbedId` y `tutors[]`.

### 3.3 Migraciones

Sustituir `schema.sql` + `DB_SYNC` por **migraciones versionadas** con `sequelize-cli`
(o `umzug`):

```
BACKEND/src/Database/
├── migrations/
│   ├── 20261218000001-seguridad-constraints.js
│   ├── 20261218000002-seguridad-roles-slug-is-system.js
│   ├── 20261218000003-seguridad-password-resets.js
│   ├── 20261220000001-institucional-board-members.js
│   └── …
└── seeders/
    ├── 20261218000001-permisos.js        # catálogo completo de helpers/permissions.ts
    ├── 20261218000002-roles-sistema.js   # superadmin, admin-ceis, estudiante, tutor
    └── 20261218000003-usuario-admin.js   # lee credenciales de .env, nunca hardcodeadas
```

`DB_SYNC` queda solo para dev local y siempre en `false` en producción (validarlo al arrancar).

---

## 4. Diagnóstico del frontend

### 4.1 Lo que ya está listo (no tocar salvo integración)

- Arquitectura sólida: `services/` (un único `http.ts` con `request`, `requestBlob`, `upload`) → `hooks/` → `pages/<modulo>/{components,hooks,helpers}`.
- `ApiError` normalizado con `status`, `code`, `fields`; 401 limpia sesión.
- Rutas declarativas con guard por permiso (`routes/appRoutes.tsx`) + `Can`, `CanManageSeedbed`.
- Política `seedbedPolicy.ts` (regla `manage_own`) que el back debe replicar.
- Services con contrato: `auth`, `user`, `role`, `seedbed`, `document`, `ceis`.
- E2E con Playwright (accesibilidad, formularios, scroll, ownership de tutor).

### 4.2 Lo que falta en el frontend

| # | Pendiente | Detalle |
|---|---|---|
| F1 | **Interruptor de mocks por módulo** | Hoy `VITE_USE_MOCKS` es todo o nada. Cambiar a `VITE_MOCK_MODULES=seedbeds,documents,...` y `withMock('seedbeds', real, mock)` para migrar módulo por módulo. |
| F2 | Alinear registro | Formulario envía `name`; decidir `nombres` + `apellidos` (recomendado, ver §8 D2). Ajustar `RegisterData`, `auth.schema.ts` y `Register/index.tsx`. |
| F3 | Pintar `fields` de `ApiError` en formularios | Helper `applyServerErrors(form, error)` que haga `setError(field, …)` en react-hook-form. Verificar cada formulario. |
| F4 | Services nuevos | `news.service.ts`, `event.service.ts`, `contact.service.ts`, `dashboard.service.ts` (y `curriculum.service.ts` si se decide servirlo desde BD). |
| F5 | Páginas de admin faltantes | CRUD de **Noticias** y **Eventos** (los permisos `news.*` / `events.*` existen pero no hay rutas ni pantallas); bandeja de **mensajes de contacto**; inscritos por evento. |
| F6 | Páginas públicas a conectar | `news`, `events`, `home` (usa `MOCK_NEWS`), `about` (`COMMITTEES`, `DIRECTORATES`, `COUNCIL_DOCUMENTS`), formulario de contacto e inscripción a eventos (hoy `setTimeout` simulado). |
| F7 | Dashboard | `STAT_CARDS` hace N peticiones de listados para contar; cambiar a `GET /dashboard/stats`. |
| F8 | Configuración | `useSettings` resetea datos mock; reemplazar por configuración real (`settings.*`) o retirar la opción cuando no haya mocks. |
| F9 | Tests unitarios | No hay Vitest. Cubrir `seedbedPolicy`, `permissions`, `apiError`, schemas zod y hooks clave. |
| F10 | Limpieza final | Borrar `src/mocks/`, `mockGate.ts`, `dist/` del repo y referencias a `docs/API_CONTRACT.md` (se movió a `BACKEND/`). |

---

## 5. Arquitectura objetivo del backend (capas)

### 5.1 Responsabilidad de cada capa

```
HTTP ─► Routes ─► Middlewares ─► Controller ─► Service ─► Repository ─► Model (Sequelize) ─► PostgreSQL
                  (auth, perms,     (HTTP in/out,   (reglas de     (queries,
                   validación)       status codes)   negocio,       transacciones
                                                     orquestación)  pasadas por param)
                                         ▲                ▲
                                         └── Mappers ─────┘  (BD ⇄ contrato front)
```

| Capa | Hace | **No** hace |
|---|---|---|
| **Routes** | Declarar verbo + ruta + cadena de middlewares + controller. Un archivo por módulo. | Lógica. |
| **Middlewares** | `verifyJWT`, `requirePermission`, `validate(schema)`, `rateLimit`, `upload`, `errorHandler`, `requestId`. | Acceso a datos de dominio. |
| **Validators (DTO)** | Esquemas zod de `body`/`params`/`query`. Allow-list de campos (corrige B2). | — |
| **Controllers** | Leer `req` ya validado, llamar **un** método de service, responder con status. | Tocar modelos, `bcrypt`, reglas. |
| **Services** | Reglas de negocio, autorización por recurso (`manage_own`), transacciones, auditoría, llamadas a integraciones (Drive, SMTP). Lanzan `AppError`. | Conocer `req`/`res`. |
| **Repositories** | Consultas Sequelize; reciben `{ transaction }` opcional; devuelven entidades planas. Paginación y filtros. | Reglas de negocio, HTTP. |
| **Mappers** | `toUserDto`, `toRoleDto`, `toSeedbedDto`… — única traducción BD (es, snake) ⇄ API (en, camel). Excluyen campos sensibles (corrige B3). | — |
| **Integrations** | Clientes externos (`DriveClient`, `Mailer`) detrás de una interfaz para poder simularlos en tests. | — |

### 5.2 Estructura de carpetas propuesta

Se conserva la convención actual (`PascalCase` por módulo, un archivo por operación en
controllers) y se añaden las capas que faltan:

```
BACKEND/src/
├── Config/
│   └── index.js                 # + validación de env al arrancar (zod) — falla rápido
├── Database/
│   ├── postgres/sequelize.js
│   ├── migrations/
│   └── seeders/
├── Models/<Modulo>/index.js
├── Repositories/<Modulo>/index.js
├── Services/<Modulo>/index.js
├── Controllers/<Modulo>/{create,find,update,delete,index}.js
├── Validators/<Modulo>/index.js         # esquemas zod
├── Mappers/<Modulo>/index.js            # BD → DTO del contrato
├── Routes/
│   ├── index.js                         # monta cada router de módulo
│   ├── auth.routes.js
│   ├── users.routes.js
│   ├── roles.routes.js
│   ├── seedbeds.routes.js
│   └── …
├── Middlewares/
│   ├── verifyJWT.js
│   ├── requirePermission.js             # (...keys) y requireAnyPermission
│   ├── validate.js                      # validate({ body, params, query })
│   ├── rateLimit.js
│   ├── upload.js                        # multer en memoria + límite MAX_UPLOAD_BYTES
│   ├── errorHandler.js
│   └── notFound.js
├── Integrations/
│   ├── drive/DriveClient.js
│   └── mail/Mailer.js
├── Shared/
│   ├── errors/AppError.js               # AppError(status, message, code, fields)
│   ├── http/asyncHandler.js             # opcional: Express 5 ya propaga rejects
│   ├── pagination.js                    # parseListParams + toPaginated
│   ├── slugify.js                       # hoy vive dentro de Controllers/Auth/payload.js
│   └── audit.js                         # registrar en auditoria.audit_log
├── app.js
└── index.js
tests/
├── unit/Services/…
└── integration/<modulo>.test.js         # supertest + BD de pruebas
```

### 5.3 Plantilla de referencia (módulo `BoardMember`)

Se implementa primero porque es el módulo más pequeño: sirve como **piloto del patrón** y
todos los demás se copian de él.

```js
// Routes/ceis.routes.js
const router = require('express').Router();
const ctrl = require('../Controllers/BoardMember');
const { verifyJWT, requirePermission, validate } = require('../Middlewares');
const v = require('../Validators/BoardMember');
const P = require('../Shared/permissions');

router.get('/board-members', ctrl.findAll);                                   // público
router.get('/board-members/:id', verifyJWT, requirePermission(P.CEIS_MEMBERS_READ), validate(v.byId), ctrl.findById);
router.post('/board-members', verifyJWT, requirePermission(P.CEIS_MEMBERS_CREATE), validate(v.create), ctrl.create);
router.patch('/board-members/:id', verifyJWT, requirePermission(P.CEIS_MEMBERS_UPDATE), validate(v.update), ctrl.update);
router.delete('/board-members/:id', verifyJWT, requirePermission(P.CEIS_MEMBERS_DELETE), validate(v.byId), ctrl.remove);
module.exports = router;
```

```js
// Controllers/BoardMember/create.js — delgado: entrada → service → salida
const service = require('../../Services/BoardMember');
module.exports = async (req, res) => {
  // #swagger.tags = ['Mesa Directiva']
  const member = await service.create(req.body, req.user);
  res.status(201).json(member);
};
```

```js
// Services/BoardMember/index.js — reglas + mapper + auditoría
const repo = require('../../Repositories/BoardMember');
const { toBoardMemberDto } = require('../../Mappers/BoardMember');
const AppError = require('../../Shared/errors/AppError');
const audit = require('../../Shared/audit');

const create = async (data, actor) => {
  const row = await repo.create({ ...data, id_empresa: actor.idEmpresa, usuario_creacion: actor.id });
  await audit.log(actor, 'ceis_members.create', 'board_members', row.id);
  return toBoardMemberDto(row);
};

const findById = async (id) => {
  const row = await repo.findById(id);
  if (!row) throw new AppError(404, 'El integrante no existe.', 'NOT_FOUND');
  return toBoardMemberDto(row);
};
module.exports = { create, findById /* … */ };
```

```js
// Middlewares/errorHandler.js — forma única { message, code?, fields? }
module.exports = (err, req, res, _next) => {
  if (err instanceof AppError) return res.status(err.status).json(err.toJSON());
  if (err.name === 'ZodError') return res.status(422).json({ message: 'Revisa los campos del formulario.', code: 'VALIDATION_ERROR', fields: zodToFields(err) });
  if (err.name === 'SequelizeUniqueConstraintError') return res.status(409).json({ message: 'El registro ya existe.', code: 'DUPLICATED' });
  logger.error({ err, reqId: req.id });
  res.status(500).json({ message: 'Ocurrió un error en el servidor. Inténtalo más tarde.' }); // sin stack ni err.message
};
```

### 5.4 Reglas transversales (Definition of Done de cada endpoint)

1. Ruta protegida con `verifyJWT` + `requirePermission` salvo las marcadas como públicas en el contrato.
2. `validate()` con allow-list; nunca `req.body` directo al repositorio.
3. Respuesta pasa por un mapper; ningún DTO contiene `password_hash` ni credenciales.
4. Errores con `AppError(status, mensaje en español, code, fields)`.
5. Listados devuelven `{ data, page, limit, total, totalPages }` y aceptan `page/limit/search/sortBy/sortDir` (con `sortBy` en allow-list para evitar inyección por nombre de columna).
6. Escrituras multi-tabla dentro de `sequelize.transaction()`.
7. Escrituras registradas en `auditoria.audit_log`.
8. Filtrado por `id_empresa` del token en todas las consultas.
9. Anotación swagger actualizada.
10. Test de integración (happy path + 401 + 403 + 404/409/422 según aplique).
11. El módulo correspondiente del front se prueba con su mock **apagado**.

---

## 6. Plan por fases

Estimaciones para 1 desarrollador; cada fase termina con el módulo del front conectado al
backend real (mock apagado para ese módulo).

### Fase 0 — Fundaciones transversales (≈ 4 días)

**Backend**
- [ ] Corregir script `start` (`src/index.js`) y añadir `start:prod` sin nodemon. (B10)
- [ ] Validación de entorno con zod en `Config/` (`JWT_SECRET` obligatorio, `DB_SYNC=false` en producción). (B7)
- [ ] `Shared/`: `AppError`, `pagination`, `slugify`, `permissions` (copia del catálogo del front).
- [ ] `Middlewares/`: `errorHandler`, `notFound`, `validate`, `requestId` + logger (`pino`). (B5)
- [ ] `helmet`, `express-rate-limit` (login, register, forgot/reset, postulaciones, contacto), `express.json({ limit })`. (B11)
- [ ] `sequelize-cli` + primera migración que refleja `schema.sql` actual + constraints de unicidad (§3.2.1). (B8)
- [ ] Jest + supertest + BD de pruebas (contenedor Postgres o schema temporal). (B12)
- [ ] ESLint + Prettier en backend; `npm audit` en CI.

**Frontend**
- [ ] `withMock(module, real, mock)` + `VITE_MOCK_MODULES`. (F1)
- [ ] Vitest + primeros tests de `seedbedPolicy`, `permissions`, `apiError`. (F9)
- [ ] Helper `applyServerErrors` para `fields`. (F3)

**Salida:** backend arranca con validación de env, responde errores con forma estándar y tiene pipeline de tests.

### Fase 1 — Autenticación y seguridad (≈ 7 días) — **bloqueante, P0**

**BD:** migraciones de `roles.slug`, `roles.is_system`, `usuarios.semestre`, `password_resets`; seeders de permisos completos y 4 roles de sistema; usuario admin desde `.env`.

**Backend**
- [ ] `Services/Auth`: mover hash, duplicados, asignación de rol por defecto (`estudiante`) y armado de `{token,user}` fuera de los controllers. Bcrypt rounds desde env. (B4, B9)
- [ ] `verifyJWT` → carga el usuario **desde BD** (permisos vigentes, no los del payload) y deja `req.user = { id, idEmpresa, permissions, isSuperadmin }`.
- [ ] `requirePermission(...keys)` / `requireAnyPermission(...keys)` con bypass de superadmin.
- [ ] `GET /auth/me`.
- [ ] `POST /auth/forgot-password` (respuesta 200 siempre, token aleatorio de 32 bytes, se guarda su SHA-256, expira en 1 h) + `Integrations/mail`.
- [ ] `POST /auth/reset-password` (`INVALID_TOKEN`, marca `used_at`, invalida tokens previos).
- [ ] Nueva API con forma del front: `/users` (paginado, filtros `status`, `roleId`), `/roles`, `/roles/all`, `/permissions`. `PATCH` para edición. Mappers `toUserDto`, `toRoleDto` (`usersCount` por subconsulta). (B6)
- [ ] `PATCH /users/:id` asigna roles solo si tiene `users.assign_roles`; `DELETE` de superadmin → 403; `DELETE` de rol `is_system` → 403, de rol con usuarios → 409. (B13)
- [ ] **Proteger o retirar** las rutas crudas `/usuarios`, `/usuario-rol`, `/rol-permiso`, `/rol-modulo`, `/modulos`, `/permisos` (dejarlas tras `superadmin` o eliminarlas una vez que `/users` y `/roles` cubran el caso). (B1, B2, B3)
- [ ] Reglas de registro: dominio `@unicartagena.edu.co` (configurable), política de contraseña igual a `auth.schema.ts`. (B14)

**Frontend**
- [ ] Alinear `RegisterData` y formulario (D2). (F2)
- [ ] Apagar mocks de `auth`, `users`, `roles`; correr e2e.

**Salida:** ningún endpoint de escritura responde sin token y permiso; login → `/auth/me` → panel de usuarios y roles funcionando contra BD real.

### Fase 2 — Mesa Directiva (piloto del patrón) (≈ 2 días)

- [ ] Migración `institucional.board_members` (+ `orden` para ordenar en la página pública).
- [ ] Model → Repository → Service → Mapper → Validator → Controller → Routes (plantilla §5.3).
- [ ] Tests de integración. Apagar mock `ceis`.
- [ ] Decidir si `COMMITTEES`, `DIRECTORATES` y `COUNCIL_DOCUMENTS` de "Sobre el CEIS" pasan a BD (D4).

### Fase 3 — Semilleros y postulaciones (≈ 8 días)

- [ ] Migraciones del schema `semilleros` (5 tablas, índice único parcial de postulación pendiente).
- [ ] `Services/Seedbed/policy.js`: `canManageSeedbed(user, seedbedId)` **idéntica** a `FRONTEND/src/helpers/seedbedPolicy.ts`; usada por el service, no solo por middleware.
- [ ] Repositorio con filtro de propiedad aplicado **en SQL** para listados de tutor.
- [ ] CRUD de semilleros (slug desde `acronym`, `SEEDBED_EXISTS`, `TUTOR_NOT_FOUND`), sincronización de `seedbed_tutors` en transacción.
- [ ] Integrantes y proyectos (devuelven el `Seedbed` completo).
- [ ] Postulaciones: pública con rate-limit + honeypot; `SEEDBED_NOT_OPEN`, `APPLICATION_DUPLICATED`, `SEEDBED_FULL`; aprobación inserta en `seedbed_members` en la **misma transacción**; `APPLICATION_REVIEWED`.
- [ ] Registrar `/seedbeds/applications` antes de `/seedbeds/:idOrSlug`.
- [ ] Apagar mock `seedbeds`; e2e `seedbed-tutor-ownership.spec.ts` contra backend real.

### Fase 4 — Gestión documental con Google Drive (≈ 7 días)

- [ ] `Integrations/drive/DriveClient` (googleapis, cuenta de servicio, credenciales por env/secret manager).
- [ ] Migración `documental.documents` (espejo de metadatos; `drive_file_id` único).
- [ ] `Services/Document`: comprobación de que `parentId` desciende de la raíz (recorriendo `documents.parent_id`, no confiando en el cliente).
- [ ] `upload` con `multer` en memoria, límite `MAX_UPLOAD_BYTES`, validación de *magic numbers* con `file-type`, sanitizado de nombre.
- [ ] `download` en streaming (sin cargar el archivo en memoria) y `previewUrl` firmada de vida corta (`/documents/:id/preview?sig=&exp=` con HMAC).
- [ ] Borrado en cascada de carpetas (Drive + espejo, en ese orden con compensación ante fallo).
- [ ] Job de reconciliación opcional (Drive ↔ espejo) para cambios hechos directamente en Drive.
- [ ] Apagar mock `documents`.

### Fase 5 — Contenido: Noticias, Eventos, Contacto (≈ 8 días)

> No tienen contrato todavía: el primer paso es **escribirlo** en `API_CONTRACT.md` a partir de
> `types/news.types.ts` y `types/events.types.ts`.

- [ ] Contrato §12 Noticias, §13 Eventos (+ inscripciones), §14 Contacto.
- [ ] Migraciones schema `contenido`.
- [ ] Backend completo por capas (público: listar/detalle; admin: CRUD con `news.*` / `events.*`).
- [ ] Inscripción a evento: control de cupo con `SELECT … FOR UPDATE` o contador atómico; `EVENT_FULL`, `EVENT_CLOSED`, `REGISTRATION_DUPLICATED`.
- [ ] Contacto: guarda mensaje + notifica por correo; rate-limit + honeypot.
- [ ] **Frontend:** services (F4), páginas admin de noticias y eventos + rutas en `appRoutes.tsx` (F5), conectar páginas públicas y formularios (F6).
- [ ] Imágenes de noticias: reutilizar `DriveClient` o un bucket (D5).

### Fase 6 — Dashboard, configuración y auditoría (≈ 4 días)

- [ ] `GET /dashboard/stats` con contadores filtrados por permisos del usuario (F7).
- [ ] Consulta de `audit_log` para superadmin (pantalla opcional).
- [ ] Configuración real (`settings.read/update`): tabla clave-valor `seguridad.configuracion` o retirar la pantalla (F8, D6).
- [ ] Menú desde `modulos`/`rol_modulo` **solo si** se decide que el menú sea dinámico (D7); hoy el front lo deriva de `appRoutes.tsx`.

### Fase 7 — Endurecimiento y salida a producción (≈ 4 días)

- [ ] Eliminar mocks del front y `mockGate.ts`; `dist/` fuera del repo (F10).
- [ ] CORS restrictivo, HTTPS, HSTS, CSP en el servidor que sirve el front.
- [ ] Revisión de cada endpoint contra el checklist §5.4 (tabla de cobertura en el PR).
- [ ] CI: lint + tests back + tests front + e2e + `npm audit`.
- [ ] Docker Compose (postgres + backend + front) y guía de despliegue.
- [ ] Backups de BD y rotación de `JWT_SECRET` / credenciales Drive documentadas.

**Total estimado:** ≈ 44 días-persona (≈ 9 semanas a tiempo completo). Las fases 2–5
pueden paralelizarse entre dos personas una vez cerrada la Fase 1.

---

## 7. Matriz de trazabilidad front ↔ back

| Service del front | Endpoint esperado | Backend hoy | Fase |
|---|---|---|---|
| `auth.loginUser` | `POST /auth/login` | ✅ | — |
| `auth.registerUser` | `POST /auth/register` | ⚠️ forma distinta | 1 |
| `auth.fetchCurrentUser` | `GET /auth/me` | ❌ | 1 |
| `auth.requestPasswordReset` / `resetPassword` | `POST /auth/forgot-password` · `/reset-password` | ❌ | 1 |
| `user.*` | `/users` (GET paginado, GET/:id, POST, PATCH, DELETE) | ⚠️ existe `/usuarios` crudo con PUT | 1 |
| `role.*` | `/roles`, `/roles/all` | ⚠️ sin paginación, sin `/all`, sin `permissions[]` | 1 |
| `ceis.*` | `/ceis/board-members` | ❌ | 2 |
| `seedbed.*` | `/seedbeds/**` (13) | ❌ | 3 |
| `document.*` | `/documents/**` (8) | ❌ | 4 |
| *(no existe)* news / events / contact | por definir | ❌ | 5 |
| dashboard `STAT_CARDS` | `GET /dashboard/stats` | ❌ | 6 |

---

## 8. Decisiones abiertas (resolver antes de empezar cada fase)

| # | Decisión | Opciones | Recomendación |
|---|---|---|---|
| D1 | Nombres de rutas | (a) back expone `/users`, `/roles` como en el contrato · (b) front cambia a `/usuarios` | **(a)**: el contrato y el front ya están escritos así; el back traduce con mappers. |
| D2 | Registro | (a) front pide `nombres` + `apellidos` · (b) back parte `name` | **(a)**: partir un nombre completo es ambiguo y la BD ya separa ambos campos. |
| D3 | Tipo de PK en dominio | `SERIAL` (como `seguridad`) · `UUID` (como propone el contrato) | **`INTEGER IDENTITY`** por consistencia; los slugs cubren las URLs públicas. |
| D4 | Contenido institucional estático (comités, direcciones, documentos del consejo, plan de estudios) | BD + CRUD · dejar en el front | Plan de estudios: **estático** (cambia por acuerdo académico). Comités/direcciones: BD en Fase 2 si la directiva los rota cada periodo. |
| D5 | Almacenamiento de imágenes (noticias, avatares, logos) | Drive · S3/compatible | Drive si se quiere un solo proveedor; S3 si se necesita CDN. |
| D6 | Pantalla de configuración | tabla clave-valor · retirarla | Definir qué parámetros reales existen; si no hay, retirarla. |
| D7 | Menú dinámico desde `modulos`/`rol_modulo` | usarlo · eliminar esas tablas | Mantener el menú en el front (ya filtra por permisos); dejar `modulos` sin exponer hasta que haya necesidad. |
| D8 | Multi-empresa | real · un único CEIS | Mantener la columna (ya existe) pero con `id_empresa` fijo por env hasta que haya un segundo tenant. |

---

## 9. Estrategia de pruebas

| Nivel | Herramienta | Qué cubre |
|---|---|---|
| Unitario back | Jest | Services (reglas, policy `manage_own`, transiciones de postulación), mappers, `pagination`. Repos simulados. |
| Integración back | Jest + supertest + Postgres de prueba | Cada ruta: 200/201, 401, 403, 404, 409, 422. Migraciones corren desde cero en cada suite. |
| Unitario front | Vitest + Testing Library | Helpers, schemas zod, hooks con services simulados. |
| E2E | Playwright (ya existe) | Flujos con backend real en CI (login, CRUD de semilleros, ownership de tutor, subida de documento). |
| Contrato | Swagger generado vs `API_CONTRACT.md` | Revisión manual en cada PR que toque rutas. |

---

## 10. Convenciones de trabajo

- **Ramas:** `feat/<fase>-<modulo>` desde `main`; un PR por módulo y capa completa (no PRs "solo modelos").
- **Commits:** Conventional Commits en español (`feat(seedbeds): …`, `fix(auth): …`).
- **Contrato primero:** cualquier endpoint nuevo se escribe en `API_CONTRACT.md` antes del código.
- **Secretos:** solo en `.env` (ignorado) o secret manager; `.env.example` siempre actualizado.
- **Swagger:** las anotaciones `#swagger` viven en el controller, como hoy.
- **Mensajes al usuario:** en español, nunca detalles técnicos.

---

## 11. Orden de ejecución recomendado

```
Fase 0 ──► Fase 1 (P0) ──┬─► Fase 2 (piloto) ─► Fase 3 ─┐
                         │                             ├─► Fase 6 ─► Fase 7
                         └─► Fase 4 ──────► Fase 5 ────┘
```

Primer entregable sugerido: **Fase 0 + Fase 1**, porque cierran el hueco de seguridad
actual y dejan la plantilla de capas lista para que el resto de módulos sea repetitivo.

---

## Estado al 2026-12-17 · Qué falta, riesgos y deuda técnica

### Hecho en esta etapa
- Fotos y adjuntos (PDF/Office) en Mesa Directiva, semilleros, noticias y eventos; paginación en todas las tablas; estilo "Cristal sereno"; solo íconos lucide.
- Pensum con varias versiones (varias vigentes), alta manual y carga masiva desde Excel (todo o nada, errores por fila), plantilla y exportación.
- Pie de página editable por el superadministrador (`/api/site/footer`).
- Mesa Directiva por periodos (uno vigente), integrantes activos/inactivos, representantes por semestre 1-10 diurna/nocturna con foto.
- Registro público siempre con rol `estudiante`; el sitio se navega como visitante sin sesión.
- Pruebas: Jest 86/86, Vitest 17/17, Playwright 46/46.

### Pendiente de implementar (pedido por el usuario)
1. **Calendario** de eventos y noticias próximas (vista mes/semana) en el sitio público y el panel.
2. **Varias vistas** (cuadrícula, lista, calendario) en noticias, eventos y semilleros, recordando la preferencia.
3. **Analítica de visitas por rol** (visitante, estudiante, tutor, admin…): endpoint de registro de vistas (sin datos personales, con límite por sesión), agregados diarios y panel para el superadministrador.
4. **Personalización de módulos**: textos, títulos, secciones visibles y orden de cada módulo público (inicio, sobre el CEIS, semilleros…) guardados en `institucional.configuracion_sitio`, con editor en Configuración. Hoy siguen fijos en código `data/ceisInfo.ts` (comités, direcciones, documentos), `pages/about/helpers` (pilares) y el carrusel del inicio.
5. Actualizar `docs/API_CONTRACT.md` y los README con pensum, pie de página, periodos y representantes (swagger ya está regenerado).

### Riesgos de seguridad a revisar
- **Tokens JWT en `localStorage`**: expuestos ante cualquier XSS. Pasar a cookie `HttpOnly` + `SameSite` con refresh token.
- **Sin límite de peticiones** en `/api/files` (subidas) ni en `/api/curricula/:id/import`: añadir rate limit por usuario.
- **Validación de imágenes solo por MIME/extensión**: comprobar la firma (magic bytes) y re-codificar o eliminar metadatos EXIF (ubicación) de las fotos de perfil.
- **Archivos públicos por id secuencial** (`/api/files/:id`): se pueden enumerar. Usar `id_externo` aleatorio en la URL.
- **Enlaces del pie de página**: se validan como `/ruta`, `https://` o `mailto:`, pero se debería añadir `rel="noopener"` explícito y revisar la lista de dominios permitidos si se requiere.
- **Excel**: se limita a 2 MB/500 filas, pero exceljs descomprime en memoria; aplicar límite de tamaño descomprimido para evitar "zip bombs".
- **Auditoría**: los cambios de periodos y del pie de página se registran; falta una pantalla para consultar `auditoria`.
- Revisar CORS y cabeceras CSP del frontend en producción (hoy solo el endpoint de archivos define CSP).

### Integración pendiente / inconsistencias
- `data/ceisInfo.ts` (comités, direcciones, estatutos) sigue en el frontend: no hay API; los documentos de estatutos deberían salir del módulo de Gestión documental.
- El dashboard no cuenta pensums, periodos ni representantes.
- La paleta de comandos solo busca en el pensum vigente más reciente.
- `BACKEND` no tiene configuración de ESLint (el lint del backend no corre).
- Las pruebas E2E dependen de que no quede un backend viejo en el puerto 8191 (`reuseExistingServer`); en CI se reinicia, en local puede reutilizar una BD sucia.

### Código duplicado a consolidar
- `normalize()` sin tildes repetido en `pages/curriculum/helpers`, `pages/curricula/hooks/useCurriculumEditor.ts`, `CommandPalette` (`normalizeSearchText`) y `BACKEND/src/Shared/curriculum.js` → un único helper `helpers/text.ts`.
- Hooks CRUD casi idénticos (`useNewsAdmin`, `useEventsAdmin`, `useBoardMembers`, `useBoardPeriods`, `useRepresentatives`, `useCurriculaAdmin`): estado editing/creating/pendingDelete/remove → extraer `useCrudResource`.
- Filtros por chips del pensum público y del panel duplican la clase de botón: extraer componente `FilterChip`.
- `BoardMemberFormModal` usa estado manual y validación propia mientras el resto usa react-hook-form + zod: migrarlo.
- Lógica de visibilidad "activos del periodo vigente" repetida en `Services/BoardMember` y `Services/SemesterRepresentative` → helper común.
- Listas `AREAS` del pensum definidas en backend (`Shared/curriculum.js`) y frontend (`data/curriculum.ts`): exponerlas desde la API o generar una desde la otra.
