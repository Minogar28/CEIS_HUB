# Deuda técnica y malas prácticas

Revisión del código al 2026-12-17, aplicada el mismo día. Cada punto dice **dónde** estaba, **qué se hizo** y, si algo
quedó a medias, **qué falta**. Prioridad original: **P1** causaba errores o confusión real · **P2** frenaba cambios · **P3** limpieza.

## Lo que queda

| # | Qué | Dónde | Qué falta |
|---|---|---|---|
| 8 | Un archivo roza las 300 líneas | `settings/components/GoogleIntegration.tsx` (300). `FormEditorModal.tsx` bajó a 295 con `IconButton` y `ModalActions` | Sacar el estado de la conexión a un componente propio cuando se vuelva a tocar |
| 22 | Contraste en el coverflow de Direcciones | `components/dusk/CoverflowCarousel.tsx` en "Sobre el CEIS" | Las tarjetas laterales se atenúan (opacidad y brillo) y su texto queda en 1,9–3,2:1; axe lo marca como grave en `/ceis`. Decidir: no atenuar las tarjetas con texto, o atenuar solo las fotos |
| 13 | Las tablas de la BD conservan "mesa" | `institucional.integrantes_mesa`, `institucional.periodos_mesa` | Decisión: no se renombran. La interfaz dice siempre "Junta Directiva" y el código `board`; renombrar tablas con datos no aporta nada y arriesga la migración |
| 16 | Componentes de React Bits en `.jsx` con su `.d.ts` | `components/reactbits/*` | Política: se pasan a `.tsx` cuando haya que cambiarlos por algo más que estilos. Ninguno lo necesitó en esta revisión |
| 15 | Colores literales en los generadores de imágenes | `helpers/credentialImage.ts`, `curriculum/helpers/mallaImage.ts` | Dibujan en un `<canvas>`, que no lee variables CSS. Si cambia la marca hay que tocarlos a mano |

## Resuelto

### P1: varias fuentes de verdad
1. **Navegación pública en tres lugares.** Ahora vive en `routes/publicNav.ts` (`PUBLIC_PAGES`: nombre, descripción, ícono,
   grupo y palabras clave). La barra superior arma sus grupos de ahí y la paleta (Ctrl+K) también. El pie sigue en la BD a
   propósito: lo edita el CEIS y puede enlazar a sitios externos.
2. **Noticias y eventos de a 100, filtrados en el navegador.** La página de noticias pide al servidor la búsqueda (título,
   resumen y etiquetas), la categoría y la página; la de eventos, la pestaña, el tipo y la página, y los totales de cada
   pestaña. La paleta busca noticias y eventos en el servidor con 300 ms de espera entre teclas. El calendario ya pedía solo el
   mes visible.
3. **Empresa fija en el sitio público.** Decisión: **el sistema es de una sola organización** (el CEIS). El sitio público usa
   `config.companyId` y el panel la empresa del usuario, que es la misma. Las columnas `id_empresa` se conservan para no
   reescribir el esquema; si algún día hubiera otra organización, el sitio público tendría que resolverla por dominio.

### P2: código repetido o mal agrupado
4. **Store externo copiado tres veces.** `hooks/createSharedResource.ts` hace el pedido único, el reintento y la publicación;
   lo usan `useSiteFooter`, `useSiteModules` y `useCatalogs`. `useReactions` queda aparte: guarda un valor por contenido, no uno solo.
5. **Cinco `STATUS_OPTIONS`.** Ahora `ACTIVE_FILTER` (integrantes), `PERIOD_FILTER` (periodos), `CURRENT_FILTER` (pensums) y,
   en `users/helpers/users.ts`, `USER_STATUS_FILTER` y `USER_STATUS_OPTIONS` (derivadas de `STATUS_META`).
6. **"Hackathon en ámbar" ×3.** `eventTypeVariant(type)` en `pages/events/helpers/events.ts`.
7. **Controladores con dos estructuras.** `BoardMember`, `Role`, `User` y `Seedbed` pasaron a un solo `index.js`, como los
   demás. Los grupos de semilleros (`members`, `projects`, `applications`) siguen exportándose igual.
8. **Archivos de más de 300 líneas.** `documents/index.tsx` 464 → 146 (`UploadPanel`, `DocumentItems`, `ItemActions`,
   `DocumentDialogs`); `CommandPalette.tsx` 444 → 224 (la búsqueda está en `command-palette/usePaletteSearch.ts`);
   `seedbeds/Detail.tsx` 323 → 245 (`SeedbedDetailCards.tsx`); `HeroCarousel.tsx` sin el mapeo de noticias
   (`helpers/heroSlides.ts`); `Services/Seedbed` 331 → 235 (postulaciones en `Services/Seedbed/applications.js`).
9. **Hooks con JSX.** `useHome` y `useNews` son `.ts` y devuelven datos: el botón dice qué ícono quiere (`icon: 'arrow'` o un
   ícono de contenido) y la diapositiva qué decoración (`decor: 'logo' | 'news'`); el carrusel decide qué pintar. Lo mismo la
   paleta: cada resultado trae el componente del ícono, no un elemento.
10. **Textos del hero en el código.** Los botones de la bienvenida son elementos de la sección `hero` (texto, enlace e ícono) y
    el texto sobre las noticias del carrusel es la línea superior de la sección `news`. Se editan en Configuración → Inicio. El
    seeder `20261218000010-textos-hero` los agrega a una BD que ya tenía la portada, sin pisar lo editado.
11. **`eslint-disable react-hooks/exhaustive-deps`.** `useAsyncResource` y `usePaginatedList` leen el cargador con
    `useEffectEvent`; `CurriculumMap` calcula la cadena de prerrequisitos dentro del `useMemo`. No queda ninguno.

19. **Botones de solo icono copiados ~50 veces** (`<Button variant="ghost" size="sm" className="p-2 …" title="…">`).
    Ahora `components/ui/IconButton`: el `label` es a la vez `aria-label` y tooltip, y `danger` lo tiñe de rojo. Varios
    botones que solo tenían `title` ganaron nombre accesible. Formularios tenía su propio `IconButton` local: se quitó.
20. **Pie de los modales repetido en 16 formularios** (Cancelar + acción principal). Ahora `components/ui/ModalActions`,
    con spinner, deshabilitado, iconos y envío por `type="submit"` o `form="id"`.
21. **Pestañas de texto hechas a mano** (Mes/Semana, Próximos/Pasados) y **buscador y chips propios** en Noticias y Eventos.
    Ahora `components/ui/SegmentedControl` y `TableToolbar` (búsqueda + icono de filtros + cambio de vista).
    `PhotoCarousel` se borró: lo reemplazó `CoverflowGallery`.

### P2: nombres ambiguos
12. **`curriculum`/`curricula` y `about`/`ceis`.** Las páginas del panel están junto a su página pública, como ya estaban
    eventos y semilleros: `pages/curriculum/admin` y `pages/about/admin`.
13. **Junta/Mesa Directiva.** La interfaz dice "Junta Directiva" en todas partes (ver arriba lo que queda en la BD).

### P3: estilos e íconos
14. **Dos librerías de íconos.** Solo Lucide. Se quitaron `@hugeicons/react` y `@hugeicons/core-free-icons`; el logo de
    WhatsApp va en línea (Lucide no trae marcas) y los trazos de corazón, estrella y pulgar de `PulseHeart` están copiados en el
    componente.
15. **Colores sueltos.** Tokens nuevos en `index.css`: `ceis-primary-strong` y `ceis-primary-deep` (botones), `circuit` y
    `night` (fondo de circuitos), `footer-*` (el pie ya no usa clases `slate-*`) y `whatsapp`/`whatsapp-ink`.
    Los botones principales ya **no llevan degradado**, y el hero de "Sobre el CEIS" usa el mismo azul liso del inicio.
    El turquesa de la marca pasó de `#1c8793` (4,25:1 sobre blanco) a `#15717b` (5,7:1) y el gris de texto secundario a
    `#5b6474`: así cumplen AA en texto pequeño, también sobre sus fondos tenues.

### Pruebas
17. **Rendimiento.** `e2e/axe-performance.spec.ts` mide en Chrome el tiempo de CPU del inicio durante 3 s en reposo
    (menos de 0,45 s) y la memoria de JavaScript (menos de 120 MB).
18. **Accesibilidad.** La misma prueba pasa `@axe-core/playwright` (WCAG 2.1 A y AA) por noticias, eventos, semilleros, pensum,
    la guía de estudio, "Sobre el CEIS", el login, el 404, el inicio, el panel y Configuración; falla con cualquier hallazgo grave o crítico.
    Al estrenarla encontró y se corrigieron: contraste del turquesa y del gris, nombres accesibles que no incluían el texto
    visible (chips de semestre, nodos de la malla, botón de la cuenta), un `li` fuera de su lista y un `aria-label` en un `div`.

### Antes de esta revisión
- **Listas fijas en tres capas** (áreas, líneas, categorías y tipos): ahora son datos de `institucional.catalogos`.
- **Logo con margen:** `logo.png` es la insignia circular con fondo blanco; las copias sin uso de `src/assets/` se borraron.
- **Contenido de ejemplo en el código:** el texto de las páginas y del pie vive **solo en la BD**.
- **Archivos sin uso borrados:** índices que nadie importaba, `health.service.ts`, `CircuitBoard.tsx` y `DominoLettering`.
- **Fondo de circuitos:** estático en todo el sitio; solo el 404 anima pulsos sobre las pistas (y no con movimiento reducido).
- **Texto falso en el panel** sobre el Drive institucional, retirado.
- **Documentación** reunida en `docs/`.
