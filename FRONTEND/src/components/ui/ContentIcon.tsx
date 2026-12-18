import type { LucideIcon, LucideProps } from 'lucide-react';
import {
  BookOpen,
  CalendarDays,
  Code2,
  GraduationCap,
  Heart,
  Lightbulb,
  Link2,
  Mail,
  MapPin,
  Megaphone,
  Phone,
  Shield,
  Star,
  Users,
} from 'lucide-react';
import type { SectionIcon } from '@/types/site.types';

const ICONS: Record<SectionIcon, LucideIcon> = {
  shield: Shield,
  code: Code2,
  users: Users,
  book: BookOpen,
  calendar: CalendarDays,
  heart: Heart,
  star: Star,
  megaphone: Megaphone,
  graduation: GraduationCap,
  lightbulb: Lightbulb,
  mail: Mail,
  pin: MapPin,
  phone: Phone,
  link: Link2,
};

/** Icono elegido en el editor de contenido; sin elección usa una estrella. */
export const ContentIcon: React.FC<{ name: SectionIcon | '' } & LucideProps> = ({ name, ...props }) => {
  const Icon = ICONS[name || 'star'] ?? Star;
  return <Icon aria-hidden {...props} />;
};

export default ContentIcon;
