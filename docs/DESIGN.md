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
`primary` marca estado y selección. Para texto pequeño sobre blanco usar `dark` o `primary-strong`: `primary` queda en 4,25:1.

## Typography

Inter Variable en todo. Cifras en tablas y fechas con `tabular-nums`. Títulos de sección sin mayúsculas sostenidas.

## Layout

Panel: barra lateral de 256 px y barra superior de 64 px, ambas pegadas al borde y alineadas; contenido hasta 1280 px. Bajo 1024 px
la lateral pasa a cajón. Sitio público: barra flotante que crece y descubre tarjetas.

## Elevation & Depth

Borde de 1 px en tarjetas y barras. El vidrio se reserva para modales y acceso; nunca para dos capas contiguas.

## Shapes

Tarjetas de 16 px, controles de 12 px, elementos de menú de 8 px. Píldoras solo en la navegación pública y los filtros.

## Do's and Don'ts

- Una tabla lleva su búsqueda y su icono de filtros arriba, y la paginación abajo.
- No superponer la barra superior y la lateral.
- No poner degradados en textos ni bordes laterales de color.
