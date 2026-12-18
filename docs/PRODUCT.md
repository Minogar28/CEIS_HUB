# Product

<!-- impeccable:product-schema 1 -->

> Redactado a partir del repositorio y de las peticiones del proyecto. Las frases marcadas con *(inferido)* están por confirmar.

## Platform

web

## Users

- **Estudiantes de Ingeniería de Sistemas** de la Universidad de Cartagena: consultan noticias, eventos, pensum y semilleros, se
  inscriben y se postulan. Muchas veces desde el celular *(inferido)*.
- **Miembros y administradores del CEIS**: mantienen el contenido, los periodos de la Junta Directiva y sus representantes en el panel.
- **Docentes tutores**: administran su propio semillero y sus postulaciones.

## Product Purpose

Plataforma oficial del Consejo Estudiantil de Ingeniería de Sistemas: reúne en un sitio lo que el consejo publica y lo que
administra. Funciona si el estudiante encuentra lo vigente y si el consejo puede mantenerlo sin un desarrollador *(inferido)*.

## Operating Context

La Junta Directiva cambia por periodos. Dentro de cada uno hay hasta cuatro representantes por semestre, entre jornada diurna y
nocturna. Cada módulo del panel depende de los permisos de la persona.

## Capabilities and Constraints

- Interfaz en español, con modo claro y oscuro.
- Correo institucional `@unicartagena.edu.co` para registrarse.
- CSP estricta en producción: sin scripts en línea y sin cámara.
- Tablas: paginación siempre abajo y un solo icono de filtros arriba.
- "Junta Directiva", nunca "Mesa Directiva".

## Brand Commitments

- Nombre: CEIS HUB. Escudo: `src/assets/logo.png` (versión transparente en `public/android-chrome-*.png`).
- Colores del escudo: azules y verde azulado.
- React Bits para el registro, las grillas, el perfil, la credencial y el carné de la junta.

## Evidence on Hand

Los datos de demostración (`BACKEND/scripts/demo-data.json`) no son reales: no presentarlos como cifras ni testimonios.

## Accessibility & Inclusion

Objetivo WCAG AA *(inferido de las pruebas y componentes)*: uso con teclado, foco visible y respeto a `prefers-reduced-motion`.
