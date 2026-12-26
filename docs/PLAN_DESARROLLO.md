# Plan de desarrollo — CEIS HUB

> Estado del proyecto al **2026-12-18**. Este documento describe lo que existe hoy,
> la arquitectura vigente y lo que falta. La referencia del contrato HTTP es
> [`API_CONTRACT.md`](API_CONTRACT.md); la deuda técnica detallada, [`DEUDA_TECNICA.md`](DEUDA_TECNICA.md).
>
> El análisis y el plan **originales** (diagnóstico pre-implementación, fases 0–7 y matriz de
> trazabilidad) se retiraron una vez completadas todas las fases; lo que queda de aquel documento
> vive en este resumen y en el historial de git.

---

## 1. Resumen ejecutivo

| Área | Estado | Comentario |
|---|---|---|
| Frontend | Completo | SPA React 19 + TS: sitio público + panel administrativo por permisos. Sin mocks: todo consume la API real. |
| Backend | Completo | API REST Express 5 + Sequelize + PostgreSQL con arquitectura por capas, 20 módulos, validación zod, auditoría y Swagger. |
| Base de datos | Completa | 19 migraciones versionadas (umzug), un schema por dominio, seeders de permisos/roles/contenido y datos de demostración. |
| Integración front ↔ back | Completa | Sesión en cookies HttpOnly con refresh rotatorio, permisos recargados en cada petición y E2E de Playwright contra backend real. |

**Pendiente real:** la deuda técnica de [`DEUDA_TECNICA.md`](DEUDA_TECNICA.md) y la verificación en
infraestructura (imágenes Docker, despliegue con HTTPS). No quedan fases del plan original sin cerrar.

---

## 2. Arquitectura vigente

### Backend (`BACKEND/`)

```
Routes → Middlewares → Controllers → Services → Repositories → Models → PostgreSQL
                         │              │
                      Mappers        Integrations (correo, almacenamiento, Excel, Google Drive/Docs/Forms)
```

- Un archivo de rutas por módulo en `Routes/`, montados en `Routes/index.js`
  (`/auth`, `/users`, `/roles`, `/ceis`, `/seedbeds`, `/documents`, `/news`, `/events`, `/contact`,
  `/files`, `/curricula`, `/study-guides`, `/site`, `/catalogs`, `/reactions`, `/integrations`,
  `/forms`, `/dashboard`, `/analytics`, `/audit`).
- `Middlewares/`: `verifyJWT`/`optionalAuth`, `requirePermission`/`requireAnyPermission`, `validate`
  (zod → `req.valid`), `honeypot`, `publicWriteLimiter`, `singleFile`, `errorHandler`.
- `Validators/` con las mismas reglas que los schemas zod del frontend; `Mappers/` traducen la BD
  (español, snake_case) al contrato (inglés, camelCase) y nunca exponen `passwordHash`.
- Errores con `AppError(status, mensaje, code, fields)`; listados paginados
  `{ data, page, limit, total, totalPages }`; escrituras en transacción y registradas en `auditoria.registros`.
- Convenciones: schemas por dominio (`seguridad`, `institucional`, `semilleros`, `documental`,
  `contenido`, `auditoria`, `academico`), ids enteros en BD y strings en la API, borrado lógico,
  `id_empresa` en todas las tablas (multi-empresa por columna, aunque hoy hay una sola organización).

Detalle completo: [`BACKEND.md`](BACKEND.md).

### Frontend (`FRONTEND/`)

```
types/ → helpers/ → services/ → hooks/ → components/pages/
```

- `pages/<modulo>/` autocontenidas: `index.tsx` + `components/` + `hooks/` + `helpers/`;
  el panel vive en `admin/` junto a la página pública cuando el módulo la tiene
  (`about`, `curriculum`, `events`, `news`, `seedbeds`, `studyguide`).
- `routes/appRoutes.tsx` es la fuente única de navegación del panel (Router + guard de permiso +
  menú lateral); `routes/publicNav.ts` la del sitio público y la paleta de comandos (Ctrl+K).
- `components/dusk/`: Carousel de DuskUI adaptado con su coverflow (`CoverflowCarousel`,
  `CoverflowGallery`); `components/reactbits/`: componentes de React Bits en `.jsx` + `.d.ts`.
- Contenido de las páginas y del pie sale de la BD (`/api/site`); datos compartidos con
  `hooks/createSharedResource.ts`.

Detalle completo: [`FRONTEND.md`](FRONTEND.md).

---

## 3. Módulos implementados

| Dominio | Backend | Frontend |
|---|---|---|
| Auth y cuentas | `/auth/*`, `/users`, `/roles`, recuperación por correo, invitaciones, cambio de contraseña | Login, registro, perfil (`/perfil`), guards por permiso |
| Junta Directiva | `/ceis` — periodos, integrantes, representantes por semestre/jornada, fotos de grupo | "Sobre el CEIS", `/admin/ceis/junta-directiva`, credencial PNG |
| Semilleros | `/seedbeds` — semilleros, tutores, integrantes, proyectos, postulaciones (`manage_own`) | `/semilleros`, administración y postulaciones |
| Documentos | `/documents`, `/files` — local o Google Drive, magic numbers, vista previa firmada | `/documentos`, panel de gestión |
| Contenido | `/news`, `/events` (+inscripciones), `/contact`, `/forms` (Google Forms), `/reactions` | Noticias, eventos, calendario, contacto, formularios abiertos |
| Pensum | `/curricula` — versiones con jornada (`shift`) y año, asignaturas, prerrequisitos, importación/exportación Excel | `/pensum` con malla React Flow y simulador de avance, `/admin/pensum` |
| Guía de estudio | `/study-guides` — módulo propio, permiso `study_guides.update`: tips por semestre y recursos por asignatura | `/guia-estudio` (buscador, pensum y semestre en URL) y `/admin/guia-estudio` |
| Simulador de notas | Sin API: las notas viven en el navegador. Permiso `grade_simulator.use`, activable por rol | `/simulador-notas` (con sesión): el estudiante elige sus materias (ninguna por defecto, de cualquier semestre); cortes 30/30/40, nota necesaria, definitiva y promedios |
| Sitio y configuración | `/site` — secciones de cada página pública, pie de página, recuerdos, canal de WhatsApp | Configuración → contenido de páginas, recuerdos, pie |
| Catálogos | `/catalogs` — áreas, líneas, categorías, tipos | `/admin/catalogos` |
| Analítica y auditoría | `/analytics`, `/audit`, `/dashboard` | `/admin/analitica`, `/admin/auditoria`, dashboard |
| Google | `/integrations` — OAuth, Drive, Docs, Forms; secretos cifrados AES-256-GCM | Configuración → cuenta de Google, formularios |

Cuentas de demostración: `npm run db:seed:demo` en `BACKEND/` (`superadmin@`, `admin@`, `editor@`,
`estudiante@`, `tutor.sidca@`, `tutor.gia@`… `@unicartagena.edu.co`).

---

## 4. Calidad y verificación

| Nivel | Herramienta | Cobertura |
|---|---|---|
| Backend | Jest + supertest | ~160 pruebas de integración y unitarias contra `<DB_NAME>_TEST` recreada en cada corrida |
| Frontend | Vitest | 53 pruebas de funciones puras y contrato (permisos, schemas, helpers) |
| E2E | Playwright | Suite completa contra backend real (`e2e:server`, BD `<DB_NAME>_E2E`): flujos, accesibilidad axe (WCAG 2.1 A/AA) y rendimiento |
| Estática | ESLint, `tsc -b`, `vite build` | Limpios |
| Documentación API | swagger-autogen | `/swagger` fuera de producción (ver limitación conocida en `BACKEND.md`) |

---

## 5. Deuda técnica y mejoras pendientes

El inventario completo y priorizado está en [`DEUDA_TECNICA.md`](DEUDA_TECNICA.md). Resumen:

- **Accesibilidad:** contraste de las tarjetas laterales del coverflow (grave en axe, `/ceis`).
- **Contenido:** `CoverflowGallery` recorta fotos de grupo (`object-cover` 4:3) que antes se veían completas.
- **Tamaño de archivos:** `GoogleIntegration.tsx` (300 líneas) y `FormEditorModal.tsx` (295) en el límite auto-impuesto.
- **Nombres heredados:** tablas `institucional.*_mesa` conservan "mesa" (decisión: no renombrar con datos).
- **Componentes:** React Bits siguen en `.jsx` + `.d.ts` (política: a `.tsx` al modificarlos).
- **Canvas:** colores literales en `credentialImage.ts` y `mallaImage.ts` (no leen variables CSS).
- **Infraestructura:** imágenes Docker sin probar localmente (las construye el CI) y despliegue con HTTPS por verificar.

### Mejoras posibles (no comprometidas)

- Job de reconciliación Drive ↔ espejo de metadatos para cambios hechos directamente en Drive.
- Menú lateral dinámico desde `modulos`/`rol_modulo` (hoy el menú se deriva de `appRoutes.tsx` y filtra por permisos; las tablas existen sin exponerse).
- Multi-empresa real: la columna `id_empresa` está en todas las tablas; el sitio público asume una sola organización (`config.companyId`).

---

## 6. Convenciones de trabajo

- **Ramas:** `feat/<modulo>` desde `main`; un PR por módulo con su capa completa.
- **Commits:** Conventional Commits en español (`feat(seedbeds): …`, `fix(auth): …`).
- **Contrato primero:** endpoint nuevo se documenta en `API_CONTRACT.md` antes del código.
- **Secretos:** solo en `.env` (ignorado) o cifrados en BD (integraciones); `.env.example` siempre actualizado.
- **Swagger:** anotaciones `#swagger` en el controller.
- **Mensajes al usuario:** en español, nunca detalles técnicos.
- **Definición de terminado por endpoint:** ruta protegida con permiso (salvo públicas declaradas), `validate()` con allow-list, respuesta por mapper, `AppError` con código, paginación en listados, transacción en escrituras multi-tabla, auditoría y test de integración.
