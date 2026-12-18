# Plan de desarrollo e implementación — CEIS HUB

> Documento de análisis para revisar **antes** de ejecutar. Cruza lo que existe hoy en
> `BACKEND/` (Express 5 + Sequelize + PostgreSQL) y la BD (`schema.sql`, schema `seguridad`)
> con lo que el `FRONTEND/` (React 19 + Vite + TS) ya consume a través de su capa mock,
> y propone un plan por fases siguiendo el patrón **Routes → Middlewares → Controllers →
> Services → Repositories → Models**.
>
> Fuente de verdad del contrato HTTP: [`API_CONTRACT.md`](API_CONTRACT.md). Este plan no lo reemplaza:
> dice **en qué orden y con qué estructura** se implementa.
>
> Fecha del análisis: 2026-12-17.

---

## Estado de ejecución (actualizado 2026-12-17)

| Fase | Estado | Notas |
|---|---|---|
| 0. Fundaciones | ✅ | Config validada con zod, migraciones/seeders con umzug, `AppError`, paginación, auditoría, Jest |
| 1. Auth y seguridad | ✅ | `/auth/*` completo (me, recuperación, invitación por correo), `/users`, `/roles` con permisos y protecciones |
| 2. Junta Directiva | ✅ | Piloto del patrón por capas |
| 3. Semilleros | ✅ | Tutores, integrantes, proyectos, postulaciones; política `manage_own` |
| 4. Documentos | ✅ | Almacenamiento local o Google Drive, magic numbers, vista previa firmada |
| 5. Contenido | ✅ | Noticias, eventos con inscripciones (sin sobrecupo concurrente), contacto |
| 6. Dashboard | ✅ | `GET /dashboard/stats` según permisos. El reseteo de mocks de Configuración se retiró; ahora muestra el estado real de la API |
| Frontend | ✅ | Campos estandarizados con la API, capa mock eliminada, panel de noticias/eventos/contacto, Vitest |
| 7. Endurecimiento | ✅ | Sesión en cookies, CSP/HSTS, límites de subida, CI y Docker Compose con guía en `docs/DESPLIEGUE.md`. **Sin probar:** las imágenes de Docker (el servicio no estaba en marcha); las construye el job `docker` del CI |

Verificación (2026-12-18): backend 160 pruebas · frontend 53 unitarias + 94 E2E (93 pasan; falla el contraste de las tarjetas
laterales del coverflow de Direcciones en "Sobre el CEIS", ver `DEUDA_TECNICA.md`) · `lint`, `tsc` y `build` limpios.
El análisis actual, lo que falta y las mejoras están en [Estado al 2026-12-17](#estado-al-2026-12-17).
Datos de demostración: `npm run db:seed:demo` en `BACKEND/`.

---

> Las secciones 1 a 11 son el análisis y el plan **originales**, anteriores a la implementación. Se conservan como referencia.

## 1. Resumen ejecutivo

| Área | Estado | Comentario |
|---|---|---|
| Frontend | ~85 % | UI completa de auth, seguridad, semilleros, documentos y junta directiva, todo contra mocks (`VITE_USE_MOCKS=true`). Noticias, eventos, plan de estudios, contacto y "Sobre el CEIS" usan **datos estáticos** sin service ni contrato. |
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
| Junta Directiva | `/ceis/board-members` (5) | `institucional.board_members` | — |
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
  // #swagger.tags = ['Junta Directiva']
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

### Fase 2 — Junta Directiva (piloto del patrón) (≈ 2 días)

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
- [x] Consulta de `audit_log` para superadmin (pantalla opcional).
- [ ] Configuración real (`settings.read/update`): tabla clave-valor `seguridad.configuracion` o retirar la pantalla (F8, D6).
- [ ] Menú desde `modulos`/`rol_modulo` **solo si** se decide que el menú sea dinámico (D7); hoy el front lo deriva de `appRoutes.tsx`.

### Fase 7 — Endurecimiento y salida a producción (≈ 4 días)

- [ ] Eliminar mocks del front y `mockGate.ts`; `dist/` fuera del repo (F10).
- [x] CORS restrictivo, HTTPS, HSTS, CSP en el servidor que sirve el front.
- [ ] Revisión de cada endpoint contra el checklist §5.4 (tabla de cobertura en el PR).
- [x] CI: lint + tests back + tests front + e2e + `npm audit`.
- [x] Docker Compose (postgres + backend + front) y guía de despliegue.
- [x] Backups de BD y rotación de `JWT_SECRET` / credenciales Drive documentadas.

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

## Estado al 2026-12-17

### Implementado
- **Componentes compartidos en vez de código copiado:** `IconButton` (acciones de solo icono en tablas y listas, ~50 usos),
  `ModalActions` (pie Cancelar + acción principal de 16 modales de formulario) y `SegmentedControl` (Mes/Semana del
  calendario, Próximos/Pasados de eventos). Noticias y Eventos usan `TableToolbar`: la categoría o el tipo van dentro del icono
  de filtros, como en el resto del sitio. Se borró `PhotoCarousel`, que ya no se usaba.
- **Coverflow:** fotos de grupo, recuerdos y direcciones se ven en un carrusel coverflow (`CoverflowCarousel`,
  `CoverflowGallery` en `components/dusk/`).
- **Pensum con jornada y año de creación:** cada versión indica si es diurna o nocturna (`shift`, migración
  `20261218000019-jornada-pensum`; las existentes quedan diurnas) y su año de creación. Se ve en la administración, la página
  pública y la guía de estudio.
- **Filtros con el icono de filtro:** en Pensum y en la Guía de estudio, el pensum (con su propia búsqueda), el semestre y el área
  se eligen en el menú de filtros, como en las tablas del panel. Malla y lista por semestre son iconos de tipo de vista.
- **Guía de estudio:** el simulador admite los tres cortes (30 %, 30 % y 40 %): con dos dice cuánto falta para la meta y con
  los tres calcula la definitiva (meta cumplida, bajo la meta o reprobada) y el promedio ponderado por créditos.
- **Cuenta para cada integrante:** al registrar a alguien en la Junta Directiva o como representante se le crea un usuario
  con el rol **Miembro CEIS** (`seedbeds.read`, `documents.read`). Su contraseña inicial es su **código estudiantil** y al
  entrar por primera vez un diálogo que no se puede cerrar le pide crear una propia (`debe_cambiar_clave`). Si ya tenía cuenta
  con ese correo, solo se le suma el rol y su contraseña no cambia. El código estudiantil (8 a 12 dígitos) es obligatorio, y el
  correo también para los representantes. Migración `20261218000016-cuentas-integrantes`.
- **Varias fotos de grupo por periodo** (hasta 12, ordenables): "Sobre el CEIS" las muestra en un carrusel (DuskUI Carousel,
  en `components/dusk/`). Migración `20261218000017-fotos-grupo`: la foto que había pasa a ser la primera.
- **Recuerdos:** Configuración → Recuerdos guarda hasta 60 fotos de eventos pasados y del trabajo con los estudiantes, cada
  una con un pie opcional (`GET/PUT /api/site/memories`). El inicio las muestra en carrusel; sin fotos, la sección no sale.
- **404** con el mensaje que se descifra letra a letra (HyperText, implementación propia de la API de DuskUI) sobre circuitos con
  pulsos de luz. Es la única página con el fondo animado y respeta el movimiento reducido.
- **Login** sobre el fondo de circuitos (estático), **botones principales de un solo color** y el hero de "Sobre el CEIS"
  con el mismo azul liso del inicio. Las fotos de grupo se ven en un carrusel más angosto y bajo.
- **Contraste AA:** el turquesa de la marca es ahora `#15717b` y el gris secundario `#5b6474` (antes 4,2:1, ahora más de 5:1).
- **Junta Directiva por periodos:** `/admin/ceis/junta-directiva` lista los periodos; al crear o abrir uno se entra en él y ahí se
  agregan su junta, sus representantes y su **foto de grupo**, cada tabla con su paginación. "Sobre el CEIS" muestra la junta,
  los representantes y las fotos de grupo **del periodo vigente**: al marcar otro periodo como vigente, cambian los tres. Máximo cuatro representantes por semestre y periodo entre las
  dos jornadas; lo impone el backend (409 `SEMESTER_FULL`), también con altas simultáneas.
- **Perfil** en `/perfil`, desde la foto de las dos barras: datos, teléfono, semestre y foto propia.
- **Credencial** descargable en PNG para administradores y miembros del periodo vigente (ReflectiveCard); los demás ven su
  tarjeta de perfil (ProfileCard).
- **React Bits** en `FRONTEND/src/components/reactbits`: carné colgante en "Sobre el CEIS" (Lanyard), registro en tres pasos
  (Stepper) y grillas de eventos, noticias y semilleros (ChromaGrid). La barra pública mezcla PillNav y CardNav.
- **Armazón del panel** rehecho: barra lateral y superior comparten borde y altura, ya no se cruzan.
- **Identidad:** el escudo del CEIS es el icono del panel, del sitio, de la pestaña y de la app instalada.
- **Google Drive, Docs y Forms** (guía en `docs/INTEGRACION_GOOGLE.md`): la cuenta se conecta por OAuth desde Configuración,
  con el token cifrado (AES-256-GCM) y las carpetas sincronizadas; Gestión documental crea Documentos, Hojas y Presentaciones en
  ellas, y el módulo **Formularios** arma, publica, cierra y reabre Google Forms y cuenta sus respuestas. Los abiertos pueden salir
  en el inicio.
- **Reacciones:** corazón azul en noticias, eventos y semilleros, y estrellas de 1 a 5 en los eventos finalizados
  (`contenido.reacciones`, `/api/reactions`).
- **Malla curricular** con React Flow en `/pensum`, con los prerrequisitos resaltados y descarga en PNG. La página **busca
  entre todos los pensums** (nombre, código o año) y muestra la malla del elegido; vigentes primero.
- **Catálogos editables** (`/admin/catalogos`, Sistema → Catálogos): áreas del pensum (con color), líneas de investigación,
  categorías de noticias y de documentos y tipos de evento ya no están fijos en el código. Se crean, renombran (los registros
  que la usan se actualizan), ordenan y borran si nadie las usa (409 `CATALOG_IN_USE`). La migración `20261218000015-catalogos`
  pasa al catálogo los valores ya usados y quita la restricción fija de áreas; una instalación nueva arranca sin entradas.
- **Canal de WhatsApp:** su enlace se pone en Configuración → Pie de página; con él, el sitio muestra «Únete al canal»
  (botón flotante y en el pie). Solo acepta enlaces de `whatsapp.com/channel`, `chat.whatsapp.com` o `wa.me`.
- **Escudo recortado:** `public/logo.png` es la insignia circular con fondo blanco (antes un lienzo de 2400×1792 con mucho margen);
  el inicio, las credenciales, el carné 3D y la malla usan la misma. `public/logo-mark.png` es la versión sin fondo para
  máscaras y el original queda en `FRONTEND/brand/`.
- **Panel:** menú lateral en ramas (BranchedMenu), tarjetas con foco de luz y contadores animados; el inicio público muestra
  eventos y noticias en tarjetas animadas y circuitos azules a los lados (`CircuitBackdrop`).
- **Deuda técnica aplicada** (detalle en [`DEUDA_TECNICA.md`](DEUDA_TECNICA.md)): una sola lista de navegación pública,
  noticias y eventos paginados y buscados en el servidor, `createSharedResource`, controladores en un solo archivo, hooks sin
  JSX, sin `eslint-disable` de dependencias, páginas del panel junto a su página pública, una sola librería de íconos y tokens
  de color.
- **Acceso al panel por permisos:** la entrada «Panel» vive solo en el menú de la cuenta (ya no en la barra superior) y sale
  para toda cuenta con algún permiso distinto de los de un estudiante: superadmin, Administrador CEIS, editor, tutor o cualquier rol creado a medida.
  El menú lateral muestra a cada uno solo sus módulos; un tutor, por ejemplo, ve Semilleros y Postulaciones de su semillero.
- **Configuración** queda en cuatro secciones: cuenta de Google, contenido de las páginas (pilares, direcciones, comités y los
  botones de la bienvenida se agregan, quitan y ordenan ahí), recuerdos y pie de página.
- **El contenido sale solo de la BD:** los textos de las páginas y del pie ya no están copiados en el código. El seeder
  `20261218000008-contenido-sitio` los carga una vez y luego se editan en Configuración; mientras cargan se ve el esqueleto.
- **Fondo de circuitos estático:** dos franjas laterales con un patrón SVG que se pinta una vez. La versión animada repintaba
  toda la pantalla en cada fotograma; ahora la página no usa CPU en reposo.
- **Documentación reunida en `docs/`** (solo el `README.md` de la raíz queda fuera) y **malas prácticas** inventariadas en
  [`DEUDA_TECNICA.md`](DEUDA_TECNICA.md).
- **Cambio de contraseña** desde el menú de la cuenta, que cierra las demás sesiones; roles nuevos solo por superadmin y
  Administrador CEIS.
- Calendario, vistas de cuadrícula y lista, analítica de visitas, contenido de páginas editable, auditoría, documentos públicos,
  varias versiones de pensum con Excel y pie de página editable.

### Análisis del proyecto
| Área | Estado | Observación |
|---|---|---|
| Backend | Sólido | Capas respetadas, validación con zod en cada ruta, permisos por endpoint, auditoría y pruebas de integración contra PostgreSQL real |
| Base de datos | Sólida | Migraciones versionadas. Cada integrante y representante guarda el id de su cuenta (`usuario_id`) además del correo |
| Frontend | Sólido | Rutas declarativas y páginas en diferido. El paquete principal pesa 516 kB (161 kB comprimido); Lanyard, 590 kB, y la malla (React Flow) bajan solo cuando se usan |
| Seguridad | Buena, con dos huecos | Cookies `HttpOnly`, CSP, límites, `Origin` comprobado y secretos de Google cifrados. Falta verificar el correo al registrarse (ver P1). La clave inicial de los integrantes es su código estudiantil, que otros estudiantes pueden conocer: se obliga a cambiarla al entrar, pero mientras no entren la cuenta queda expuesta |
| Integraciones | Escritas, sin estrenar | Drive, Docs y Forms están probados con un Google simulado; falta la primera conexión con la cuenta real del CEIS |
| Pruebas | Buenas | Jest (160), Vitest (53) y Playwright (94) cubren los flujos principales, con `axe` en las páginas principales y una prueba de CPU en reposo. Sin pruebas visuales |
| Operación | Sin estrenar | CI y Docker escritos pero nunca ejecutados; sin copias de seguridad ni monitoreo |

### Falta por implementar
| Prioridad | Qué | Por qué |
|---|---|---|
| **P1** | Verificar el correo al registrarse | Los integrantes ya reciben su cuenta al registrarlos, pero quien se registre por su cuenta con un correo ajeno sigue sin verificación |
| **P1** | Enviar por correo la clave inicial (o un enlace) a cada integrante nuevo | Hoy la clave es su código estudiantil; con SMTP se podría mandar un enlace de un solo uso y no depender de un dato que otros conocen |
| **P1** | Ver el CI en verde, incluido el job `docker` | Las imágenes nunca se han construido |
| **P1** | Servidor, dominio, HTTPS y SMTP reales | Sin SMTP no llegan invitaciones, recuperación de contraseña ni la futura verificación |
| **P1** | Copias de seguridad de PostgreSQL y de los archivos, con una restauración probada | Hoy no hay ninguna |
| P2 | Ver y cerrar las sesiones abiertas una por una | La contraseña ya se cambia desde la cuenta y eso cierra las demás, pero no hay lista de sesiones |
| P2 | Ver las respuestas de los formularios dentro del panel | Hoy solo se cuentan; el detalle se lee en Google Forms |
| P2 | Código QR en la credencial con una página pública que confirme si está vigente | Un PNG se puede editar; sin verificación no prueba nada |
| P2 | "Mis inscripciones" y "Mis postulaciones" en el perfil | El estudiante no puede consultar a qué se inscribió |
| P2 | Probar la integración con la cuenta real de Google del CEIS | Ver `docs/INTEGRACION_GOOGLE.md`; hasta entonces solo está probada contra un simulador |
| P3 | Copiar la junta o los representantes de un periodo a otro | Ahorra volver a escribirlos en cada cambio |

### Oportunidades de mejora
- **Imágenes:** las cinco `public/direccion-*.png` suman 4,1 MB. En WebP y al tamaño en que se muestran bajarían mucho. También
  convendría que el backend genere miniaturas al subir una foto.
- **Carné 3D:** en una GPU integrada, three.js bloquea la página algo más de 1 s la primera vez que prepara los reflejos. Sin GPU se
  muestra como imagen. Cargar los reflejos ya calculados desde un archivo lo evitaría.
- **Accesibilidad:** `axe` ya corre en las E2E sin hallazgos graves. Quedan los de impacto moderado o menor, que la prueba no exige.
- **Observabilidad:** registro de errores del navegador y alerta cuando `/api/health` falle.
- **Datos personales:** falta una política de tratamiento de datos (Ley 1581 de 2012) visible en el registro, y una forma de pedir
  la eliminación de la cuenta.
- **PWA:** el manifiesto ya permite instalar la app; un *service worker* daría el pensum y el calendario sin conexión.

### Riesgos de seguridad cerrados
| Riesgo | Solución |
|---|---|
| JWT en `localStorage` | Cookies `HttpOnly` + `SameSite=Strict`, refresh rotatorio y comprobación de `Origin` |
| Subidas sin límite | Límite por cuenta en archivos, documentos e importación de Excel |
| Imágenes validadas solo por MIME | Firma real y eliminación de metadatos |
| Archivos enumerables | UUID en la URL |
| "Zip bombs" en Excel | Límite de tamaño descomprimido |
| Sin CSP en el frontend | `FRONTEND/nginx/security-headers.conf`, activa también en las E2E |
| Dependencias vulnerables | `npm audit` sin hallazgos en ambos; el CI lo comprueba |

### Deuda técnica pendiente
Casi toda la lista de [`DEUDA_TECNICA.md`](DEUDA_TECNICA.md) se aplicó. Queda: `GoogleIntegration`, que roza las 300 líneas,
el contraste de las tarjetas laterales del coverflow, los componentes de React Bits en `.jsx` (se pasan a `.tsx` al tocarlos) y los
colores literales de los generadores de imágenes en `<canvas>`.

### Deuda técnica cerrada
`helpers/text.ts`, `useCrudResource`, `FilterChip`, `IconButton`, `ModalActions`, `SegmentedControl`, formulario de integrantes con zod, visibilidad del periodo vigente en un
solo lugar, ESLint en el backend, contrato de áreas y contenido comprobado por un test, y E2E que nunca reutilizan un servidor.
