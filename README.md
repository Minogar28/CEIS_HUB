# CEIS HUB

Portal web del **Consejo Estudiantil de Ingeniería de Sistemas (CEIS)** de la Universidad de Cartagena. Reúne la
información para los estudiantes del programa (noticias, eventos, semilleros, pensum y Junta Directiva). También trae un
panel para que el consejo, los tutores y los editores la administren.

| Parte | Tecnología |
|---|---|
| Backend (`BACKEND/`) | Node 22, Express 5, Sequelize 6, PostgreSQL, zod, Jest |
| Frontend (`FRONTEND/`) | React 19, TypeScript, Vite 8, Tailwind CSS 4, React Router 7, React Flow, componentes de React Bits, Vitest y Playwright |
| Integraciones | Google Drive, Docs y Forms (OAuth), correo SMTP, almacenamiento local o en Drive |

## Qué hay hoy

### Sitio público
- **Inicio:** próximos eventos y últimas noticias en tarjetas animadas, formularios abiertos, **Recuerdos** (fotos de eventos
  pasados en carrusel) y secciones editables, incluidos los botones de la bienvenida.
- **Noticias** y **Eventos:** vista en cuadrícula o en lista, con su detalle; la búsqueda, los filtros y las páginas van al servidor. La inscripción a eventos pide correo institucional.
- **Calendario** por mes o por semana.
- **Semilleros:** ficha con tutores, integrantes y proyectos, y postulación.
- **Pensum:** varias versiones y el avance del estudiante. La **malla curricular** es horizontal, muestra los
  prerrequisitos (React Flow) y se descarga en PNG.
- **Sobre el CEIS:**
  - Pilares, direcciones y comités, editables desde el panel.
  - **Junta Directiva del periodo vigente, con sus fotos de grupo en carrusel**, y carné 3D (Lanyard).
  - Representantes por semestre y documentos públicos.
- **Contacto** y **perfil** propio (datos, foto y credencial descargable).
- **Reacciones:** corazón en noticias, eventos y semilleros, y estrellas de 1 a 5 en los eventos finalizados.
- Registro, inicio de sesión (sobre el fondo de circuitos), recuperación y cambio de contraseña. Modo claro y oscuro.
- Página 404 con el mensaje que se descifra letra a letra sobre circuitos animados.

### Panel (`/admin`)
El botón **Panel** aparece en el menú de la cuenta de quien tenga algo que administrar. Eso incluye al
superadmin, al Administrador CEIS, a editores, a tutores y a cualquier rol creado a medida. Un estudiante sin más permisos
no lo ve. En el menú lateral cada cuenta ve solo los módulos que su rol permite.

| Sección | Módulos |
|---|---|
| General | Inicio con el resumen de cada módulo |
| Investigación | Semilleros y postulaciones (un tutor solo gestiona el suyo) |
| Documentos | Gestión documental. Crea Documentos, Hojas y Presentaciones de Google en las carpetas conectadas |
| Contenido | Noticias, eventos, calendario, mensajes de contacto y **formularios** publicados en Google Forms |
| Institucional | Junta Directiva por periodos (integrantes, representantes y varias fotos de grupo). Cada integrante recibe una cuenta con el rol Miembro CEIS y su código estudiantil como clave inicial, que debe cambiar al entrar. Pensum con importación desde Excel |
| Seguridad | Usuarios, y roles y permisos. Solo el superadmin y el Administrador CEIS crean roles |
| Sistema | Analítica de visitas, auditoría y catálogos. Configuración: cuenta de Google, contenido de las páginas, recuerdos y pie de página (con el canal de WhatsApp) |

### Seguridad
- Sesión en cookies `HttpOnly` con refresh rotatorio.
- Permisos comprobados en cada endpoint.
- CSP, límites de peticiones y de subidas, y validación del contenido real de cada archivo.
- Auditoría de cada escritura.
- Secretos de Google cifrados (AES-256-GCM).

Detalle en [`docs/BACKEND.md`](docs/BACKEND.md#seguridad).

## Inicio rápido

Requisitos: Node 22 y PostgreSQL.

```bash
# Backend (http://localhost:8090/api)
cd BACKEND
npm install
cp .env.example .env            # completar DB_* y JWT_SECRET; para Google, también INTEGRATIONS_ENCRYPTION_KEY
npm run db:setup                # crea la BD, migra y siembra permisos, roles y superadmin
DEMO_USERS_PASSWORD=Demo1234 npm run db:seed:demo   # opcional: datos y cuentas de demostración
npm run dev

# Frontend (http://localhost:5173), en otra terminal
cd FRONTEND
npm install
npm run dev
```

Al traer cambios nuevos, ejecuta `npm run db:migrate` y `npm run db:seed` en `BACKEND/` y reinicia el backend.

## Pruebas

| Dónde | Comando | Qué cubre |
|---|---|---|
| `BACKEND/` | `npm test` | Integración contra PostgreSQL real (BD `<DB_NAME>_TEST`) y unitarias |
| `FRONTEND/` | `npm test` | Vitest: funciones puras y contrato con el backend |
| `FRONTEND/` | `npm run test:e2e` | Playwright: levanta su propio backend (:8191) y el build (:5183) |

## Documentación

| Documento | Contenido |
|---|---|
| [`docs/BACKEND.md`](docs/BACKEND.md) | Arquitectura por capas, seguridad, variables de entorno |
| [`docs/API_CONTRACT.md`](docs/API_CONTRACT.md) | Contrato de la API con el frontend |
| [`docs/FRONTEND.md`](docs/FRONTEND.md) | Arquitectura del frontend, cómo agregar un módulo, cuentas de prueba |
| [`docs/REACT_BITS.md`](docs/REACT_BITS.md) | Componentes de React Bits copiados y qué se les cambió |
| [`docs/PRODUCT.md`](docs/PRODUCT.md) · [`docs/DESIGN.md`](docs/DESIGN.md) | Público, tono y sistema visual |
| [`docs/INTEGRACION_GOOGLE.md`](docs/INTEGRACION_GOOGLE.md) | Conectar Google Drive, Docs y Forms paso a paso |
| [`docs/DESPLIEGUE.md`](docs/DESPLIEGUE.md) | Producción con Docker Compose, copias de seguridad y secretos |
| [`docs/PLAN_DESARROLLO.md`](docs/PLAN_DESARROLLO.md) | Plan, estado actual, pendientes y riesgos |
| [`docs/DEUDA_TECNICA.md`](docs/DEUDA_TECNICA.md) | Malas prácticas y código por mejorar, con prioridad |
