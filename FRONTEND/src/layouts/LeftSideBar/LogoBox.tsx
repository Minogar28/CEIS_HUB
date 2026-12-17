import { Link } from 'react-router-dom';
import { BrandMark } from '@/components/ui/BrandMark';
import { ROUTES } from '@/routes/routes';

export const LogoBox: React.FC<{ onClick?: () => void }> = ({ onClick }) => (
  <Link
    to={ROUTES.home}
    className="block px-2 py-1 mb-6 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ceis-primary/40"
    onClick={onClick}
  >
    <BrandMark size="sm" subtitle="Panel administrativo" />
  </Link>
);
