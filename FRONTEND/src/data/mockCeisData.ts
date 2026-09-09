import type { Committee, CouncilDocument, Directorate } from '@/types/ceis.types';

// NOTA: los integrantes de la Mesa Directiva (antes BOARD_MEMBERS aquí) ahora se
// gestionan como un recurso editable desde el panel admin — ver
// src/mocks/seed.ts (seedBoardMembers), src/mocks/handlers/ceis.ts y
// src/services/ceisService.ts. src/pages/public/AboutCeis.tsx los consume vía
// listBoardMembers() en lugar de un array estático.

export const DIRECTORATES: Directorate[] = [
  {
    id: 'dir-bienestar',
    name: 'Dirección de Bienestar',
    logoUrl: '/direccion-bienestar.png',
    description:
      'Pedagogía y bienestar estudiantil: salud mental, deporte, arte y actividades recreativas para toda la comunidad.',
  },
  {
    id: 'dir-comunicaciones',
    name: 'Dirección de Comunicaciones',
    logoUrl: '/direccion-comunicaciones.png',
    description:
      'Imagen institucional del CEIS, gestión de redes sociales, boletines y cobertura oficial de eventos.',
  },
  {
    id: 'dir-financiera',
    name: 'Dirección Financiera',
    logoUrl: '/direccion-financiera.png',
    description:
      'Administración transparente del presupuesto, tesorería y rendición de cuentas del Consejo Estudiantil.',
  },
  {
    id: 'dir-logistica',
    name: 'Dirección de Logística',
    logoUrl: '/direccion-logistica.png',
    description:
      'Planeación y coordinación operativa de espacios, recursos y cronogramas para las actividades del CEIS.',
  },
  {
    id: 'dir-veeduria',
    name: 'Dirección de Veeduría',
    logoUrl: '/direccion-veeduria.png',
    description:
      'Control social y seguimiento a la gestión académica y administrativa en beneficio de los estudiantes.',
  },
];

export const COMMITTEES: Committee[] = [
  {
    id: 'com-01',
    name: 'Comité Académico y Curricular',
    leader: 'Sofía Elena Mendoza',
    description: 'Atiende dudas sobre homologaciones, créditos, adiciones/cancelaciones y asesora en reclamaciones ante profesores o consejo.',
    responsibilities: [
      'Revisión y canalización de solicitudes PQRS académicas.',
      'Organización de monitorías y grupos de estudio entre pares.',
      'Representación en comités de currículo.',
    ],
    iconName: 'BookOpen',
  },
  {
    id: 'com-02',
    name: 'Comité Tecnológico y de Innovación',
    leader: 'Manuel Francisco Amell Gil',
    description: 'Desarrolla y mantiene la infraestructura digital del programa, incluyendo el aplicativo CEIS HUB y talleres técnicos.',
    responsibilities: [
      'Mantenimiento y desarrollo continuo de CEIS HUB.',
      'Organización de Hackathons y ferias tecnológicas.',
      'Talleres en Linux, Docker, Git y desarrollo de software.',
    ],
    iconName: 'Code2',
  },
  {
    id: 'com-03',
    name: 'Comité de Logística, Eventos y Bienestar',
    leader: 'Valentina Restrepo Castro',
    description: 'Planifica la Semana de Sistemas, torneos deportivos, jornadas recreativas y actividades de integración estudiantil.',
    responsibilities: [
      'Coordinación de la Semana de Ingeniería de Sistemas.',
      'Gestión de espacios, auditorios y refrigerios.',
      'Torneos de ajedrez, e-sports y fútbol intersemestral.',
    ],
    iconName: 'Calendar',
  },
];

export const COUNCIL_DOCUMENTS: CouncilDocument[] = [
  {
    id: 'doc-01',
    title: 'Estatuto Orgánico del Consejo Estudiantil de Ingeniería de Sistemas (CEIS)',
    category: 'Estatutos',
    date: 'Mayo 2025',
    fileSize: '1.4 MB',
    downloadUrl: '#',
    description: 'Norma máxima que rige la estructura, elecciones, deberes y derechos de los miembros del CEIS.',
  },
  {
    id: 'doc-02',
    title: 'Reglamento Estudiantil de Pregrado - Universidad de Cartagena (Acuerdo 027)',
    category: 'Reglamentos',
    date: 'Vigente',
    fileSize: '3.2 MB',
    downloadUrl: '#',
    description: 'Documento oficial con normativas sobre cancelaciones, pruebas supletorias, escala de notas y sanciones.',
  },
  {
    id: 'doc-03',
    title: 'Guía del Estudiante: Procedimiento de Adiciones y Cancelaciones 2026',
    category: 'Guías',
    date: 'Agosto 2026',
    fileSize: '850 KB',
    downloadUrl: '#',
    description: 'Paso a paso para radicar solicitudes de matrícula sin contratiempos ante el comité curricular.',
  },
];
