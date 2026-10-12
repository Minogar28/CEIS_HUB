# CEIS HUB — Backend

API REST del proyecto CEIS HUB. Construida con **Node.js + Express 5** y **Sequelize** sobre **PostgreSQL**, con arquitectura por capas y enfoque **multi-empresa** (todos los registros llevan `id_empresa`).

## Stack

- **Express 5** — servidor HTTP y middleware
- **Sequelize 6** — ORM (driver `pg`)
- **PostgreSQL** — base de datos (schema `seguridad`)
- **jsonwebtoken + bcryptjs** — autenticación JWT y hash de contraseñas
- **swagger-autogen + swagger-ui-express** — documentación OpenAPI 3 automática
- **nodemon** — recarga en desarrollo
- **dotenv** — variables de entorno

## Estructura

```
src/
├── Config/           # Config por entorno (default / production), lee .env
├── Database/
│   └── postgres/
│       └── sequelize.js   # Instancia única de Sequelize + connect/isConnected
├── Models/           # Modelos Sequelize + asociaciones (schema seguridad)
│   ├── index.js         # Registro de modelos — se carga en Index.js al arrancar
│   ├── Usuario/  Rol/  Permiso/  Modulo/
│   └── UsuarioRol/  RolPermiso/  RolModulo/
├── Repositories/     # Acceso a datos puro (una carpeta por módulo)
│   └── Auth/            # findByIdentifier con include roles→permisos, asignarRol…
├── Controllers/      # Handlers HTTP (un archivo por operación + index.js)
│   └── Auth/            # login.js, register.js, payload.js (builder {token,user})
├── Routes/           # Definición de endpoints bajo /api
├── Middlewares/      # (vacío — aquí irá verifyJWT/requirePermission)
├── Services/         # (vacío — lógica de dominio compartida si hace falta)
├── app.js            # Express app: swagger, CORS, json, routes, error handler
└── index.js          # Entry point: Models → conecta BD → levanta el servidor
swagger.js            # Generador de documentación (swagger-autogen)
API_CONTRACT.md       # Contrato completo con el frontend (estado ✅/⏳/📋)
```

**Convención por módulo:** `Models/<M>/index.js` (definición + `associate`), `Repositories/<M>/index.js` (queries), `Controllers/<M>/{create,find,update,delete,index}.js` (un handler por operación, anotaciones `#swagger` en cada uno), rutas en `Routes/index.js`.

## Modelos (schema `seguridad`)

| Modelo | Tabla | Descripción |
|---|---|---|
| `Usuario` | `usuarios` | Usuarios del sistema (`email`, `nombre_usuario`, `password_hash`, `activo`, `ultimo_acceso`) |
| `Rol` | `roles` | Roles por empresa (`nombre`, `activo`) |
| `Permiso` | `permisos` | Catálogo (`codigo` = `modulo.accion`, `activo`) |
| `Modulo` | `modulos` | Módulos/menú (jerárquico, `parent_id`) |
| `UsuarioRol` | `usuario_rol` | Asignación usuario↔rol (`estado_activo`) |
| `RolPermiso` | `rol_permiso` | Asignación rol↔permiso (`estado_activo`) |
| `RolModulo` | `rol_modulo` | Asignación rol↔módulo (`estado_activo`) |

**Campos transversales:** `id_empresa` (multi-empresa), `usuario_creacion`, `usuario_actualizacion`, `fecha_creacion`, `fecha_actualizacion`.

**Asociaciones** (registradas en `Models/index.js`, cargado en el bootstrap):
`Usuario.roles` ⟷ `Rol.usuarios` · `Rol.permisos` ⟷ `Permiso.roles` · `Rol.modulos` ⟷ `Modulo`

## Autenticación (JWT)

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/auth/login` | Login por `email` **o** `nombre_usuario` + `password` |
| POST | `/api/auth/register` | Registro con campos reales de `usuarios` + `rol_id` opcional |

Flujo del login (`Repositories/Auth` → `Controllers/Auth`):

1. Busca por `email`/`nombre_usuario`, exige `activo = true` y compara con `bcryptjs`.
2. Carga **solo cadenas activas**: `usuario_rol.estado_activo` + `roles.activo` + `rol_permiso.estado_activo` + `permisos.activo`.
3. Responde `{ token, user }` — `user` trae `roles[]` (con `slug` derivado de `nombre`) y `permissions[]` (unión deduplicada de `permisos.codigo`), `isSuperadmin` (slug `superadmin`).
4. El JWT lleva `sub`, `nombre_usuario`, `id_empresa`, `roles`, `permisos`.
5. Actualiza `ultimo_acceso`. Errores: `400` sin credenciales · `401` inválidas (sin revelar cuál) · `409` duplicado en register.

## Otros endpoints

- `GET /api/health` — healthcheck.
- CRUD bajo `/api` (`GET /`, `GET /:id`, `POST /`, `PUT /:id`, `DELETE /:id`):
  `/usuarios` · `/roles` · `/permisos` · `/modulos` · `/usuario-rol` · `/rol-permiso` · `/rol-modulo`
- `DELETE` es **borrado lógico** (flag de estado en `false`).

## Documentación

Swagger UI en **`http://localhost:8090/swagger`**. Se regenera automáticamente al arrancar en dev; manualmente con `npm run swagger`. Los `requestBody` se documentan con `example` literal en la anotación `#swagger` de cada controller (no `$ref`).

Contrato completo con el frontend (qué está implementado vs. pendiente): **`API_CONTRACT.md`**.

## Variables de entorno (`.env`)

```env
NODE_ENV=dev
PORT=8090         # puerto base — si esta ocupado salta al siguiente (+10 max)
DB_HOST=localhost
DB_PORT=5433
DB_NAME=CEISHUB
DB_USER=postgres
DB_PASSWORD=...
DB_SCHEMA=seguridad

# Sincronización de modelos: false | true | alter | force
# true  = crea tablas faltantes | alter = actualiza columnas | force = recrea todo
DB_SYNC=false

# Auth (JWT) — el secreto NUNCA se commitea
JWT_SECRET=...
JWT_EXPIRES_IN=24h

# CORS (opcional, separados por coma)
# En dev siempre se acepta cualquier http://localhost:* ademas de esta lista
CORS_ORIGIN=http://localhost:5173
CORS_METHODS=GET,POST,PUT,DELETE,OPTIONS
CORS_ALLOWED_HEADERS=Content-Type,Authorization
```

## Scripts

```bash
npm install
npm start        # desarrollo: nodemon + regenera swagger + arranca (watch src/)
npm run swagger  # solo regenerar swagger-output.json
```

**Puerto dinámico:** si `PORT` esta ocupado el server usa el siguiente libre y escribe el real en `.backend-port` (lo lee el proxy de Vite). En producción (`NODE_ENV=production`) el puerto es fijo por `PORT` sin fallback.

## Pendientes

- `GET /api/auth/me` + middleware `verifyJWT`/`requirePermission` (el frontend ya lo consume al arrancar).
- `POST /api/auth/forgot-password` y `/reset-password` + tabla `seguridad.password_resets`.
- Excluir `password_hash` y credenciales callcenter de los `GET /usuarios`.
- Paginación `{data,page,limit,total}` + `search`/`sortBy`/`sortDir` en listados.
- Guard de permisos sobre los CRUD (hoy responden sin autenticar).
- Módulos de dominio del contrato: semilleros, documentos (Drive), mesa directiva.
