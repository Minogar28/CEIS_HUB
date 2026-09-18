# Contrato de API — CEIS_HUB

Especificación que el backend (Express + PostgreSQL) debe implementar para que el frontend
funcione sin cambios. El frontend ya consume estos endpoints; mientras no existan, resuelve
contra una capa mock local (`FRONTEND/src/mocks/`) activada por `VITE_USE_MOCKS=true`.

**Para desconectar los mocks:** poner `VITE_USE_MOCKS=false` en `FRONTEND/.env` y borrar
`FRONTEND/src/mocks/` junto con `FRONTEND/src/services/mockGate.ts`. Las llamadas HTTP quedan intactas.

---

## 1. Convenciones

| Aspecto | Valor |
|---|---|
| Base URL | `/api` (configurable con `VITE_API_URL`) |
| Autenticación | `Authorization: Bearer <jwt>` |
| Formato | JSON (`application/json`), salvo la subida de archivos (`multipart/form-data`) |
| Zona horaria | Todas las fechas en ISO 8601 UTC (`2026-01-15T10:00:00.000Z`) |

### Respuesta de éxito

El body **es el recurso**, sin envoltorio. Un `GET /api/users/:id` devuelve el objeto usuario
directamente, no `{ data: {...} }`.

### Respuesta paginada

Los listados devuelven siempre esta forma (`FRONTEND/src/types/api.types.ts`):

```json
{
  "data": [ /* … */ ],
  "page": 1,
  "limit": 10,
  "total": 42,
  "totalPages": 5
}
```

### Query params estándar de todo listado

| Param | Tipo | Notas |
|---|---|---|
| `page` | number | Base 1. Por defecto `1`. |
| `limit` | number | Por defecto `10`. |
| `search` | string | Búsqueda parcial, insensible a mayúsculas y tildes. Los campos cubiertos se indican en cada endpoint. |
| `sortBy` | string | Nombre de campo. |
| `sortDir` | `asc` \| `desc` | Por defecto `asc`. |

Cada módulo añade sus propios filtros; el valor `all` significa «sin filtrar».

### Respuesta de error (status ≥ 400)

```json
{
  "message": "Ya existe una cuenta con ese correo.",
  "code": "EMAIL_TAKEN",
  "fields": { "email": "Ya existe una cuenta con ese correo." }
}
```

- `message` — texto que se muestra al usuario. **Debe venir en español.**
- `code` — identificador estable, opcional. El cliente reacciona a él sin parsear el mensaje.
- `fields` — errores por campo del formulario, opcional. El frontend los pinta bajo cada input.

Códigos de estado esperados: `400` datos inválidos · `401` sin sesión o token vencido ·
`403` sin permiso · `404` no existe · `409` conflicto (duplicado, en uso) · `413` archivo
demasiado grande · `422` validación · `500` error del servidor.

> Un `401` en cualquier endpoint hace que el frontend borre la sesión y redirija a `/login`.
> Devuélvelo **solo** cuando el token falte o esté vencido, nunca por falta de permisos (eso es `403`).

---

## 2. Seguridad — obligatorio leerlo

El frontend oculta botones y rutas según los permisos del usuario, pero **eso es solo experiencia
de usuario, no seguridad**. Cualquiera puede modificar el estado del navegador.

**Cada endpoint debe validar en el servidor:**
1. Que el JWT sea válido y no haya expirado.
2. Que el usuario tenga el permiso listado en la columna «Permiso» de cada tabla de este documento.
3. Que el usuario tenga derecho sobre el recurso concreto (no basta con tener `seedbeds.update`
   si el semillero pertenece a otra facultad, por ejemplo).

Un usuario con `is_superadmin = true` aprueba cualquier comprobación de permiso.

---

## 3. Catálogo de permisos

Fuente única: `FRONTEND/src/lib/permissions.ts`. **Copiar tal cual** al sembrar la tabla `permissions`.

Formato de clave: `<modulo>.<accion>`.

| Módulo | Claves |
|---|---|
| Semilleros | `seedbeds.read`, `seedbeds.create`, `seedbeds.update`, `seedbeds.delete`, `seedbeds.manage_applications`, `seedbeds.manage_own` |
| Usuarios | `users.read`, `users.create`, `users.update`, `users.delete`, `users.assign_roles` |
| Roles | `roles.read`, `roles.create`, `roles.update`, `roles.delete` |
| Documentos | `documents.read`, `documents.upload`, `documents.update`, `documents.delete` |
| Noticias | `news.read`, `news.create`, `news.update`, `news.delete` |
| Eventos | `events.read`, `events.create`, `events.update`, `events.delete` |
| Configuración | `settings.read`, `settings.update` |
| Mesa Directiva (CEIS) | `ceis_members.read`, `ceis_members.create`, `ceis_members.update`, `ceis_members.delete` |

### Roles de sistema a sembrar

| slug | Nombre | `is_system` | Permisos |
|---|---|---|---|
| `superadmin` | Superadministrador | sí | todos (además `is_superadmin` en el usuario) |
| `admin-ceis` | Administrador CEIS | sí | semilleros, documentos, noticias, eventos completos + `users.read` + `settings.read` + `ceis_members.*` |
| `estudiante` | Estudiante | sí | `seedbeds.read`, `documents.read` |
| `tutor` | Docente Tutor | sí | `seedbeds.read`, `seedbeds.manage_own`, `documents.read` |

Los roles con `is_system = true` no se pueden eliminar ni renombrar (sí se les pueden ajustar
permisos y descripción). Ver `FRONTEND/src/mocks/seed.ts` para el contenido exacto.

---

## 4. Autenticación

Servicio: `FRONTEND/src/services/authService.ts`

| Método | Ruta | Permiso | Descripción |
|---|---|---|---|
| POST | `/auth/login` | público | Inicia sesión |
| POST | `/auth/register` | público | Registro de estudiante |
| GET | `/auth/me` | sesión | Revalida el token y devuelve permisos vigentes |
| POST | `/auth/forgot-password` | público | Envía enlace de restablecimiento |
| POST | `/auth/reset-password` | público | Aplica la nueva contraseña |

### `POST /auth/login`

```json
// request
{ "email": "estudiante@unicartagena.edu.co", "password": "Secreta123" }
```

```json
// 200
{
  "token": "eyJhbGciOi…",
  "user": {
    "id": "usr_01",
    "name": "Carlos Pérez",
    "email": "estudiante@unicartagena.edu.co",
    "studentCode": "0222010101",
    "semester": 4,
    "roles": [ /* objetos Role completos, ver §5 */ ],
    "permissions": ["seedbeds.read", "documents.read"],
    "isSuperadmin": false,
    "status": "active",
    "createdAt": "2026-01-15T10:00:00.000Z"
  }
}
```

- `permissions` es la **unión ya resuelta** de los permisos de todos los roles del usuario.
  El cliente no la recalcula. Para un superadministrador puede venir vacía: `isSuperadmin` manda.
- `401` con `code: "INVALID_CREDENTIALS"` si el correo o la contraseña no coinciden.
  **No revelar cuál de los dos falló.**
- `403` con `code: "ACCOUNT_INACTIVE"` si `status = 'inactive'`.

### `POST /auth/register`

```json
{
  "name": "Ana Rodríguez",
  "email": "ana.rodriguez@unicartagena.edu.co",
  "studentCode": "0222010145",
  "semester": 2,
  "password": "Secreta123"
}
```

Reglas que el servidor debe reimponer (el cliente ya las valida, pero no es confiable):
- El correo debe terminar en `@unicartagena.edu.co`.
- `studentCode`: 8 a 12 dígitos.
- `semester`: entero entre 1 y 10.
- Contraseña: mínimo 8 caracteres con mayúscula, minúscula y número. Hash con bcrypt/argon2.
- Se asigna automáticamente el rol `estudiante`.
- `409` con `code: "EMAIL_TAKEN"` y `fields.email` si el correo ya existe.

Respuesta: igual que `login`.

### `GET /auth/me`

Devuelve el objeto `user` (sin `token`). El frontend lo llama al arrancar para revalidar la sesión
guardada; responder `401` si el token venció.

### `POST /auth/forgot-password`

```json
// request
{ "email": "usuario@unicartagena.edu.co" }
// 200 — responder SIEMPRE 200 aunque el correo no exista, para no permitir enumerar cuentas
{ "message": "Si el correo corresponde a una cuenta registrada, recibirás las instrucciones." }
```

El enlace enviado por correo debe apuntar a `https://<dominio>/restablecer-clave?token=<token>`.

### `POST /auth/reset-password`

```json
{ "token": "…", "password": "NuevaSecreta123" }
```

`400` con `code: "INVALID_TOKEN"` si el token no existe, ya se usó o expiró.

---

## 5. Roles

Servicio: `FRONTEND/src/services/roleService.ts`

| Método | Ruta | Permiso |
|---|---|---|
| GET | `/roles` | `roles.read` |
| GET | `/roles/all` | `roles.read` |
| GET | `/roles/:id` | `roles.read` |
| POST | `/roles` | `roles.create` |
| PATCH | `/roles/:id` | `roles.update` |
| DELETE | `/roles/:id` | `roles.delete` |

`GET /roles` — paginado. `search` cubre `name`, `slug`, `description`. Ordenable por `name`, `usersCount`.
`GET /roles/all` — arreglo plano sin paginar; alimenta los selects de la pantalla de usuarios.

### Objeto `Role`

```json
{
  "id": "rol_admin_ceis",
  "slug": "admin-ceis",
  "name": "Administrador CEIS",
  "description": "Miembro de la mesa directiva…",
  "permissions": ["seedbeds.read", "seedbeds.create"],
  "isSystem": true,
  "usersCount": 3,
  "createdAt": "2026-01-15T10:00:00.000Z",
  "updatedAt": "2026-02-01T08:30:00.000Z"
}
```

`usersCount` lo calcula el servidor (`COUNT` sobre `user_roles`).
`slug` lo deriva el servidor del `name` (minúsculas, sin tildes, separado por guiones).

### `POST /roles`

```json
{ "name": "Coordinador de semilleros", "description": "…", "permissions": ["seedbeds.read", "seedbeds.update"] }
```

`409` con `code: "ROLE_EXISTS"` si el slug ya existe.

### `PATCH /roles/:id`

Body parcial (`name`, `description`, `permissions`). Si el rol tiene `isSystem = true`,
**ignorar** el campo `name`.

### `DELETE /roles/:id`

- `403` con `code: "ROLE_PROTECTED"` si `isSystem`.
- `409` con `code: "ROLE_IN_USE"` si hay usuarios asignados.

---

## 6. Usuarios

Servicio: `FRONTEND/src/services/userService.ts`

| Método | Ruta | Permiso |
|---|---|---|
| GET | `/users` | `users.read` |
| GET | `/users/:id` | `users.read` |
| POST | `/users` | `users.create` |
| PATCH | `/users/:id` | `users.update` (y `users.assign_roles` si viaja `roleIds`) |
| DELETE | `/users/:id` | `users.delete` |

`GET /users` — paginado. `search` cubre `name`, `email`, `studentCode`.
Ordenable por `name`, `status`, `lastLoginAt`.
Filtros extra: `status` (`active` \| `pending` \| `inactive` \| `all`), `roleId` (id o `all`).

### Objeto `UserAccount`

```json
{
  "id": "usr_01",
  "name": "Carlos Pérez",
  "email": "estudiante@unicartagena.edu.co",
  "studentCode": "0222010101",
  "semester": 4,
  "status": "active",
  "roles": [ /* objetos Role completos */ ],
  "isSuperadmin": false,
  "lastLoginAt": "2026-02-10T14:20:00.000Z",
  "createdAt": "2026-01-15T10:00:00.000Z",
  "updatedAt": "2026-02-01T08:30:00.000Z"
}
```

### `POST /users`

```json
{
  "name": "Laura Martínez",
  "email": "laura@unicartagena.edu.co",
  "studentCode": "0222010078",
  "semester": 6,
  "status": "active",
  "roleIds": ["rol_editor"]
}
```

El formulario no pide contraseña: el servidor genera una temporal y la envía por correo.
`409` con `code: "EMAIL_TAKEN"` si el correo ya existe.
`400` con `code: "ROLE_NOT_FOUND"` si algún `roleId` no existe.

### `PATCH /users/:id`

Body parcial. Reglas:
- No permitir retirar el rol `superadmin` a una cuenta con `isSuperadmin`
  → `403`, `code: "SUPERADMIN_PROTECTED"`.
- No permitir desactivar una cuenta superadministradora.

### `DELETE /users/:id`

`403` con `code: "SUPERADMIN_PROTECTED"` si la cuenta es superadministradora.

---

## 7. Semilleros

Servicio: `FRONTEND/src/services/seedbedService.ts`

| Método | Ruta | Permiso |
|---|---|---|
| GET | `/seedbeds` | **público** |
| GET | `/seedbeds/:idOrSlug` | **público** |
| POST | `/seedbeds` | `seedbeds.create` |
| PATCH | `/seedbeds/:id` | `seedbeds.update` |
| DELETE | `/seedbeds/:id` | `seedbeds.delete` |
| GET | `/seedbeds/applications` | `seedbeds.manage_applications` o `seedbeds.manage_own` (ver nota) |
| POST | `/seedbeds/:id/applications` | **público** |
| PATCH | `/seedbeds/applications/:id` | `seedbeds.manage_applications` o `seedbeds.manage_own` sobre ese semillero |
| POST | `/seedbeds/:id/members` | `seedbeds.update` o `seedbeds.manage_own` sobre ese semillero |
| DELETE | `/seedbeds/:id/members/:memberId` | ídem |
| POST | `/seedbeds/:id/projects` | ídem |
| PATCH | `/seedbeds/:id/projects/:projectId` | ídem |
| DELETE | `/seedbeds/:id/projects/:projectId` | ídem |

> Cuidado con el orden de las rutas en Express: registrar `/seedbeds/applications`
> **antes** de `/seedbeds/:idOrSlug`, o el literal se interpretará como parámetro.

### Autorización por propiedad de recurso (`seedbeds.manage_own`)

Un **docente tutor** administra únicamente el semillero donde su cuenta figura en
`tutors[]` — nunca los demás. Esto **no** se puede resolver con RBAC plano (un permiso
global sería todo o nada); es una comprobación adicional sobre el recurso concreto.
El frontend ya centraliza esta regla en `FRONTEND/src/lib/seedbedPolicy.ts`
(`canManageSeedbed`); **el backend debe implementar exactamente la misma regla**
en cada uno de los endpoints marcados arriba con "o `seedbeds.manage_own`":

1. Si el usuario es superadmin o tiene `seedbeds.update` (global) → permitir.
2. Si tiene `seedbeds.manage_own` → permitir **solo si** `user.id` aparece en
   `tutored_seedbed_id` de ese usuario y coincide con el `:id` del semillero de la ruta
   (equivalente a `user.id IN (SELECT id FROM users WHERE tutored_seedbed_id = :id)`).
3. En cualquier otro caso → `403`.

`GET /seedbeds/applications` y demás listados deben aplicar el mismo filtro **en la
consulta SQL**, no confiar en que el cliente solo pida su propio semillero — de lo
contrario, un tutor podría ver postulaciones ajenas cambiando los query params.

El `tutors[]` embebido en la respuesta de un semillero se arma con:
```sql
SELECT id AS "userId", name, email, tutored_department AS department
FROM users
WHERE tutored_seedbed_id = :seedbedId;
```

`GET /seedbeds` — paginado. `search` cubre `name`, `acronym`, `description`.
Ordenable por `name`, `researchLine`. Filtros: `researchLine`, `status` (o `all`).

`GET /seedbeds/:idOrSlug` acepta indistintamente el id o el slug.

### Objeto `Seedbed`

```json
{
  "id": "sem_sidca",
  "name": "Semillero de Ingeniería de Software y Calidad",
  "acronym": "SIDCA",
  "slug": "sidca",
  "researchLine": "Ingeniería de Software",
  "description": "Resumen corto (máx. 220 caracteres)",
  "fullDescription": "Texto extendido para la ficha pública",
  "tutors": [
    { "userId": "usr_tutor_sidca", "name": "Ing. Jorge Salgado", "email": "tutor.sidca@unicartagena.edu.co", "department": "Programa de Ingeniería de Sistemas" }
  ],
  "leader": { "name": "Manuel Amell", "studentCode": "0222010045", "email": "mamellg@unicartagena.edu.co" },
  "members": [
    { "id": "mem_01", "name": "…", "studentCode": "0222010045", "semester": 8, "email": "…", "role": "Líder", "joinedAt": "2024-02-10T00:00:00.000Z" }
  ],
  "status": "activo",
  "foundedAt": "2023-03-15T00:00:00.000Z",
  "capacity": 20,
  "meetingSchedule": "Miércoles 4:00 p.m. a 6:00 p.m.",
  "meetingPlace": "Sala de Sistemas 2, Campus Piedra de Bolívar",
  "contactEmail": "sidca@unicartagena.edu.co",
  "socialLinks": { "instagram": "…", "github": "…", "website": "…" },
  "projects": [
    { "id": "proj_01", "title": "…", "description": "…", "year": 2026, "status": "en_curso" }
  ],
  "logoUrl": "https://…",
  "tags": ["software", "calidad"],
  "createdAt": "2026-01-15T10:00:00.000Z",
  "updatedAt": "2026-02-01T08:30:00.000Z"
}
```

**Enumeraciones** (`FRONTEND/src/types/seedbed.types.ts`):
- `status`: `activo` · `inactivo` · `en_formacion`
- `projects[].status`: `en_curso` · `finalizado` · `propuesto`
- `researchLine`: Ingeniería de Software · Inteligencia Artificial · Ciencia de Datos ·
  Redes y Telecomunicaciones · Ciberseguridad · Sistemas Embebidos · Realidad Extendida ·
  Informática Educativa

`capacity: null` significa «sin límite de cupos».

### `POST` / `PATCH /seedbeds`

El body es el objeto anterior **sin** `id`, `slug`, `tutors`, `members`, `projects`,
`createdAt` ni `updatedAt` — en su lugar lleva:

```json
{ "...": "resto de los campos igual que el objeto Seedbed",
  "tutorUserIds": ["usr_tutor_sidca", "usr_tutor_sidca_2"],
  "tutorDepartments": { "usr_tutor_sidca": "Programa de Ingeniería de Sistemas" } }
```

El servidor resuelve cada `userId` contra `users` (nombre y correo se copian a `tutors[]`
en el momento de guardar, igual que hace el mock) y deriva el `slug` de `acronym`.
`409` con `code: "SEEDBED_EXISTS"` y `fields.acronym` si la sigla ya está tomada.
`400` con `code: "TUTOR_NOT_FOUND"` si algún `userId` no existe.

Al guardar `tutorUserIds`, actualizar `users.tutored_seedbed_id` para cada uno de esos
usuarios (y limpiarlo — `NULL`— para cualquiera que haya sido quitado de la lista).

### `DELETE /seedbeds/:id`

Borra en cascada las postulaciones asociadas. Limpiar también `tutored_seedbed_id`
de los usuarios que tutoraban este semillero.

### `POST /seedbeds/:id/members`

Body: `{ "name", "studentCode", "semester", "email", "role" }` (mismo shape que un
elemento de `members[]`, sin `id` ni `joinedAt`). Añade un integrante directamente,
sin pasar por el flujo de postulación — pensado para que el propio tutor incorpore
a alguien a mano. Devuelve el `Seedbed` actualizado.

### `DELETE /seedbeds/:id/members/:memberId`

Devuelve el `Seedbed` actualizado. `404` si el integrante no pertenece a ese semillero.

### `POST` / `PATCH` / `DELETE /seedbeds/:id/projects[/:projectId]`

CRUD de la lista `projects[]`. Body de creación/edición:
`{ "title", "description", "year", "status" }` (`status`: `en_curso` · `finalizado` · `propuesto`).
Devuelven el `Seedbed` actualizado.

### Objeto `SeedbedApplication`

```json
{
  "id": "post_01",
  "seedbedId": "sem_sidca",
  "seedbedName": "Semillero de Ingeniería de Software y Calidad",
  "applicantName": "Ana Rodríguez",
  "applicantEmail": "arodriguez@unicartagena.edu.co",
  "studentCode": "0222010145",
  "semester": 2,
  "motivation": "Texto de 40 a 600 caracteres",
  "status": "pendiente",
  "createdAt": "2026-01-10T14:30:00.000Z",
  "reviewedAt": null,
  "reviewNote": null
}
```

`status`: `pendiente` · `aprobada` · `rechazada`.

`GET /seedbeds/applications` — paginado. `search` cubre `applicantName`, `applicantEmail`,
`studentCode`. Filtros: `seedbedId`, `status` (o `all`). Ordenable por `createdAt`, `applicantName`, `status`.

### `POST /seedbeds/:id/applications`

Público. Body: `applicantName`, `applicantEmail`, `studentCode`, `semester`, `motivation`.

Validaciones del servidor:
- `409` `SEEDBED_NOT_OPEN` si el semillero no está `activo`.
- `409` `APPLICATION_DUPLICATED` si ya hay una postulación `pendiente` del mismo código.
- `409` `SEEDBED_FULL` si `capacity` está lleno.

### `PATCH /seedbeds/applications/:id`

```json
{ "status": "aprobada", "reviewNote": "Bienvenida al equipo" }
```

- Al aprobar, **el servidor debe insertar al estudiante en `seedbed_members`**.
- `409` `APPLICATION_REVIEWED` si la postulación ya fue revisada.

---

## 8. Gestión documental (Google Drive)

Servicio: `FRONTEND/src/services/documentService.ts`

### Modelo de integración

El backend usa una **cuenta de servicio de Google Cloud** con acceso a una carpeta o Shared Drive
del consejo. El navegador **nunca** recibe credenciales de Google ni el identificador de la carpeta
raíz: `parentId: null` significa «la carpeta raíz configurada en el servidor».

Pasos de configuración:
1. Crear un proyecto en Google Cloud y habilitar la **Google Drive API**.
2. Crear una cuenta de servicio y descargar su clave JSON (variable de entorno, **nunca** en el repo).
3. Compartir la carpeta del CEIS con el correo de la cuenta de servicio, con permiso de editor.
4. Guardar el id de esa carpeta en una variable de entorno (`GOOGLE_DRIVE_ROOT_FOLDER_ID`).

| Método | Ruta | Permiso |
|---|---|---|
| GET | `/documents?parentId=` | `documents.read` |
| GET | `/documents/search?q=` | `documents.read` |
| GET | `/documents/:id` | `documents.read` |
| GET | `/documents/:id/download` | `documents.read` |
| POST | `/documents/folders` | `documents.upload` |
| POST | `/documents/upload` | `documents.upload` |
| PATCH | `/documents/:id` | `documents.update` |
| DELETE | `/documents/:id` | `documents.delete` |

### `GET /documents?parentId=`

Sin `parentId` = raíz. Devuelve:

```json
{
  "breadcrumbs": [
    { "id": null, "name": "Documentos del CEIS" },
    { "id": "fld_actas", "name": "Actas de reunión" }
  ],
  "items": [ /* DriveItem[] — carpetas primero, luego archivos, cada grupo alfabético */ ]
}
```

### Objeto `DriveItem`

```json
{
  "id": "doc_estatuto",
  "name": "Estatuto CEIS 2026.pdf",
  "kind": "file",
  "mimeType": "application/pdf",
  "size": 842112,
  "category": "Estatutos",
  "description": "Versión vigente aprobada en asamblea",
  "parentId": "fld_estatutos",
  "thumbnailUrl": "https://…",
  "previewUrl": "https://…",
  "owner": { "id": "usr_admin", "name": "Directiva CEIS" },
  "createdAt": "2026-01-15T10:00:00.000Z",
  "updatedAt": "2026-01-15T10:00:00.000Z"
}
```

- `kind`: `file` \| `folder`. Las carpetas no traen `mimeType`, `size` ni `previewUrl`.
- `category` (opcional): Estatutos · Reglamentos · Actas · Guías · Convocatorias · Semilleros · General.
- `previewUrl` debe ser una **URL firmada de vida corta** servida por el backend (proxy de Drive).
  El frontend la usa directamente en un `<img>` o `<iframe>`, sin cabecera `Authorization`.

### `POST /documents/upload`

`multipart/form-data` con los campos `file`, `parentId`, `category`, `description`.
Responde con el `DriveItem` creado.

El servidor **debe** validar (el cliente ya lo hace, pero no es confiable):
- Tamaño máximo por archivo: **25 MB** (`MAX_UPLOAD_BYTES` en `document.types.ts`).
- Tipos MIME permitidos: PDF, Word, Excel, PowerPoint, PNG, JPEG, WebP, TXT, CSV, ZIP.
  La lista exacta está en `ACCEPTED_MIME_TYPES` (`FRONTEND/src/types/document.types.ts`).
- Que `parentId` sea descendiente de la carpeta raíz configurada. **Nunca** pasar el `parentId`
  recibido a la API de Drive sin comprobarlo: permitiría escribir en cualquier carpeta a la que
  la cuenta de servicio tenga acceso.

`413` si excede el tamaño; `400` si el MIME no está permitido.

### `GET /documents/:id/download`

Responde con el binario y las cabeceras de descarga. El frontend lo pide como blob con la cabecera
`Authorization`, así que **no** hace falta que la URL sea pública.

### `POST /documents/folders`

```json
{ "name": "Actas 2026", "parentId": "fld_actas" }
```

`409` con `code: "FOLDER_EXISTS"` si ya hay una carpeta con ese nombre en el mismo padre.

### `DELETE /documents/:id`

Si es carpeta, **borrado en cascada** de todo su contenido.

---

## 9. Mesa Directiva del CEIS

Servicio: `FRONTEND/src/services/ceisService.ts`. Consumido por el panel admin
(`ceis_members.*`) y por la página pública `/ceis` (lectura sin autenticar).

| Método | Ruta | Permiso | Descripción |
|---|---|---|---|
| GET | `/ceis/board-members` | público | Lista completa, sin paginar (son pocos integrantes) |
| GET | `/ceis/board-members/:id` | `ceis_members.read` | Detalle de un integrante |
| POST | `/ceis/board-members` | `ceis_members.create` | Crea un integrante |
| PATCH | `/ceis/board-members/:id` | `ceis_members.update` | Edita un integrante |
| DELETE | `/ceis/board-members/:id` | `ceis_members.delete` | Elimina un integrante |

### Objeto `BoardMember`

```json
{
  "id": "bm_01",
  "name": "Manuel Francisco Amell Gil",
  "role": "Presidente / Coordinador Tecnológico",
  "semester": 7,
  "email": "mamellg@unicartagena.edu.co",
  "bio": "Estudiante de Ingeniería de Sistemas, apasionado por...",
  "avatar": null,
  "githubUrl": "https://github.com/ManuelAmell",
  "linkedinUrl": "https://linkedin.com/in/...",
  "isExecutive": true
}
```

`422` con `code: "VALIDATION_ERROR"` y `fields` (`name`, `role`, `email`) si falta el nombre, el
cargo, o el correo no tiene formato válido — ver `FRONTEND/src/mocks/handlers/ceis.ts`.

---

## 10. Esquema PostgreSQL sugerido

```sql
-- ─── Seguridad ────────────────────────────────────────────────────────────────

CREATE TABLE users (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name            TEXT        NOT NULL,
  email           CITEXT      NOT NULL UNIQUE,
  password_hash   TEXT        NOT NULL,
  student_code    TEXT,
  semester        SMALLINT    CHECK (semester BETWEEN 1 AND 10),
  status          TEXT        NOT NULL DEFAULT 'pending'
                              CHECK (status IN ('active','inactive','pending')),
  is_superadmin   BOOLEAN     NOT NULL DEFAULT FALSE,
  -- Semillero que este usuario tutora, si tiene el rol Docente Tutor. Un
  -- profesor tutora a lo sumo uno; un semillero puede tener varios tutores
  -- (varias filas de users apuntando al mismo seedbed) — por eso la FK vive
  -- aquí y no en una tabla intermedia. Sin FK inline: seedbeds se crea después
  -- (ver el ALTER TABLE al final de la sección "Semilleros").
  tutored_seedbed_id UUID,
  -- Departamento para ESA asignación (puede variar si en el futuro tutora otro
  -- semillero); vive aquí porque un profesor tutora a lo sumo un semillero, así
  -- que no hay nada que normalizar en una tabla aparte.
  tutored_department TEXT,
  last_login_at   TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ
);
CREATE INDEX users_status_idx ON users (status);
CREATE INDEX users_tutored_seedbed_idx ON users (tutored_seedbed_id);

CREATE TABLE roles (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug         TEXT        NOT NULL UNIQUE,
  name         TEXT        NOT NULL,
  description  TEXT        NOT NULL DEFAULT '',
  is_system    BOOLEAN     NOT NULL DEFAULT FALSE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ
);

CREATE TABLE permissions (
  key         TEXT PRIMARY KEY,             -- 'seedbeds.create'
  module      TEXT NOT NULL,                -- 'seedbeds'
  action      TEXT NOT NULL,                -- 'create'
  label       TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT ''
);

CREATE TABLE role_permissions (
  role_id        UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  permission_key TEXT NOT NULL REFERENCES permissions(key) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_key)
);

CREATE TABLE user_roles (
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_id     UUID NOT NULL REFERENCES roles(id) ON DELETE RESTRICT,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, role_id)
);

CREATE TABLE password_resets (
  token      TEXT PRIMARY KEY,
  user_id    UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at    TIMESTAMPTZ
);

-- ─── Semilleros ───────────────────────────────────────────────────────────────

CREATE TABLE seedbeds (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name              TEXT        NOT NULL,
  acronym           TEXT        NOT NULL,
  slug              TEXT        NOT NULL UNIQUE,
  research_line     TEXT        NOT NULL,
  description       TEXT        NOT NULL,
  full_description  TEXT        NOT NULL,
  -- Sin columnas tutor_*: los tutores son cuentas reales en users
  -- (users.tutored_seedbed_id → seedbeds.id), no texto libre.
  leader_name       TEXT        NOT NULL,
  leader_code       TEXT        NOT NULL,
  leader_email      TEXT        NOT NULL,
  status            TEXT        NOT NULL DEFAULT 'en_formacion'
                                CHECK (status IN ('activo','inactivo','en_formacion')),
  founded_at        DATE        NOT NULL,
  capacity          INTEGER     CHECK (capacity IS NULL OR capacity > 0),  -- NULL = sin límite
  meeting_schedule  TEXT        NOT NULL,
  meeting_place     TEXT        NOT NULL,
  contact_email     TEXT        NOT NULL,
  social_links      JSONB       NOT NULL DEFAULT '{}'::jsonb,
  logo_url          TEXT,
  tags              TEXT[]      NOT NULL DEFAULT '{}',
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ
);
CREATE INDEX seedbeds_line_status_idx ON seedbeds (research_line, status);

-- Ahora que seedbeds ya existe, se cierra la FK declarada arriba en users.
ALTER TABLE users
  ADD CONSTRAINT users_tutored_seedbed_fk
  FOREIGN KEY (tutored_seedbed_id) REFERENCES seedbeds(id) ON DELETE SET NULL;

CREATE TABLE seedbed_members (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seedbed_id   UUID NOT NULL REFERENCES seedbeds(id) ON DELETE CASCADE,
  user_id      UUID REFERENCES users(id) ON DELETE SET NULL,
  name         TEXT NOT NULL,
  student_code TEXT NOT NULL,
  semester     SMALLINT NOT NULL,
  email        TEXT NOT NULL,
  role         TEXT NOT NULL DEFAULT 'Investigador',
  joined_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (seedbed_id, student_code)
);

CREATE TABLE seedbed_projects (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seedbed_id  UUID NOT NULL REFERENCES seedbeds(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  year        SMALLINT NOT NULL,
  status      TEXT NOT NULL CHECK (status IN ('en_curso','finalizado','propuesto'))
);

CREATE TABLE seedbed_applications (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seedbed_id      UUID NOT NULL REFERENCES seedbeds(id) ON DELETE CASCADE,
  applicant_name  TEXT NOT NULL,
  applicant_email TEXT NOT NULL,
  student_code    TEXT NOT NULL,
  semester        SMALLINT NOT NULL,
  motivation      TEXT NOT NULL,
  status          TEXT NOT NULL DEFAULT 'pendiente'
                       CHECK (status IN ('pendiente','aprobada','rechazada')),
  review_note     TEXT,
  reviewed_at     TIMESTAMPTZ,
  reviewed_by     UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- Solo una postulación pendiente por estudiante y semillero
CREATE UNIQUE INDEX seedbed_applications_pending_idx
  ON seedbed_applications (seedbed_id, student_code)
  WHERE status = 'pendiente';

-- ─── Documentos ───────────────────────────────────────────────────────────────

-- Espejo de los metadatos de Drive: evita consultar la API de Google en cada
-- listado y permite buscar y filtrar en SQL. El binario vive en Drive.
CREATE TABLE documents (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  drive_file_id   TEXT        NOT NULL UNIQUE,
  name            TEXT        NOT NULL,
  kind            TEXT        NOT NULL CHECK (kind IN ('file','folder')),
  mime_type       TEXT,
  size_bytes      BIGINT,
  category        TEXT,
  description     TEXT,
  parent_id       UUID        REFERENCES documents(id) ON DELETE CASCADE,  -- NULL = raíz
  uploaded_by     UUID        REFERENCES users(id) ON DELETE SET NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX documents_parent_idx ON documents (parent_id, kind, name);

-- ─── Mesa Directiva del CEIS ────────────────────────────────────────────────────

CREATE TABLE board_members (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          TEXT        NOT NULL,
  role          TEXT        NOT NULL,
  semester      SMALLINT    NOT NULL CHECK (semester BETWEEN 1 AND 12),
  email         CITEXT      NOT NULL,
  bio           TEXT        NOT NULL,
  avatar_url    TEXT,
  github_url    TEXT,
  linkedin_url  TEXT,
  is_executive  BOOLEAN     NOT NULL DEFAULT FALSE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ
);

-- ─── Auditoría ────────────────────────────────────────────────────────────────

CREATE TABLE audit_log (
  id          BIGSERIAL PRIMARY KEY,
  user_id     UUID REFERENCES users(id) ON DELETE SET NULL,
  action      TEXT        NOT NULL,   -- 'seedbeds.delete'
  entity      TEXT        NOT NULL,   -- 'seedbeds'
  entity_id   TEXT,
  metadata    JSONB       NOT NULL DEFAULT '{}'::jsonb,
  ip_address  INET,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX audit_log_user_created_idx ON audit_log (user_id, created_at DESC);
```

> `CITEXT` requiere `CREATE EXTENSION IF NOT EXISTS citext;`
> `gen_random_uuid()` viene con `pgcrypto` en PostgreSQL 13+ (nativo desde el 13).

---

## 11. Checklist de implementación

- [ ] `CREATE EXTENSION citext` y aplicar el esquema de §10.
- [ ] Sembrar `permissions` con las claves de §3 y los cuatro roles de sistema.
- [ ] Crear la cuenta superadministradora inicial (`is_superadmin = true`).
- [ ] Endpoints de autenticación (§4) con hash de contraseña y JWT.
- [ ] Middleware `requirePermission(key)` que resuelva permisos por rol y respete `is_superadmin`.
- [ ] CRUD de roles (§5) y usuarios (§6).
- [ ] CRUD de semilleros y flujo de postulaciones (§7).
- [ ] Integración con Drive vía cuenta de servicio (§8), validando la carpeta raíz.
- [ ] CRUD de la Mesa Directiva del CEIS (§9), con lectura pública sin autenticar.
- [ ] Registrar en `audit_log` toda operación de escritura.
- [ ] Revisar que **cada** endpoint valida permiso en servidor (§2).

---

## 12. Requisitos de seguridad que debe reforzar el backend

El frontend incorpora controles en la interfaz de usuario (bloqueo visual de navegación, campos honeypot y validación superficial de archivos), pero **la seguridad debe garantizarse estrictamente en el servidor Express + PostgreSQL**. El backend debe implementar obligatoriamente los siguientes controles:

### 1. Mitigación de bots y abuso (Honeypot vs. Defensa en Servidor)
- El campo honeypot (`website`) en `/auth/register` y `/seedbeds/:id/applications` es solo un señuelo cliente para bots básicos.
- **Obligatorio en el servidor:** Implementar rate-limiting estricto (ej. `express-rate-limit`) en los endpoints públicos de escritura (`/auth/login`, `/auth/register`, `/auth/forgot-password`, `/auth/reset-password`, `/seedbeds/:id/applications`).
- Preparar la infraestructura para integrar verificación CAPTCHA invisible (Cloudflare Turnstile o reCAPTCHA v3) en caso de detectar tráfico anómalo o ataques distribuidos.

### 2. Validación de archivos e inspección profunda (Content-Sniffing / Magic Numbers)
- La verificación de tipos MIME en el cliente depende de la extensión y del header enviado por el navegador, ambos fácilmente manipulables.
- **Obligatorio en el servidor:** En `/documents/upload`, verificar el tipo real de archivo examinando su firma binaria (*magic numbers* mediante librerías como `file-type`), descartando cualquier archivo cuyo contenido binario no concuerde con `ACCEPTED_MIME_TYPES`.
- Sanitizar de forma rigurosa el nombre del archivo para neutralizar vulnerabilidades de *Path Traversal* (`../`) antes de interactuar con el sistema de archivos o Google Drive.

### 3. Prevención de asignación masiva (Mass Assignment)
- Todos los controladores de creación y actualización (`POST /seedbeds`, `PATCH /seedbeds/:id`, `PATCH /users/:id`, `PATCH /roles/:id`) deben extraer únicamente los atributos autorizados utilizando listas blancas explícitas (*allow-list* o esquemas DTO con Zod/Joi).
- **Prohibido:** Pasar directamente `req.body` a sentencias SQL o métodos de actualización de la base de datos.

### 4. Cabeceras HTTP y canal de transporte seguro
- Configurar el middleware `helmet` en Express para emitir cabeceras de protección: `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Strict-Transport-Security` (HSTS).
- Forzar el uso exclusivo de HTTPS en entornos de producción y definir una política de CORS restrictiva que autorice únicamente el origen del frontend configurado.

### 5. Cadencia de auditoría de dependencias
- Ejecutar `npm audit` de manera automatizada en el flujo de CI/CD para detectar y subsanar oportunamente vulnerabilidades conocidas en módulos de Node.js.

