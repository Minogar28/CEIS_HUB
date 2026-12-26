# Deuda técnica y malas prácticas

Inventario al **2026-12-18**. Cada punto dice **dónde** está, **por qué importa** y **qué falta**.
Lo resuelto en la gran revisión del 2026-12-17 se resume al final; el detalle queda en el historial de git.

## Lo que queda

| # | Qué | Dónde | Qué falta |
|---|---|---|---|
| 1 | Archivo en el límite de tamaño | `pages/settings/components/GoogleIntegration.tsx` (300 líneas) | Sacar el estado de la conexión a un componente propio cuando se vuelva a tocar |
| 2 | Casi en el límite | `pages/forms/components/FormEditorModal.tsx` (295 líneas) | Vigilar; dividir solo si crece |
| 3 | Nombres heredados en la BD | `institucional.integrantes_mesa`, `institucional.periodos_mesa` | Decisión tomada: **no renombrar**. La interfaz dice siempre "Junta Directiva" y el código `board`; renombrar tablas con datos no aporta y arriesga la migración |
| 4 | React Bits en `.jsx` + `.d.ts` | `components/reactbits/*` | Política vigente: se pasan a `.tsx` cuando haya que cambiarlos por algo más que estilos. Ninguno lo necesitó todavía |
| 5 | Colores literales en generadores de imagen | `helpers/credentialImage.ts`, `curriculum/helpers/mallaImage.ts` | Dibujan en `<canvas>`, que no lee variables CSS; si cambia la marca hay que tocarlos a mano |
| 6 | Swagger sin candado en algunos endpoints | `swagger-autogen` no resuelve handlers anidados (`controller.members.add`) | La protección real está en `Routes/`; si molesta, aplanar esos controllers o aceptar la limitación (documentada en `BACKEND.md`) |
| 7 | Docker sin probar en local | `docker-compose` + Dockerfile | Las imágenes nunca se construyeron en el equipo de desarrollo; las construye el job `docker` del CI. Verificar el primer despliegue real |
| 8 | HTTPS sin verificar | Despliegue | `DESPLIEGUE.md` documenta cookies `Secure` y HSTS; falta probarlo detrás de un proxy/TLS real |

## Resuelto (revisión 2026-12-17)

Se aplicó una limpieza amplia; lo esencial:

- **Una sola fuente de verdad** por tema: navegación pública en `routes/publicNav.ts`, contenido de
  páginas y pie solo en la BD (`/api/site`), catálogos editables en `/admin/catalogos`, datos
  compartidos con `createSharedResource`.
- **Sin mocks ni datos falsos**: la capa mock se eliminó; las páginas consumen la API real y los
  listados públicos buscan y paginan en el servidor.
- **Componentes compartidos** en vez de código copiado: `IconButton`, `ModalActions`,
  `SegmentedControl`, `TableToolbar`, `FilterMenu`, `ViewSwitch`, `EmptyState`, `CardGridState`.
- **Guía de estudio como módulo propio**: `/api/study-guides` con `study_guides.update` y
  `pages/studyguide/{index,admin}`, separado del pensum (que conserva solo la malla y las asignaturas).
- **Carruseles DuskUI** en `components/dusk/`: `CoverflowCarousel`/`CoverflowGallery` para direcciones,
  fotos de grupo y recuerdos; `PhotoCarousel` eliminado.
- **Una sola librería de íconos** (lucide-react); colores por tokens (`ceis-*`, `surface-*`, `footer-*`,
  `whatsapp`); contraste AA corregido (turquesa `#15717b`, gris `#5b6474`).
- **Archivos grandes divididos**: `documents/index.tsx` 464 → ~150, `CommandPalette.tsx` 444 → ~225,
  `Services/Seedbed` 331 → ~235. Regla vigente: ~300 líneas como techo blando.
- **Accesibilidad medida**: `e2e/axe-performance.spec.ts` corre axe (WCAG 2.1 A/AA) en las páginas
  principales y vigila CPU/memoria en reposo; encontró y se corrigieron varios hallazgos.
- **Seguridad**: sesión en cookies HttpOnly + refresh rotatorio, permisos recargados por petición,
  rate limit y honeypot en escrituras públicas, archivos con magic numbers y URLs firmadas,
  secretos de Google cifrados (AES-256-GCM), auditoría de escrituras.
