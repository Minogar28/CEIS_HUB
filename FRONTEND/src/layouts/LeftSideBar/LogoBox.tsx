import { Link } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';
import { ROUTES } from '@/routes/routes';

export const LogoBox: React.FC<{ onClick?: () => void }> = ({ onClick }) => (
  <Link to={ROUTES.home} className="flex items-center gap-2.5 px-2 py-1 mb-6" onClick={onClick}>
    <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-ceis-primary to-ceis-accent flex items-center justify-center text-white shadow-md">
      <GraduationCap className="w-5 h-5" />
    </div>
    <div className="leading-tight">
      <span className="block font-bold text-sm text-fg">CEIS HUB</span>
      <span className="block text-[10px] text-fg-muted uppercase tracking-wider">Panel</span>
    </div>
  </Link>
);
