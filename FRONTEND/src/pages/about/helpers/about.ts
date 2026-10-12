import { Code2, Shield, Users } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface Pillar {
  icon: LucideIcon;
  iconClass: string;
  title: string;
  description: string;
}

export const PILLARS: Pillar[] = [
  {
    icon: Shield,
    iconClass: 'bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-300',
    title: 'Representación Genuina',
    description:
      'Llevamos tu voz y peticiones ante el Comité Curricular, el Consejo de Facultad y la Decanatura para asegurar un trato justo y procesos transparentes.',
  },
  {
    icon: Code2,
    iconClass: 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-300',
    title: 'Impulso Tecnológico',
    description:
      'Organizamos talleres de vanguardia, hackathons y creamos plataformas como CEIS HUB para potenciar las habilidades técnicas y de desarrollo de la comunidad.',
  },
  {
    icon: Users,
    iconClass: 'bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-300',
    title: 'Comunidad y Bienestar',
    description:
      'Fomentamos la integración mediante la Semana de Sistemas, torneos recreativos, monitorías entre pares y asesorías personalizadas.',
  },
];
