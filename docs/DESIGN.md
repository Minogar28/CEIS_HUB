---
name: CEIS HUB
description: Sitio y panel del Consejo Estudiantil de Ingeniería de Sistemas
colors:
  primary: "#1c8793"
  primary-strong: "#146670"
  secondary: "#32c5af"
  dark: "#0f4c81"
  accent: "#4677ea"
  udec-blue: "#003366"
  surface: "#ffffff"
  surface-2: "#f8fafc"
  surface-3: "#f1f5f9"
  fg: "#1e293b"
  fg-muted: "#64748b"
  border: "#e2e8f0"
typography:
  display:
    fontFamily: "Inter Variable, Inter, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 700
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Inter Variable, Inter, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
  body:
    fontFamily: "Inter Variable, Inter, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
  label:
    fontFamily: "Inter Variable, Inter, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
rounded:
  md: "8px"
  lg: "12px"
  xl: "16px"
components:
  nav-item-active:
    textColor: "{colors.dark}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.xl}"
    padding: "24px"
  table:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.xl}"
---

## Overview

Interfaz clara y sobria en los azules y verdes del escudo. El panel prioriza encontrar y editar; el sitio público admite más
expresión (carné colgante, grillas que toman color, credencial metálica).

## Colors

Los tokens viven en `src/index.css` y cambian con el tema: usar `bg-surface`, `text-fg`, `border-border`, no grises sueltos.
`primary` marca estado y selección. En oscuro `text-ceis-primary` se aclara solo al verde azulado para llegar a 4,5:1.
Errores con `text-danger` / `border-danger`.

## Typography

Inter Variable en todo. Cifras en tablas y fechas con `tabular-nums`. Títulos y encabezados de tabla sin mayúsculas sostenidas.
Nada de lectura por debajo de 12 px (salvo dentro del lienzo de la malla y la credencial); listados y diálogos se leen a 14 px.

## Layout

Panel: barra lateral de 256 px y barra superior de 64 px, ambas pegadas al borde y alineadas; contenido hasta 1280 px. Bajo 1024 px
la lateral pasa a cajón. Sitio público: barra flotante que crece y descubre tarjetas.

## Elevation & Depth

Borde de 1 px en tarjetas y barras. El vidrio se reserva para modales y acceso; nunca para dos capas contiguas. El fondo lleva
los circuitos y nada más: sin halos ni degradados decorativos.

## Composición

- **La tarjeta es para objetos independientes** (eventos, noticias, formularios, semilleros). Las comparaciones van en lista o tabla con divisores.
- **Portada:** los eventos son una agenda (fecha en columna y traza de circuito con un nodo por evento; el lleno es el próximo); las noticias, una principal y una lista compacta.
- **Representantes:** una pestaña por semestre y sus retratos en `ChromaGrid`, que toman color bajo el cursor; la jornada va en cada tarjeta.
- **Inicio del panel:** primero lo que espera una acción, con su verbo; después los contadores en filas agrupadas como el menú.
- **Una acción sólida por vista**; las secundarias van en contorno o texto.
- **Estados:** cada vacío o error dice qué pasó y ofrece una salida.

## Movimiento

Desplegables de 150 a 250 ms desde el control que los abre; se cierran antes de lo que tardan en abrir. El contenido se ve sin
esperar animaciones (`Reveal` solo anima lo que entra desde fuera de la pantalla, 200 ms). El panel no anima cifras ni entradas.
Con ratón, un cursor propio con el nombre de quien navega (`UserCursor`) acompaña todo el sitio; los campos de texto conservan el
del sistema. Las tarjetas de la portada y del inicio del panel llevan una luz que sigue al mouse (`GlowCard`).

## Shapes

Tarjetas de 16 px, controles de 12 px, elementos de menú de 8 px. Píldoras solo en la navegación pública y los filtros.

## Do's and Don'ts

- Una tabla lleva su búsqueda y su icono de filtros arriba, y la paginación abajo.
- No superponer la barra superior y la lateral.
- No poner degradados en textos, barras ni fondos, ni bordes laterales de color.
