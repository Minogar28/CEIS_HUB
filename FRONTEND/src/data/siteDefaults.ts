import type { SiteFooter } from '@/types/site.types';

/**
 * Contenido de fábrica del pie de página (igual a DEFAULT_FOOTER del backend).
 * Se muestra mientras llega GET /api/site/footer o si el backend no responde.
 */
export const DEFAULT_FOOTER: SiteFooter = {
  description:
    'Plataforma oficial del Consejo Estudiantil de Ingeniería de Sistemas de la Universidad de Cartagena. Uniendo la comunidad académica, proyectos, eventos y recursos de estudio.',
  addressLines: ['Campus Piedra de Bolívar', 'Facultad de Ingeniería · Universidad de Cartagena'],
  contactEmail: '',
  columns: [
    {
      title: 'Navegación',
      links: [
        { label: 'Noticias y comunicados', url: '/noticias' },
        { label: 'Calendario de eventos', url: '/eventos' },
        { label: 'Semilleros de investigación', url: '/semilleros' },
        { label: 'Pensum interactivo', url: '/pensum' },
        { label: 'Sobre la Mesa Directiva', url: '/ceis' },
      ],
    },
    {
      title: 'Enlaces UdeC',
      links: [
        { label: 'Portal Universidad', url: 'https://www.unicartagena.edu.co' },
        { label: 'Plataforma SIA', url: 'https://sia.unicartagena.edu.co' },
        { label: 'Campus Virtual', url: 'https://aulavirtual.unicartagena.edu.co' },
      ],
    },
  ],
  copyright: '© {year} CEIS — Consejo Estudiantil de Ingeniería de Sistemas | Universidad de Cartagena',
};

export const renderCopyright = (text: string) => text.replaceAll('{year}', String(new Date().getFullYear()));
