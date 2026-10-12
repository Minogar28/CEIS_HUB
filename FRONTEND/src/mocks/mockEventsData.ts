import type { AcademicEvent } from '@/types/events.types';

export const MOCK_EVENTS: AcademicEvent[] = [
  {
    id: 'evt-01',
    title: 'Semana de Ingeniería de Sistemas 2026',
    slug: 'semana-ingenieria-sistemas-2026',
    type: 'Congreso',
    status: 'open',
    date: '15 de Septiembre, 2026',
    endDate: '19 de Septiembre, 2026',
    time: '08:00 AM - 05:00 PM',
    location: 'Auditorio Principal, Campus Piedra de Bolívar',
    isVirtual: false,
    description:
      'El evento académico insignia del programa: 5 días de conferencias magistrales internacionales, feria de proyectos de aula, retos de programación y networking.',
    fullDescription: `La **Semana de Ingeniería de Sistemas 2026** reúne a expertos internacionales de la industria tecnológica, egresados destacados, investigadores y estudiantes para debatir el futuro de la Inteligencia Artificial, la Ciberseguridad y la Computación en la Nube.

### Agenda General:
- **Día 1 (Lunes):** Conferencia Inaugural + Keynote sobre IA Generativa en la Ingeniería.
- **Día 2 (Martes):** Torneo de Programación Competitiva (estilo ICPC).
- **Día 3 (Miércoles):** Feria de Proyectos de Grado e Innovación Estudiantil.
- **Día 4 (Jueves):** Talleres técnicos simultáneos en laboratorios.
- **Día 5 (Viernes):** Panel con egresados en Big Tech + Clausura y Premiación.

*Entrada libre para todos los estudiantes de la Universidad de Cartagena.*`,
    capacity: 250,
    registeredCount: 142,
    speaker: {
      name: 'Dr. Alejandro Restrepo',
      role: 'Staff AI Engineer',
      organization: 'Google Cloud LatAm',
    },
    requirements: [
      'Carnet estudiantil vigente',
      'Laptop para los talleres del día jueves',
    ],
    tags: ['SemanaDeSistemas', 'Innovación', 'UdeC', 'Inteligencia Artificial'],
  },
  {
    id: 'evt-02',
    title: 'Hackathon CEIS: Tecnología con Impacto Social para Cartagena',
    slug: 'hackathon-ceis-2026',
    type: 'Hackathon',
    status: 'open',
    date: '28 de Agosto, 2026',
    endDate: '29 de Agosto, 2026',
    time: '09:00 AM (48 horas continuas)',
    location: 'Laboratorios de Cómputo 3 y 4, Piedra de Bolívar',
    isVirtual: false,
    description:
      '48 horas continuas de desarrollo de software en equipos multidisciplinarios para resolver problemáticas de movilidad, turismo y educación en Cartagena.',
    fullDescription: `Participa en la **Hackathon CEIS 2026** y pon a prueba tus habilidades de desarrollo fullstack, diseño UI/UX y trabajo en equipo.

### Retos Propuestos:
1. **Turismo Seguro:** Plataforma de alertas y validación de prestadores turísticos.
2. **Movilidad Urbana:** Monitoreo y optimización de rutas del sistema Transcaribe.
3. **Educación Inclusiva:** Herramientas interactivas para escuelas públicas del departamento de Bolívar.

### Premiación:
- 🥇 **1er Lugar:** $2.000.000 COP + Asesoría para incubación de proyecto.
- 🥈 **2do Lugar:** $1.000.000 COP + Licencias de JetBrains y cursos certificados.`,
    capacity: 60,
    registeredCount: 48,
    speaker: {
      name: 'Comité de Innovación CEIS',
      role: 'Mentores y Jurados',
    },
    requirements: [
      'Equipos de 3 a 4 estudiantes',
      'Conocimientos básicos en Git y algún framework de frontend o backend',
    ],
    tags: ['Hackathon', 'Premios', 'OpenSource', 'Cartagena'],
  },
  {
    id: 'evt-03',
    title: 'Workshop Práctico: Docker, Linux Containers y CI/CD desde Cero',
    slug: 'workshop-docker-cicd-2026',
    type: 'Taller',
    status: 'open',
    date: '04 de Septiembre, 2026',
    time: '02:00 PM - 06:00 PM',
    location: 'Sala Virtual Google Meet (Enlace al registrarse)',
    isVirtual: true,
    virtualLink: 'https://meet.google.com/ceis-tech-workshop',
    description:
      'Aprende a contenedorizar tus aplicaciones con Dockerfiles, orquestar con Docker Compose y crear pipelines automáticos con GitHub Actions.',
    fullDescription: `Un taller 100% práctico diseñado por el Comité Tecnológico del CEIS para preparar a los estudiantes en las herramientas estándar de la industria del software.

### Lo que aprenderás:
1. Conceptos de virtualización vs contenedores.
2. Escritura de Dockerfiles multi-stage optimizados.
3. Configuración de redes y volúmenes con Docker Compose.
4. Despliegue automático a producción mediante GitHub Actions.`,
    capacity: 100,
    registeredCount: 89,
    speaker: {
      name: 'Manuel Amell',
      role: 'DevOps & Backend Engineer',
      organization: 'Comité Tecnológico CEIS',
    },
    requirements: ['Docker Desktop instalado', 'Cuenta de GitHub activa'],
    tags: ['Docker', 'DevOps', 'GitHub Actions', 'Taller'],
  },
  {
    id: 'evt-04',
    title: 'Asamblea General de Estudiantes de Ingeniería de Sistemas 2026-II',
    slug: 'asamblea-estudiantil-2026-2',
    type: 'Asamblea',
    status: 'open',
    date: '10 de Septiembre, 2026',
    time: '10:00 AM - 12:30 PM',
    location: 'Canchas Múltiples / Auditorio Piedra de Bolívar',
    isVirtual: false,
    description:
      'Espacio democrático para discutir el pliego de solicitudes sobre horarios de clase, estado de laboratorios y elección de delegados.',
    fullDescription: `Se convoca a toda la asamblea estudiantil de Ingeniería de Sistemas a participar en la sesión ordinaria de inicio de semestre.

### Orden del Día:
1. Informe de gestión de la Mesa Directiva del CEIS.
2. Estado de la dotación de los laboratorios de computación.
3. Propuestas sobre flexibilidad en horarios nocturnos para estudiantes trabajadores.
4. Varios y proposiciones.`,
    capacity: 300,
    registeredCount: 110,
    tags: ['Asamblea', 'DemocraciaEstudiantil', 'CEIS'],
  },
  {
    id: 'evt-05',
    title: 'Torneo Relámpago de Ajedrez y Programación Rápida',
    slug: 'torneo-ajedrez-codigo-2026',
    type: 'Torneo',
    status: 'closed',
    date: '12 de Julio, 2026',
    time: '03:00 PM - 07:00 PM',
    location: 'Plazoleta Central Piedra de Bolívar',
    isVirtual: false,
    description:
      'Jornada de integración que combinó rondas de ajedrez suizo con resolución de acertijos algorítmicos en Python y C++.',
    fullDescription: `Torneo recreativo y académico de mitad de año donde compitieron más de 40 estudiantes de todos los semestres. Felicitamos a los ganadores de la jornada.`,
    capacity: 50,
    registeredCount: 50,
    tags: ['Ajedrez', 'Integración', 'Algoritmos'],
  },
];
