export interface QuickLink {
  title: string;
  description: string;
  url: string;
  color: string;
}

export const QUICK_LINKS: QuickLink[] = [
  {
    title: 'Portal SIA UdeC',
    description: 'Consulta de notas, horarios y matrícula académica.',
    url: 'https://sia.unicartagena.edu.co',
    color: 'from-blue-600 to-indigo-600',
  },
  {
    title: 'Campus Virtual',
    description: 'Aulas virtuales y entrega de actividades evaluativas.',
    url: 'https://aulavirtual.unicartagena.edu.co',
    color: 'from-emerald-600 to-teal-600',
  },
  {
    title: 'Correo Institucional',
    description: 'Bandeja de entrada oficial de la Universidad de Cartagena.',
    url: 'https://mail.google.com/a/unicartagena.edu.co',
    color: 'from-rose-600 to-pink-600',
  },
];
