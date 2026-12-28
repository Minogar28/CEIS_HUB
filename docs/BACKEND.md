# CEIS HUB — Backend

API REST del portal del Consejo Estudiantil de Ingeniería de Sistemas (UdeC).
**Node 22 + Express 5 + Sequelize 6 sobre PostgreSQL**, organizada por capas y multi-empresa
(todos los registros llevan `id_empresa`).

El contrato con el frontend está en [`API_CONTRACT.md`](./API_CONTRACT.md); la referencia
interactiva, en Swagger (`/swagger`, fuera de producción).

## Puesta en marcha

```bash
npm install
cp .env.example .env          # completar DB_* y JWT_SECRET (mín. 16 caracteres)
npm run db:setup              # crea la BD si falta, migra y siembra permisos, roles, superadmin y el contenido inicial de las páginas
DEMO_USERS_PASSWORD=Demo1234 npm run db:seed:demo   # opcional: datos de demostración
npm run dev                   # http://localhost:8090/api
```

`db:setup` (y `db:seed` en una instalación existente) deja además los datos reales del CEIS: las cuentas de sus
miembros, los cargos de la junta y los semilleros, tomados de `src/Database/seeders/data/miembros-ceis.json` y
`semilleros.json`. La clave inicial de cada miembro es su código estudiantil y debe cambiarla al entrar. No crea
noticias ni eventos: esos solo salen de `db:seed:demo`, que es para desarrollo.

`miembros-ceis.json` contiene datos personales y **no se versiona**: ponlo a mano antes de sembrar, con el formato de
`miembros-ceis.example.json`. Sin él, el seeder crea los semilleros, avisa y omite miembros y junta.

Con `db:seed:demo` quedan cuentas `superadmin@`, `admin@`, `editor@`, `estudiante@`,
`tutor.sidca@`, `tutor.gia@`… (todas `@unicartagena.edu.co`) con la contraseña indicada,
más semilleros, junta directiva, noticias, eventos y postulaciones. Es idempotente y se niega
a correr en producción.

## Scripts

| Script | Qué hace |
|---|---|
| `dev` / `start` | Servidor con recarga / servidor de producción |
| `test` | Jest + supertest contra `<DB_NAME>_TEST` (se recrea en cada corrida) |
| `db:create` · `db:migrate` · `db:rollback` · `db:seed` · `db:status` · `db:setup` | Migraciones y seeders con umzug (tablas `public.migraciones` y `public.seeders`) |
| `db:seed:demo` | Datos de demostración (`scripts/demo-data.json`) |
| `e2e:server` | Backend para Playwright: BD `<DB_NAME>_E2E` limpia + demo, puerto 8191 |
| `swagger` | Regenera `swagger-output.json` con todas las rutas de Express |
| `swagger:examples` | Corre las pruebas de integración, guarda una respuesta real por ruta y código en `swagger-examples.json` y regenera Swagger |

## Arquitectura

```
Routes → Middlewares → Controllers → Services → Repositories → Models
                         │              │
                      Mappers        Integrations (correo, almacenamiento, Excel, Google Drive/Docs/Forms)
```

| Capa | Responsabilidad |
|---|---|
| `Routes/` | Un archivo por módulo; declara auth, permiso, validación y handler de cada endpoint. **Es la fuente de verdad de la autorización.** |
| `Middlewares/` | `verifyJWT`/`optionalAuth`, `requirePermission`/`requireAnyPermission`, `validate` (zod → `req.valid`), `honeypot`, `publicWriteLimiter`, `singleFile` (multer), `errorHandler` |
| `Validators/` | Esquemas zod por módulo, con las mismas reglas que usa el frontend |
| `Controllers/` | Delgados, un `index.js` por módulo: leen `req.valid`, llaman al service y responden. Llevan las anotaciones `#swagger` |
| `Services/` | Reglas de negocio, transacciones, auditoría y políticas (`Seedbed/policy.js`) |
| `Repositories/` | Consultas Sequelize, sin reglas de negocio |
| `Models/` | Definición y asociaciones. Mapean columnas en español a atributos en inglés |
| `Mappers/` | Model → DTO del contrato (nunca exponen `passwordHash`) |
| `Shared/` | `AppError`, paginación, permisos, auditoría, archivos, logger |
| `Integrations/` | Correo (nodemailer; sin SMTP queda en modo simulado), almacenamiento (`local` o `drive`), lectura de Excel del pensum y `google/` (OAuth, Drive, Docs y Forms) |

Los módulos se montan en `Routes/index.js`: `/auth`, `/users`, `/roles`, `/ceis` (junta directiva y
representantes), `/seedbeds`, `/documents`, `/news`, `/events`, `/contact`, `/files`, `/curricula`
(pensum), `/study-guides` (guía de estudio: módulo propio con el permiso `study_guides.update`),
`/site` (contenido de las páginas, pie y recuerdos), `/catalogs`, `/reactions`, `/integrations`
(Google), `/forms`, `/dashboard`, `/analytics` y `/audit`.

### Convención de nombres

- **Base de datos:** español y `snake_case` (`fecha_creacion`, `codigo_estudiante`), con un schema por dominio:
  `seguridad`, `institucional`, `semilleros`, `documental`, `contenido`, `auditoria`, `academico`.
- **Código y API:** inglés y `camelCase`, idénticos a los tipos del frontend
  (`firstName`, `studentCode`, `publishedAt`, `startDate`). El mapeo vive en los modelos con `field:`.
- Ids enteros en la BD y **strings** en la API.

## Seguridad

- Sesión en cookies `HttpOnly` + `SameSite=Strict`: JWT de acceso de 15 min y refresh token rotatorio de 7 días
  (tabla `seguridad.sesiones`, solo el hash). Las escrituras con cookie comprueban además el `Origin`.
- En cada petición el usuario y sus permisos se recargan desde la BD,
  así que desactivar una cuenta o quitar un rol tiene efecto inmediato.
- Permisos `modulo.accion` (catálogo en `Shared/permissions.js`, idéntico al del frontend; un test
  del frontend lo verifica). El rol `superadmin` concede todo y está protegido.
- Contraseñas con bcrypt y login de tiempo constante. La recuperación usa un token de un solo uso
  (sha256, 60 min). Las cuentas creadas desde el panel sin contraseña reciben una invitación por correo (72 h).
- Cada integrante de la Junta Directiva y cada representante recibe una cuenta al registrarlo (`Services/MemberAccount`):
  rol `miembro-ceis`, clave inicial igual a su código estudiantil y `debe_cambiar_clave = true`, que el frontend usa para
  obligar a cambiarla en el primer ingreso. Si el correo ya tenía cuenta solo se le suma el rol.
- Las escrituras públicas (registro, postulaciones, inscripciones, contacto) tienen rate limit y honeypot;
  las subidas tienen límite por cuenta. Tras varios proxies hay que ajustar `TRUST_PROXY_HOPS`.
- Archivos: tipo real por *magic numbers*, lista blanca de MIME, nombre saneado y límite `MAX_UPLOAD_BYTES`.
  A las imágenes se les quitan los metadatos y sus URL usan UUID. Los Excel se rechazan si descomprimidos son demasiado grandes.
  La vista previa usa URLs firmadas (HMAC, 10 min).
- `helmet`, CORS por lista (`CORS_ORIGIN`; en desarrollo cualquier `localhost`) y JSON de 1 MB como máximo.
- Las escrituras quedan registradas en `auditoria.registros` y se consultan en el panel (`audit.read`).
- La analítica guarda solo totales por día, módulo y rol; nunca IP ni usuario.
- Cuenta de Google: el secreto del cliente y el refresh token se guardan cifrados con AES-256-GCM
  (`INTEGRATIONS_ENCRYPTION_KEY`) y ninguna respuesta los devuelve. El `state` de OAuth es un JWT firmado
  atado a una cookie de un solo uso, y los documentos solo se crean en carpetas sincronizadas.
- Reacciones: una por cuenta y contenido, con límite por usuario; solo se califica un evento finalizado.

## Variables de entorno

Ver [`.env.example`](../BACKEND/.env.example). Lo mínimo: `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`,
`DB_PASSWORD` y `JWT_SECRET`. Si falta algo, el arranque falla con un mensaje claro (validación zod en
`src/Config/env.js`).

Almacenamiento: `STORAGE_DRIVER=local` (carpeta `STORAGE_LOCAL_DIR`) o `drive`
(`GOOGLE_APPLICATION_CREDENTIALS` + `GOOGLE_DRIVE_ROOT_FOLDER_ID`; la carpeta debe estar compartida
con la cuenta de servicio).

Google Drive, Docs y Forms (OAuth, para crear documentos y publicar formularios en la cuenta del CEIS):
`GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`, `GOOGLE_OAUTH_REDIRECT_URI` (opcional) e
`INTEGRATIONS_ENCRYPTION_KEY`. El id y el secreto también se pueden escribir en Configuración. Paso a paso en
[`docs/INTEGRACION_GOOGLE.md`](INTEGRACION_GOOGLE.md).

**Puerto:** si `PORT` está ocupado en desarrollo, se usa el siguiente libre y se escribe en `.backend-port`
(el proxy de Vite lo lee). En producción el puerto es fijo.

## Pruebas

`npm test` crea o limpia `<DB_NAME>_TEST`, aplica migraciones y seeders y ejecuta las pruebas de
integración de `tests/integration/` y las unitarias de `tests/unit/`.
Necesita PostgreSQL con las credenciales de `.env`.

## Despliegue

Docker Compose, copias de seguridad y rotación de secretos: [`docs/DESPLIEGUE.md`](DESPLIEGUE.md).

## Swagger

`swagger.js` corre swagger-autogen (tags y resúmenes de las anotaciones `#swagger` de cada controller) y luego
completa cada operación leyendo las rutas de Express tal como se ejecutan (`scripts/openapi-routes.js`):

- **Ninguna ruta queda fuera:** las que el autogenerador no ve (handlers anidados como `controller.members.add`) se
  añaden desde Express, y lo documentado que no existe se quita.
- **Parámetros, query y cuerpo** salen de los esquemas zod de `validate(...)` (`middleware.schemas`).
- **Candado y permisos** salen de `verifyJWT`/`optionalAuth` y de `requirePermission`/`requireAnyPermission`
  (`middleware.permissions`); también se documentan archivos (`singleFile`), límites (429) y el honeypot.
- **Respuestas:** códigos de éxito con un ejemplo real (`swagger-examples.json`, sin JWT ni contraseñas) y todos los
  errores posibles con el esquema `Error` del errorHandler.

Al añadir una ruta, pon `#swagger.tags` y `#swagger.summary` en su controller; `npm run swagger` avisa si falta.
Tras cambiar respuestas, `npm run swagger:examples` actualiza los ejemplos.
