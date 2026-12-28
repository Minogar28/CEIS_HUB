# Contrato de API — CEIS HUB

Contrato entre el backend y el frontend. Todo lo descrito aquí está **implementado y cubierto por
pruebas** (Jest de integración en el backend y Playwright E2E en el frontend). La referencia campo a
campo está en Swagger (`/swagger`) y en los tipos de `FRONTEND/src/types/*.types.ts`, que usan
exactamente los mismos nombres.

Base: `/api`. 🔒 = requiere sesión (cookie `ceis_access`; también se acepta `Authorization: Bearer <token>`).

---

## 1. Convenciones

- **Nombres:** JSON en inglés y `camelCase` (`firstName`, `studentCode`, `publishedAt`).
  Los valores de enumeraciones del dominio se conservan como los usa la UI
  (`'activo'`, `'pendiente'`, `'en_curso'`, `'open'`…).
- **Ids:** siempre `string` en la API (enteros en la BD). Los archivos (`/files/:id`) usan un UUID, para que no se puedan enumerar.
- **Fechas:** ISO 8601 (`2026-08-28T14:00:00.000Z`). Las fechas sin hora (`startDate`, `endDate`
  de eventos) van como `AAAA-MM-DD`.
- **Listados paginados:**

  ```json
  { "data": [], "page": 1, "limit": 10, "total": 0, "totalPages": 1 }
  ```

  Query estándar: `page`, `limit` (≤ 100), `search` (sin distinguir tildes ni mayúsculas),
  `sortBy` (lista blanca por recurso, ver cada módulo), `sortDir=asc|desc`.
  Los filtros aceptan `all` como "sin filtro".
- **Errores** (status ≥ 400):

  ```json
  { "message": "Texto para el usuario", "code": "EVENT_FULL", "fields": { "email": "…" } }
  ```

  | Status | Cuándo |
  |---|---|
  | 400 | JSON inválido (`INVALID_JSON`), honeypot (`REJECTED`), token de recuperación inválido (`INVALID_TOKEN`), tipo de archivo no permitido (`MIME_NOT_ALLOWED`) |
  | 401 | Sin sesión / token vencido; credenciales inválidas (`INVALID_CREDENTIALS`) |
  | 403 | Sin permiso; cuenta inactiva (`ACCOUNT_INACTIVE`); reglas protegidas (`SUPERADMIN_PROTECTED`, `ROLE_PROTECTED`, `NOT_SEEDBED_TUTOR`, `PERMISSION_ESCALATION`, `ROLE_MANAGERS_ONLY`…); escritura con cookie desde otro sitio (`UNTRUSTED_ORIGIN`) |
  | 404 | Recurso inexistente o de otra empresa |
  | 409 | Conflictos de negocio (`EMAIL_TAKEN`, `ROLE_EXISTS`, `ROLE_IN_USE`, `SEEDBED_FULL`, `EVENT_FULL`, `EVENT_CLOSED`, `REGISTRATION_DUPLICATED`, `FOLDER_EXISTS`…) |
  | 413 | Archivo demasiado grande |
  | 422 | Validación (`VALIDATION_ERROR`) con `fields` en notación de punto (`author.name`) |
  | 429 | Rate limit de escrituras públicas, subidas o renovaciones de sesión |

  El frontend lleva `fields` a los inputs con `applyServerErrors` y reacciona a `code` sin parsear mensajes.

---

## 2. Autorización

- Permisos `modulo.accion`. Catálogo único en `BACKEND/src/Shared/permissions.js` y
  `FRONTEND/src/helpers/permissions.ts` (un test del frontend falla si divergen).
- Roles de sistema sembrados: `superadmin` (todo, protegido), `admin-ceis`, `tutor`, `estudiante`.
  Los roles se gestionan desde `/roles`, solo por `superadmin` y `admin-ceis` (`ROLE_MANAGERS_ONLY`). `roles.create|update|delete`
  no se pueden dar a otros roles (`PERMISSION_RESERVED`) y quien no es superadmin no otorga permisos que no tiene.
- `seedbeds.manage_own`: el tutor solo gestiona el semillero donde figura como tutor
  (`canManageSeedbed`, misma regla en back y front).
- El frontend oculta lo que el usuario no puede hacer, pero **la autorización real es la del backend**.

| Módulo | Permisos |
|---|---|
| Usuarios | `users.read` `users.create` `users.update` `users.delete` `users.assign_roles` |
| Roles | `roles.read` `roles.create` `roles.update` `roles.delete` |
| Semilleros | `seedbeds.read` `seedbeds.create` `seedbeds.update` `seedbeds.delete` `seedbeds.manage_applications` `seedbeds.manage_own` |
| Documentos | `documents.read` `documents.upload` `documents.update` `documents.delete` |
| Noticias / Eventos | `news.*` / `events.*` (`read` `create` `update` `delete`) |
| Contacto | `contact.read` `contact.update` |
| Junta Directiva | `ceis_members.read` `ceis_members.create` `ceis_members.update` `ceis_members.delete` |
| Configuración y contenido del sitio | `settings.read` `settings.update` |
| Pensum | `curricula.create` `curricula.update` `curricula.delete` (la lectura es pública) |
| Guía de estudio | `study_guides.update` (la lectura es pública). Por defecto lo tienen Superadministrador y Administrador CEIS |
| Analítica | `analytics.read` |
| Auditoría | `audit.read` |

---

## 3. Autenticación — `/auth`

La sesión viaja en dos cookies `HttpOnly` y `SameSite=Strict` (`Secure` en producción); JavaScript nunca ve los tokens:

- `ceis_access`: JWT de `ACCESS_TOKEN_MINUTES` (15), para toda la API.
- `ceis_refresh`: token opaco y rotatorio de `SESSION_DAYS` (7), solo para `/api/auth`. En la BD se guarda su hash.
  Reutilizar uno ya rotado (pasados 30 s, margen para pestañas simultáneas) revoca la sesión.

Ante un 401 el cliente llama a `/auth/refresh` y repite la petición. Las rutas públicas que cambian según el
usuario también responden 401 si la cookie de acceso venció, para que se renueve en vez de tratarlo como visitante.
Las escrituras con cookie comprueban además la cabecera `Origin`.

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/auth/login` | `{ email, password }` (`email` acepta correo o nombre de usuario) → `{ user }` + cookies |
| POST | `/auth/register` | `{ firstName, lastName, email, studentCode, semester, password, website? }` → `{ user }` + cookies. Solo correos `@REGISTER_EMAIL_DOMAIN`; rol `estudiante` |
| POST | `/auth/refresh` | Renueva las cookies → 204; 401 y las borra si la sesión ya no sirve |
| POST | `/auth/logout` | Revoca la sesión y borra las cookies → 204 |
| GET 🔒 | `/auth/me` | Usuario actual con permisos vigentes |
| PATCH 🔒 | `/auth/me` | `{ firstName?, lastName?, phone?, semester? }` → `User`. Correo, código y roles los cambia un administrador |
| POST 🔒 | `/auth/me/password` | `{ currentPassword, password }` → 204 + cookies nuevas; cierra las demás sesiones y apaga `mustChangePassword`. 422 si la actual no coincide; límite por cuenta |
| POST 🔒 | `/auth/me/avatar` | multipart `file` (PNG/JPG/WebP, máx. 5 MB) → `User`; límite por cuenta |
| DELETE 🔒 | `/auth/me/avatar` | → `User` sin foto |
| POST | `/auth/forgot-password` | `{ email }` → siempre el mismo mensaje (no revela si existe) |
| POST | `/auth/reset-password` | `{ token, password }` |

Contraseña: 8+ caracteres con minúscula, mayúscula y número.

**`User`** (`/auth/*`) = `UserAccount` + `permissions: string[]` + `ceisMembership`.

**`ceisMembership`**: `null` o `{ kind: 'board'|'representative', title, photo?, period: { name, startDate, endDate } }`. Es el cargo
activo en el periodo vigente, emparejado por correo con la Junta Directiva o los representantes.

**`UserAccount`**

```ts
{ id, username, firstName, lastName, name /* derivado */, email, studentCode?, semester?, shift?: 'day'|'night',
  documentType?, documentNumber?, phone?, avatarUrl?, birthDate?, status: 'active'|'inactive',
  roles: Role[], isSuperadmin, tutoredSeedbedId: string|null, lastLoginAt?, createdAt, updatedAt? }
```

---

## 4. Seguridad — `/users`, `/roles`

| Método | Ruta | Permiso |
|---|---|---|
| GET 🔒 | `/users?status&roleId` (orden: `name` `firstName` `lastName` `email` `studentCode` `status` `lastLoginAt` `createdAt`) | `users.read` |
| GET 🔒 | `/users/:id` | `users.read` |
| POST 🔒 | `/users` `{ firstName, lastName, email, studentCode?, semester?, roleIds?, status?, password? }` | `users.create` (+ `users.assign_roles` para `roleIds`) |
| PATCH 🔒 | `/users/:id` | `users.update` / `users.assign_roles` |
| DELETE 🔒 | `/users/:id` (borrado lógico) | `users.delete` |
| GET 🔒 | `/roles` (paginado) · `/roles/all` · `/roles/permissions` (catálogo) | `roles.read` |
| POST/PATCH/DELETE 🔒 | `/roles[/:id]` `{ name, description, permissions: string[] }` | `roles.*` |

Sin `password`, la cuenta recibe un correo para definirla. No se puede desactivar ni borrar la propia
cuenta (`SELF_DEACTIVATION`, `SELF_DELETE`).

**`Role`**: `{ id, slug, name, description, permissions, isSystem, isActive, usersCount?, createdAt, updatedAt? }`.

---

## 4.1 Reacciones — `/reactions`

| Método | Ruta | Acceso |
|---|---|---|
| GET | `/reactions/:type?ids=1,2` (`type`: `news` `events` `seedbeds`; máx. 100 ids) → `ReactionSummary[]` | Público; con sesión trae `liked` y `rating.mine` |
| PUT 🔒 | `/reactions/:type/:id/like` `{ liked }` → `ReactionSummary` | Cualquier cuenta; límite por cuenta |
| PUT 🔒 | `/reactions/:type/:id/rating` `{ value: 0..5 }` (0 la quita) → `ReactionSummary` | Solo eventos `finished` (`RATING_NOT_AVAILABLE`) |

**`ReactionSummary`**: `{ id, likes, liked, rating: { average: number|null, count, mine: number|null } }`.

---

## 5. Semilleros — `/seedbeds`

| Método | Ruta | Acceso |
|---|---|---|
| GET | `/seedbeds?researchLine&status` (orden: `name` `acronym` `researchLine` `status` `createdAt`) | Público |
| GET | `/seedbeds/:idOrSlug` | Público |
| POST 🔒 | `/seedbeds` | `seedbeds.create` |
| PATCH 🔒 | `/seedbeds/:id` | `seedbeds.update` o tutor (`manage_own`); los tutores solo los cambia `seedbeds.update` (`TUTORS_PROTECTED`) |
| DELETE 🔒 | `/seedbeds/:id` | `seedbeds.delete` |
| POST/DELETE 🔒 | `/seedbeds/:id/members[/:memberId]` | gestor del semillero |
| POST/PATCH/DELETE 🔒 | `/seedbeds/:id/projects[/:projectId]` | gestor del semillero |
| POST | `/seedbeds/:id/applications` `{ applicantName, applicantEmail, studentCode, semester, motivation, website? }` | Público (rate limit + honeypot) |
| GET 🔒 | `/seedbeds/applications?status&seedbedId` | `manage_applications` (todas) o tutor (solo las suyas) |
| PATCH 🔒 | `/seedbeds/applications/:id` `{ status: 'aprobada'|'rechazada', reviewNote? }` | ídem; aprobar crea el integrante |

**`Seedbed`**

```ts
{ id, name, acronym, slug, researchLine, description, fullDescription,
  tutors: { userId, name, email, department? }[],
  teachers: string[] /* docentes a cargo por nombre, sin cuenta de tutor */,
  leader: { name, studentCode, email }, members: SeedbedMember[], projects: SeedbedProject[],
  status: 'activo'|'inactivo'|'en_formacion', foundedAt?, capacity: number|null,
  meetingSchedule, meetingPlace, contactEmail, socialLinks, logoUrl?, tags, createdAt, updatedAt? }
```

`SeedbedProject.status`: `'en_curso'|'finalizado'|'propuesto'`.
**`SeedbedApplication`**: `{ id, seedbedId, seedbedName, applicantName, applicantEmail, studentCode, semester, motivation, status: 'pendiente'|'aprobada'|'rechazada', createdAt, reviewedAt?, reviewNote? }`.
Errores: `SEEDBED_EXISTS`, `SEEDBED_FULL`, `SEEDBED_NOT_OPEN`, `ALREADY_MEMBER`, `APPLICATION_DUPLICATED`, `APPLICATION_REVIEWED`, `TUTOR_ALREADY_ASSIGNED`.

---

## 6. Gestión documental — `/documents` 🔒

El cliente nunca ve credenciales ni ids de Google Drive: `parentId: null` es la raíz configurada.
El almacenamiento es local o Drive según `STORAGE_DRIVER`; la API es la misma.

| Método | Ruta | Permiso |
|---|---|---|
| GET | `/documents?parentId=` → `{ breadcrumbs: {id,name}[], items: DriveItem[] }` (carpetas primero) | `documents.read` |
| GET | `/documents/search?q=` → `DriveItem[]` (todo el árbol) | `documents.read` |
| GET | `/documents/:id` · `/documents/:id/download` (binario) | `documents.read` |
| POST | `/documents/folders` `{ name, parentId? }` | `documents.upload` |
| POST | `/documents/upload` multipart: `file`, `parentId?`, `category?`, `description?` | `documents.upload` |
| PATCH | `/documents/:id` `{ name?, category?, description?, parentId?, isPublic? }` (renombrar, mover o publicar en el sitio; `isPublic` solo en archivos) | `documents.update` |
| DELETE | `/documents/:id` (carpetas en cascada) | `documents.delete` |
| GET (público) | `/documents/:id/preview?exp&sig` — URL firmada que entrega el propio `DriveItem` | firma HMAC, 10 min |
| GET (público) | `/documents/public` → `{ id, name, mimeType, size, category, description, updatedAt, url }[]` | — |
| GET (público) | `/documents/public/:id` (descarga; 404 si no está publicado) | — |

**`DriveItem`**: `{ id, name, kind: 'file'|'folder', mimeType?, size?, category?, description?, isPublic?, parentId, previewUrl?, thumbnailUrl?, owner?: {id,name}, createdAt, updatedAt }`.
Se valida el tipo real del archivo (*magic numbers*) contra la lista de `ACCEPTED_MIME_TYPES`
(PDF, Office, imágenes, texto/CSV, ZIP).

---

## 7. Contenido

### Noticias — `/news`

| Método | Ruta | Acceso |
|---|---|---|
| GET | `/news?category&featured&from&to` (`from`/`to` AAAA-MM-DD, incluidos; orden por defecto: destacadas y luego más recientes; `sortBy`: `publishedAt` `title` `category`) | Público |
| GET | `/news/:idOrSlug` | Público |
| POST/PATCH/DELETE 🔒 | `/news[/:id]` | `news.create` / `news.update` / `news.delete` |

**`NewsArticle`**: `{ id, title, slug, category, publishedAt, author: { name, role, avatar? }, readTime /* calculado */, excerpt, content, imageUrl?, isFeatured, tags, links: { label, url }[] }`.
Categorías: `Académico` `CEIS` `Convocatorias` `Facultad` `Investigación`. El slug se genera del título y es único.

### Eventos — `/events`

| Método | Ruta | Acceso |
|---|---|---|
| GET | `/events?type&status&tab=upcoming|past&from&to` (`from`/`to`: eventos que tocan ese rango; `sortBy`: `startDate` `title` `type` `status`) | Público |
| GET | `/events/:idOrSlug` | Público |
| POST/PATCH/DELETE 🔒 | `/events[/:id]` | `events.*` |
| POST | `/events/:id/registrations` `{ name, email, studentCode, semester, website? }` | Público (rate limit + honeypot) |
| GET 🔒 | `/events/:id/registrations` (paginado) | `events.read` |

**`AcademicEvent`**: `{ id, title, slug, type, status: 'open'|'closed'|'finished', startDate, endDate?, time, location, isVirtual, virtualLink?, description, fullDescription, capacity?, registeredCount /* calculado */, speaker?: { name, role, organization? }, requirements, tags }`.
La inscripción bloquea la fila del evento: el cupo nunca se sobrepasa con peticiones simultáneas.
Errores: `EVENT_CLOSED`, `EVENT_FULL`, `REGISTRATION_DUPLICATED` (mismo código estudiantil).

### Contacto — `/contact`

| Método | Ruta | Acceso |
|---|---|---|
| POST | `/contact` `{ name, email, subject, message, website? }` | Público (rate limit + honeypot); notifica a `CONTACT_INBOX` |
| GET 🔒 | `/contact/messages?status` | `contact.read` |
| PATCH 🔒 | `/contact/messages/:id` `{ status: 'nuevo'|'leido'|'archivado' }` | `contact.update` |

---

### Archivos — `/files`

Fotos y adjuntos del contenido (distinto de Gestión documental).

| Método | Ruta | Acceso |
|---|---|---|
| GET | `/files?entity&entityId` → adjuntos de un registro | Público |
| GET | `/files/:uuid` (binario) | Público |
| POST 🔒 | `/files/images` multipart `file` → `{ id, url, … }` | Algún permiso de edición de contenido; límite por cuenta |
| POST 🔒 | `/files/attachments` multipart `file`, `entity`, `entityId` | Permiso de edición del registro dueño |
| DELETE 🔒 | `/files/:uuid` | Permiso de edición del registro dueño |

A las imágenes se les comprueba la firma y se les quitan los metadatos (EXIF, ubicación).

---

## 8. Junta Directiva — `/ceis`

| Método | Ruta | Acceso |
|---|---|---|
| GET | `/ceis/board-periods/current` → `{ period, members, representatives }` | Público; solo activos del periodo vigente |
| GET/POST/PATCH/DELETE 🔒 | `/ceis/board-periods[/:id]` | `ceis_members.*` |
| GET | `/ceis/board-members?periodId` (por `order`) | Público: solo activos, del vigente si no se indica; `includeInactive=true` exige `ceis_members.read` |
| GET/POST/PATCH/DELETE 🔒 | `/ceis/board-members[/:id]` | `ceis_members.*` |
| GET | `/ceis/semester-representatives?periodId` | Igual que `board-members` |
| POST/PATCH/DELETE 🔒 | `/ceis/semester-representatives[/:id]` | `ceis_members.*` |

**`BoardPeriod`**: `{ id, name, startDate, endDate, description, groupPhotos: string[], isCurrent, membersCount?, representativesCount? }`.
Solo uno vigente. `groupPhotos` admite hasta 12 URL en orden; al editar, las que se quitan se borran.
**`BoardMember`**: `{ id, periodId, name, role, semester, email, bio, avatar?, githubUrl?, linkedinUrl?, isExecutive, isActive, order }`.
**`SemesterRepresentative`**: `{ id, periodId, semester (1-10), shift: 'day'|'night', name, email, photo?, isActive }`.

**Cuenta de cada integrante y representante.** Al crear uno se envía también `studentCode` (8 a 12 dígitos). Es obligatorio,
salvo en un representante cuyo correo ya tiene cuenta; el correo lo es siempre. El backend crea un usuario con ese correo, el rol `miembro-ceis` y la clave
inicial igual al código, marcado para cambiarla (`mustChangePassword: true` en `/auth/me` y en el login). Si el correo ya
tiene cuenta, solo le suma el rol. La respuesta de `POST` trae `accountCreated`; con `ceis_members.read`, las lecturas traen
también `studentCode` y `hasAccount` (el público nunca los ve). Cambiar el correo o el código en un `PATCH` vuelve a enlazar la cuenta.
Máximo **8 por semestre y periodo**, sumando las dos jornadas: el noveno responde `409 SEMESTER_FULL`.

---

## 9. Pensum — `/curricula`

| Método | Ruta | Acceso |
|---|---|---|
| GET | `/curricula?current=true|false` | Público |
| GET | `/curricula/:idOrCode` (incluye `subjects`) | Público |
| POST/PATCH/DELETE 🔒 | `/curricula[/:id]` `{ name, code, year, shift, description, isCurrent }` — `year` = año de creación; `shift` = `day` (diurna, por defecto) o `night` (nocturna) | `curricula.*` |
| POST/PATCH/DELETE 🔒 | `/curricula/:id/subjects[/:subjectId]` → el pensum completo | `curricula.update` |
| GET 🔒 | `/curricula/template` · `/curricula/:id/export` (Excel) | `curricula.create` o `curricula.update` |
| POST 🔒 | `/curricula/:id/import` multipart `file`, `mode=merge|replace` → `{ created, updated, deleted, curriculum }` | `curricula.update` |
| GET | `/study-guides/:idOrCode?semester=` → `{ tips, subjects: [{ id, code, name, semester, credits, resources }] }` | público |
| POST/PATCH/DELETE 🔒 | `/study-guides/subjects/:subjectId/resources` · `/study-guides/resources/:resourceId` `{ type, title, url, description, order }` | `study_guides.update` |
| POST/PATCH/DELETE 🔒 | `/study-guides/:curriculumId/semester-tips` · `/study-guides/semester-tips/:tipId` `{ semester, type, title, url, description, order }` | `study_guides.update` |
| PUT/DELETE 🔒 | `/site/modules/studyguide` (encabezado de la página) | `settings.update` o `study_guides.update` |

Puede haber varios vigentes a la vez. La importación es todo o nada y devuelve los errores por fila (máx. 500).
**`Subject`**: `{ id, code, name, semester, credits, area, areaLabel, prerequisites, unlocks, description, syllabusSummary, isElective }`.

---

## 10. Contenido del sitio — `/site`

| Método | Ruta | Acceso |
|---|---|---|
| GET | `/site/footer` · `/site/modules` · `/site/memories` · `/site/mascot` | Público |
| PUT 🔒 | `/site/memories` `{ photos: [{ image, caption }] }` → las fotos guardadas | `settings.update` |
| PUT 🔒 | `/site/mascot` `{ selected, gifs: [{ image, name }] }` → lo guardado | `settings.update` |
| PUT 🔒 | `/site/footer` | `settings.update` |
| PUT 🔒 | `/site/modules/:module` `{ sections }` → secciones guardadas | `settings.update` |
| DELETE 🔒 | `/site/modules/:module` → vuelve al contenido de fábrica | `settings.update` |

Módulos: `home` `news` `events` `calendar` `seedbeds` `curriculum` `about`. El orden del arreglo es el orden en la página.
**`SiteSection`**: `{ key, visible, eyebrow, title, highlight, subtitle, body, items }` (`body`: texto largo de hasta 6000 caracteres, lo usa `history` en `about`);
**`SectionItem`**: `{ title, description, url, image, icon, badge, points }`.
Las claves de cada módulo están en `Shared/siteModules.js` (un test del frontend comprueba que coincidan); el contenido inicial
lo carga el seeder `20261218000008-contenido-sitio` y después solo vive en la BD. Enlaces admitidos: `/ruta`, `http(s)://` y `mailto:`.
**Recuerdos** (`/site/memories`): hasta 60 fotos de eventos pasados y del trabajo con los estudiantes, en orden. `image` es una
URL `/api/files/…` (o externa) y `caption` un pie opcional de hasta 160 caracteres. Las fotos que se quitan se borran.
**Animación** (`/site/mascot`): sale junto al logo en la barra pública y, en celulares, en el pie. `selected` es `gato`, `navidad`,
`ninguna` o la URL de uno de los `gifs` (hasta 12). Los GIF se suben con `POST /files/animations` (solo GIF, 5 MB, `settings.update`)
y se borran al quitarlos de la lista.
En el módulo `home`, los elementos de la sección `hero` son los **botones** de la bienvenida (`title` = texto, `url`, `icon`) y
el `eyebrow` de la sección `news` es la línea sobre cada noticia del carrusel.
**`SiteFooter`**: `{ description, addressLines, contactEmail, whatsappUrl, columns, copyright }`. `whatsappUrl` es `''` o un
enlace `https://whatsapp.com/channel/…`, `https://chat.whatsapp.com/…` o `https://wa.me/…`; con él se muestra «Únete al canal».

## 10.1 Catálogos — `/catalogs`

| Método | Ruta | Acceso |
|---|---|---|
| GET | `/catalogs` → `{ research_lines, curriculum_areas, news_categories, event_types, document_categories }` | Público |
| GET 🔒 | `/catalogs/:type` → entradas con `uses` (registros que la usan) | `settings.read` |
| POST 🔒 | `/catalogs/:type` `{ name, color? }` → 201 | `settings.update` |
| PATCH 🔒 | `/catalogs/:type/:id` `{ name?, color?, order? }` | `settings.update` |
| DELETE 🔒 | `/catalogs/:type/:id` → 204, o 409 `CATALOG_IN_USE` | `settings.update` |

**`CatalogEntry`**: `{ id, type, key, name, color, order, uses? }`. Las asignaturas guardan la **clave** del área; semilleros,
noticias, eventos y documentos guardan el **nombre**, así que renombrar una entrada actualiza esos registros. Al crear o editar
esos registros el valor debe existir en el catálogo (se acepta nombre o clave, sin importar tildes ni mayúsculas): si no, 422 en
ese campo. La importación de Excel aplica la misma regla por fila.

---

## 11. Analítica — `/analytics`

| Método | Ruta | Acceso |
|---|---|---|
| POST | `/analytics/views` `{ module, session }` → 204 | Público, con límite |
| GET 🔒 | `/analytics/summary?from&to` (máx. 1 año) → `{ from, to, totals, daily[], modules[], roles[] }` | `analytics.read` |

Solo se guardan totales por día, módulo y rol: ni IP, ni usuario, ni navegador. `views` = visitas, `sessions` = sesiones.

---

## 12. Auditoría — `/audit`

| Método | Ruta | Acceso |
|---|---|---|
| GET 🔒 | `/audit?search&entity&from&to` (paginado; orden: `createdAt` `action` `entity`) | `audit.read` |
| GET 🔒 | `/audit/entities` → `string[]` | `audit.read` |

**`AuditEntry`**: `{ id, action, entity, entityId?, metadata, user: { id, name, email }|null, createdAt }`. Solo lectura.

---

## 12.1 Google (Drive, Docs y Forms) — `/integrations/google` y `/forms`

Guía de configuración: `docs/INTEGRACION_GOOGLE.md`. Solo `src/Integrations/google` llama a Google.

| Método | Ruta | Acceso |
|---|---|---|
| GET 🔒 | `/integrations/google` → `GoogleIntegrationStatus` (sin secretos ni token) | settings.update |
| PUT 🔒 | `/integrations/google` `{ clientId?, clientSecret?, rootFolderId?, documentsFolderId?, formsFolderId? }` | settings.update; las carpetas se comprueban en Drive |
| POST 🔒 | `/integrations/google/connect` → `{ url }` + cookie `ceis_google_oauth` (nonce, 10 min) | settings.update |
| GET | `/integrations/google/callback?code&state` → 303 a `/admin/configuracion?google=<resultado>` | state firmado + nonce |
| POST 🔒 | `/integrations/google/sync` | settings.update |
| DELETE 🔒 | `/integrations/google` (revoca el token) | settings.update |
| GET 🔒 | `/integrations/google/folders` → `{ connected, defaultFolderId, folders }` | documents.upload o forms.publish |
| GET 🔒 | `/integrations/google/files?folderId=` | documents.read; solo carpetas sincronizadas |
| POST 🔒 | `/integrations/google/documents` `{ title, kind: document|spreadsheet|presentation, folderId?, content? }` → 201 `{ id, name, url }` | documents.upload |
| GET | `/forms/public` → `[{ id, title, description, url }]` | Público (abiertos y `showOnSite`) |
| GET 🔒 | `/forms` (paginado; `status`, `search`) | forms.read |
| POST / PATCH / DELETE 🔒 | `/forms`, `/forms/:id` | forms.create / forms.update / forms.delete |
| POST 🔒 | `/forms/:id/publish` · `/close` · `/reopen` | forms.publish |
| POST 🔒 | `/forms/:id/responses/sync` | forms.read |

Errores propios: `GOOGLE_NOT_CONFIGURED`, `GOOGLE_NOT_CONNECTED`, `GOOGLE_TOKEN_REVOKED`, `GOOGLE_FORBIDDEN` (409), `GOOGLE_ERROR` (502), `ENCRYPTION_KEY_MISSING`, `FORM_NOT_PUBLISHED`.

---

## 13. Panel y sistema

| Método | Ruta | Descripción |
|---|---|---|
| GET 🔒 | `/dashboard/stats` | Contadores en una petición. **Solo incluye las claves que el usuario puede ver**: `seedbeds`, `applications` (pendientes; el tutor solo las de su semillero), `users`, `roles`, `documents`, `news`, `events` (abiertos), `boardMembers`, `boardPeriods`, `representatives`, `curricula`, `contactMessages` (nuevos) |
| GET | `/health` | `{ status: 'ok', storage: 'local'|'drive' }` |

---

## 14. Base de datos

Migraciones versionadas en `BACKEND/src/Database/migrations/` (umzug). Un schema por dominio:

| Schema | Tablas |
|---|---|
| `seguridad` | `usuarios`, `roles`, `permisos`, `usuario_rol`, `rol_permiso`, `restablecimientos_clave`, `sesiones` (+ `modulos`, `rol_modulo` heredadas) |
| `institucional` | `integrantes_mesa` |
| `semilleros` | `semilleros`, `tutores`, `integrantes`, `proyectos`, `postulaciones` |
| `documental` | `documentos` |
| `contenido` | `noticias`, `eventos`, `inscripciones_evento`, `mensajes_contacto` |
| `auditoria` | `registros` |

Columnas en español y `snake_case`; todas las tablas de negocio llevan `id_empresa`,
`usuario_creacion`, `usuario_actualizacion`, `fecha_creacion` y `fecha_actualizacion` (TIMESTAMPTZ).
Usuarios con borrado lógico (`fecha_eliminacion`).
