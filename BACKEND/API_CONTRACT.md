# Contrato de API — CEIS HUB

Contrato entre el backend y el frontend. Todo lo descrito aquí está **implementado y cubierto por
pruebas** (Jest de integración en el backend y Playwright E2E en el frontend). La referencia campo a
campo está en Swagger (`/swagger`) y en los tipos de `FRONTEND/src/types/*.types.ts`, que usan
exactamente los mismos nombres.

Base: `/api`. 🔒 = requiere `Authorization: Bearer <token>`.

---

## 1. Convenciones

- **Nombres:** JSON en inglés y `camelCase` (`firstName`, `studentCode`, `publishedAt`).
  Los valores de enumeraciones del dominio se conservan como los usa la UI
  (`'activo'`, `'pendiente'`, `'en_curso'`, `'open'`…).
- **Ids:** siempre `string` en la API (enteros en la BD).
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
  | 403 | Sin permiso; cuenta inactiva (`ACCOUNT_INACTIVE`); reglas protegidas (`SUPERADMIN_PROTECTED`, `ROLE_PROTECTED`, `NOT_SEEDBED_TUTOR`, `PERMISSION_ESCALATION`…) |
  | 404 | Recurso inexistente o de otra empresa |
  | 409 | Conflictos de negocio (`EMAIL_TAKEN`, `ROLE_EXISTS`, `ROLE_IN_USE`, `SEEDBED_FULL`, `EVENT_FULL`, `EVENT_CLOSED`, `REGISTRATION_DUPLICATED`, `FOLDER_EXISTS`…) |
  | 413 | Archivo demasiado grande |
  | 422 | Validación (`VALIDATION_ERROR`) con `fields` en notación de punto (`author.name`) |
  | 429 | Rate limit de escrituras públicas |

  El frontend lleva `fields` a los inputs con `applyServerErrors` y reacciona a `code` sin parsear mensajes.

---

## 2. Autorización

- Permisos `modulo.accion`. Catálogo único en `BACKEND/src/Shared/permissions.js` y
  `FRONTEND/src/helpers/permissions.ts` (un test del frontend falla si divergen).
- Roles de sistema sembrados: `superadmin` (todo, protegido), `admin-ceis`, `tutor`, `estudiante`.
  Los roles se gestionan desde `/roles`; quien no es superadmin no puede otorgar permisos que no tiene.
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
| Mesa Directiva | `ceis_members.read` `ceis_members.create` `ceis_members.update` `ceis_members.delete` |
| Configuración | `settings.read` `settings.update` |

---

## 3. Autenticación — `/auth`

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/auth/login` | `{ email, password }` (`email` acepta correo o nombre de usuario) → `{ token, user }` |
| POST | `/auth/register` | `{ firstName, lastName, email, studentCode, semester, password, website? }` → `{ token, user }`. Solo correos `@REGISTER_EMAIL_DOMAIN`; rol `estudiante` |
| GET 🔒 | `/auth/me` | Usuario actual con permisos vigentes |
| POST | `/auth/forgot-password` | `{ email }` → siempre el mismo mensaje (no revela si existe) |
| POST | `/auth/reset-password` | `{ token, password }` |

Contraseña: 8+ caracteres con minúscula, mayúscula y número.

**`User`** (`/auth/*`) = `UserAccount` + `permissions: string[]`.

**`UserAccount`**

```ts
{ id, username, firstName, lastName, name /* derivado */, email, studentCode?, semester?,
  documentType?, documentNumber?, phone?, birthDate?, status: 'active'|'inactive',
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
  leader: { name, studentCode, email }, members: SeedbedMember[], projects: SeedbedProject[],
  status: 'activo'|'inactivo'|'en_formacion', foundedAt, capacity: number|null,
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
| PATCH | `/documents/:id` `{ name?, category?, description?, parentId? }` (renombrar / mover) | `documents.update` |
| DELETE | `/documents/:id` (carpetas en cascada) | `documents.delete` |
| GET (público) | `/documents/:id/preview?exp&sig` — URL firmada que entrega el propio `DriveItem` | firma HMAC, 10 min |

**`DriveItem`**: `{ id, name, kind: 'file'|'folder', mimeType?, size?, category?, description?, parentId, previewUrl?, thumbnailUrl?, owner?: {id,name}, createdAt, updatedAt }`.
Se valida el tipo real del archivo (*magic numbers*) contra la lista de `ACCEPTED_MIME_TYPES`
(PDF, Office, imágenes, texto/CSV, ZIP).

---

## 7. Contenido

### Noticias — `/news`

| Método | Ruta | Acceso |
|---|---|---|
| GET | `/news?category&featured` (orden por defecto: destacadas y luego más recientes; `sortBy`: `publishedAt` `title` `category`) | Público |
| GET | `/news/:idOrSlug` | Público |
| POST/PATCH/DELETE 🔒 | `/news[/:id]` | `news.create` / `news.update` / `news.delete` |

**`NewsArticle`**: `{ id, title, slug, category, publishedAt, author: { name, role, avatar? }, readTime /* calculado */, excerpt, content, imageUrl?, isFeatured, tags, links: { label, url }[] }`.
Categorías: `Académico` `CEIS` `Convocatorias` `Facultad` `Investigación`. El slug se genera del título y es único.

### Eventos — `/events`

| Método | Ruta | Acceso |
|---|---|---|
| GET | `/events?type&status&tab=upcoming|past` (`sortBy`: `startDate` `title` `type` `status`) | Público |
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

## 8. Mesa Directiva — `/ceis/board-members`

| Método | Ruta | Acceso |
|---|---|---|
| GET | `/ceis/board-members` (ordenado por `order`) | Público |
| GET/POST/PATCH/DELETE 🔒 | `/ceis/board-members[/:id]` | `ceis_members.*` |

**`BoardMember`**: `{ id, name, role, semester, email, bio, avatar?, githubUrl?, linkedinUrl?, isExecutive, order }`.

---

## 9. Panel y sistema

| Método | Ruta | Descripción |
|---|---|---|
| GET 🔒 | `/dashboard/stats` | Contadores en una petición. **Solo incluye las claves que el usuario puede ver**: `seedbeds`, `applications` (pendientes; el tutor solo las de su semillero), `users`, `roles`, `documents`, `news`, `events` (abiertos), `boardMembers`, `contactMessages` (nuevos) |
| GET | `/health` | `{ status: 'ok', storage: 'local'|'drive' }` |

---

## 10. Base de datos

Migraciones versionadas en `BACKEND/src/Database/migrations/` (umzug). Un schema por dominio:

| Schema | Tablas |
|---|---|
| `seguridad` | `usuarios`, `roles`, `permisos`, `usuario_rol`, `rol_permiso`, `restablecimientos_clave` (+ `modulos`, `rol_modulo` heredadas) |
| `institucional` | `integrantes_mesa` |
| `semilleros` | `semilleros`, `tutores`, `integrantes`, `proyectos`, `postulaciones` |
| `documental` | `documentos` |
| `contenido` | `noticias`, `eventos`, `inscripciones_evento`, `mensajes_contacto` |
| `auditoria` | `registros` |

Columnas en español y `snake_case`; todas las tablas de negocio llevan `id_empresa`,
`usuario_creacion`, `usuario_actualizacion`, `fecha_creacion` y `fecha_actualizacion` (TIMESTAMPTZ).
Usuarios con borrado lógico (`fecha_eliminacion`).
