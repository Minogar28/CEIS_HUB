import type { NewsArticle } from '@/types/news.types';

export const MOCK_NEWS: NewsArticle[] = [
  {
    id: 'news-01',
    title: 'Apertura del calendario oficial de adiciones y cancelaciones 2026-II',
    slug: 'calendario-adiciones-cancelaciones-2026-2',
    category: 'Académico',
    date: '20 de Agosto, 2026',
    author: {
      name: 'Comité Curricular de Sistemas',
      role: 'Dirección de Programa',
    },
    readTime: '3 min',
    isFeatured: true,
    excerpt:
      'El comité curricular informa a todos los estudiantes las fechas límites para solicitar inclusión o cancelación de asignaturas ante el consejo de facultad.',
    content: `El Comité de Currículo del Programa de Ingeniería de Sistemas de la Universidad de Cartagena se permite informar a toda la comunidad estudiantil que a partir del **22 de Agosto y hasta el 30 de Agosto de 2026** estará habilitada la plataforma para radicar solicitudes de modificaciones de matrícula (adiciones y cancelaciones de asignaturas).

### Procedimiento Oficial:
1. Diligenciar la solicitud a través del módulo de solicitudes del **CEIS HUB** o mediante el portal institucional SIA.
2. Anexar el soporte de justificación académica o laboral en formato PDF si aplica cruce de horarios.
3. Verificar que el número de créditos acumulados no exceda el límite permitido por el reglamento estudiantil.

### Recomendaciones del Consejo Estudiantil:
Cualquier inquietud o caso excepcional puede ser comunicado a los delegados estudiantiles ante el comité curricular para el acompañamiento y revisión previa de los casos.`,
    tags: ['Matrícula', 'Comité Curricular', 'SIA', 'Adiciones'],
    links: [
      { label: 'Descargar Formato de Solicitud (PDF)', url: '#' },
      { label: 'Ir al Portal SIA UdeC', url: 'https://sia.unicartagena.edu.co' },
    ],
  },
  {
    id: 'news-02',
    title: 'Convocatoria abierta para semilleros de investigación en IA y Sistemas Distribuidos',
    slug: 'convocatoria-semilleros-investigacion-2026',
    category: 'Investigación',
    date: '18 de Agosto, 2026',
    author: {
      name: 'Grupo de Investigación GITIC',
      role: 'Facultad de Ingeniería',
    },
    readTime: '4 min',
    isFeatured: false,
    excerpt:
      'Postulaciones abiertas para estudiantes a partir de 4to semestre interesados en Machine Learning, Visión por Computador y Cloud Computing.',
    content: `Los grupos de investigación de la Facultad de Ingeniería de la Universidad de Cartagena abren sus puertas para vincular nuevos estudiantes a sus semilleros de investigación formativa.

### Líneas de Investigación Disponibles:
- **Inteligencia Artificial Aplicada:** Detección de patrones biomédicos y procesamiento de lenguaje natural.
- **Sistemas Distribuidos & Edge Computing:** Arquitecturas de microservicios y computación de borde.
- **Ciberseguridad y Criptografía:** Protocolos seguros y análisis de vulnerabilidades en infraestructura crítica.

### Requisitos:
- Estar matriculado en el programa de Ingeniería de Sistemas (4to semestre en adelante).
- Promedio acumulado igual o superior a 3.8.
- Disponibilidad de 6 horas semanales para trabajo en laboratorio.`,
    tags: ['Semilleros', 'MinCiencias', 'Inteligencia Artificial', 'Investigación'],
  },
  {
    id: 'news-03',
    title: 'Presentación del balance de gestión del CEIS correspondiente al primer semestre 2026',
    slug: 'balance-gestion-ceis-2026-1',
    category: 'CEIS',
    date: '15 de Agosto, 2026',
    author: {
      name: 'Mesa Directiva CEIS',
      role: 'Consejo Estudiantil',
    },
    readTime: '5 min',
    isFeatured: false,
    excerpt:
      'Conoce los logros alcanzados: más de 80 asesorías académicas brindadas, renovación de laboratorios y jornadas de integración.',
    content: `La Mesa Directiva del Consejo Estudiantil de Ingeniería de Sistemas (CEIS) presenta a toda la comunidad estudiantil el informe de rendición de cuentas del periodo 2026-I.

Entre los principales hitos destacan:
- **Acompañamiento a 120 estudiantes** en procesos de reclamación de notas y homologaciones ante consejo de facultad.
- **Realización de 4 talleres técnicos gratuitos** en Docker, Git y React con más de 200 asistentes.
- **Gestión exitosa para la actualización de licencias de software** en los laboratorios de Piedra de Bolívar.`,
    tags: ['Rendición de Cuentas', 'Mesa Directiva', 'Transparencia', 'CEIS'],
  },
  {
    id: 'news-04',
    title: 'Renovación de Acreditación de Alta Calidad para el Programa de Ingeniería de Sistemas',
    slug: 'acreditacion-alta-calidad-sistemas-udec',
    category: 'Facultad',
    date: '10 de Agosto, 2026',
    author: {
      name: 'Decanatura de Ingeniería',
      role: 'Universidad de Cartagena',
    },
    readTime: '3 min',
    isFeatured: false,
    excerpt:
      'El Ministerio de Educación Nacional otorgó la renovación de la Acreditación de Alta Calidad por 6 años al programa.',
    content: `El Ministerio de Educación Nacional, mediante resolución oficial, ha otorgado la renovación de la **Acreditación de Alta Calidad por un periodo de 6 años** al programa de Ingeniería de Sistemas de la Universidad de Cartagena.

Este reconocimiento es el resultado del esfuerzo conjunto entre docentes, directivos, egresados y el Consejo Estudiantil, destacando la excelencia académica, la producción investigativa y el impacto social de nuestros graduados en la región Caribe.`,
    tags: ['Acreditación', 'Calidad', 'Mineducación', 'OrgulloUdeC'],
  },
  {
    id: 'news-05',
    title: 'Convocatoria a Monitores Académicos para Programación y Matemáticas',
    slug: 'monitores-academicos-2026-2',
    category: 'Convocatorias',
    date: '05 de Agosto, 2026',
    author: {
      name: 'Coordinación Académica',
      role: 'Facultad de Ingeniería',
    },
    readTime: '2 min',
    isFeatured: false,
    excerpt:
      'Gana experiencia docente y descuento de matrícula apoyando como monitor en las asignaturas troncales del programa.',
    content: `Se convoca a los estudiantes destacados que hayan aprobado las asignaturas de **Programación I y II, Estructuras de Datos, Cálculo Diferencial e Integral** con nota superior a 4.0 a postularse a la convocatoria de monitorías académicas para el periodo 2026-II.`,
    tags: ['Monitorías', 'Beca', 'Apoyo Académico'],
  },
];
