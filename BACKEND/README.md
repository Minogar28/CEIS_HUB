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
npm run db:setup              # crea la BD si falta, migra y siembra permisos/roles/superadmin
DEMO_USERS_PASSWORD=Demo1234 npm run db:seed:demo   # opcional: datos de demostración
npm run dev                   # http://localhost:8090/api
```

Con `db:seed:demo` quedan cuentas `superadmin@`, `admin@`, `editor@`, `estudiante@`,
`tutor.sidca@`, `tutor.gia@`… (todas `@unicartagena.edu.co`) con la contraseña indicada,
más semilleros, mesa directiva, noticias, eventos y postulaciones. Es idempotente y se niega
a correr en producción.

## Scripts

| Script | Qué hace |
|---|---|
| `dev` / `start` | Servidor con recarga / servidor de producción |
| `test` | Jest + supertest contra `<DB_NAME>_TEST` (se recrea en cada corrida) |
| `db:create` · `db:migrate` · `db:rollback` · `db:seed` · `db:status` · `db:setup` | Migraciones y seeders con umzug (tablas `public.migraciones` y `public.seeders`) |
| `db:seed:demo` | Datos de demostración (`scripts/demo-data.json`) |
| `e2e:server` | Backend para Playwright: BD `<DB_NAME>_E2E` limpia + demo, puerto 8191 |
| `swagger` | Regenera `swagger-output.json` |

## Arquitectura

```
Routes → Middlewares → Controllers → Services → Repositories → Models
                         │              │
                      Mappers        Integrations (correo, almacenamiento local / Google Drive)
```

| Capa | Responsabilidad |
|---|---|
| `Routes/` | Un archivo por módulo; declara auth, permiso, validación y handler de cada endpoint. **Es la fuente de verdad de la autorización.** |
| `Middlewares/` | `verifyJWT`/`optionalAuth`, `requirePermission`/`requireAnyPermission`, `validate` (zod → `req.valid`), `honeypot`, `publicWriteLimiter`, `singleFile` (multer), `errorHandler` |
| `Validators/` | Esquemas zod por módulo, con las mismas reglas que usa el frontend |
| `Controllers/` | Delgados: leen `req.valid`, llaman al service y responden. Llevan las anotaciones `#swagger` |
| `Services/` | Reglas de negocio, transacciones, auditoría y políticas (`Seedbed/policy.js`) |
| `Repositories/` | Consultas Sequelize, sin reglas de negocio |
| `Models/` | Definición y asociaciones. Mapean columnas en español a atributos en inglés |
| `Mappers/` | Model → DTO del contrato (nunca exponen `passwordHash`) |
| `Shared/` | `AppError`, paginación, permisos, auditoría, archivos, logger |
| `Integrations/` | Correo (nodemailer; sin SMTP queda en modo simulado) y almacenamiento (`local` o `drive`) |

### Convención de nombres

- **Base de datos:** español y `snake_case` (`fecha_creacion`, `codigo_estudiante`), con un schema por dominio:
  `seguridad`, `institucional`, `semilleros`, `documental`, `contenido`, `auditoria`.
- **Código y API:** inglés y `camelCase`, idénticos a los tipos del frontend
  (`firstName`, `studentCode`, `publishedAt`, `startDate`). El mapeo vive en los modelos con `field:`.
- Ids enteros en la BD y **strings** en la API.

## Seguridad

- JWT (`sub`, `companyId`). En cada petición el usuario y sus permisos se recargan desde la BD,
  así que desactivar una cuenta o quitar un rol tiene efecto inmediato.
- Permisos `modulo.accion` (catálogo en `Shared/permissions.js`, idéntico al del frontend; un test
  del frontend lo verifica). El rol `superadmin` concede todo y está protegido.
- Contraseñas con bcrypt y login de tiempo constante. La recuperación usa un token de un solo uso
  (sha256, 60 min). Las cuentas creadas desde el panel sin contraseña reciben una invitación por correo (72 h).
- Las escrituras públicas (registro, postulaciones, inscripciones, contacto) tienen rate limit y honeypot.
- Archivos: tipo real por *magic numbers*, lista blanca de MIME, nombre saneado y límite `MAX_UPLOAD_BYTES`.
  La vista previa usa URLs firmadas (HMAC, 10 min).
- `helmet`, CORS por lista (`CORS_ORIGIN`; en desarrollo cualquier `localhost`) y JSON de 1 MB como máximo.
- Las escrituras quedan registradas en `auditoria.registros`.

## Variables de entorno

Ver [`.env.example`](./.env.example). Lo mínimo: `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`,
`DB_PASSWORD` y `JWT_SECRET`. Si falta algo, el arranque falla con un mensaje claro (validación zod en
`src/Config/env.js`).

Almacenamiento: `STORAGE_DRIVER=local` (carpeta `STORAGE_LOCAL_DIR`) o `drive`
(`GOOGLE_APPLICATION_CREDENTIALS` + `GOOGLE_DRIVE_ROOT_FOLDER_ID`; la carpeta debe estar compartida
con la cuenta de servicio).

**Puerto:** si `PORT` está ocupado en desarrollo, se usa el siguiente libre y se escribe en `.backend-port`
(el proxy de Vite lo lee). En producción el puerto es fijo.

## Pruebas

`npm test` crea o limpia `<DB_NAME>_TEST`, aplica migraciones y seeders y ejecuta las pruebas de
integración de `tests/integration/` (auth, seguridad, mesa directiva, semilleros, documentos, contenido).
Necesita PostgreSQL con las credenciales de `.env`.

## Limitación conocida

swagger-autogen no resuelve handlers anidados (`controller.members.add`), así que algunos endpoints
protegidos de semilleros aparecen sin candado en Swagger. La protección real está en `Routes/`.
