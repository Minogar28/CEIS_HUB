import { Link } from 'react-router-dom';
import { BrandMark } from '@/components/ui/BrandMark';
import { ROUTES } from '@/routes/routes';

export const LogoBox: React.FC<{ onClick?: () => void }> = ({ onClick }) => (
  <Link
    to={ROUTES.home}
    // Misma altura que la barra superior: las dos líneas inferiores quedan alineadas
    className="flex h-16 shrink-0 items-center border-b border-border px-5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ceis-primary"
    onClick={onClick}
  >
    <BrandMark size="sm" subtitle="Panel administrativo" />
  </Link>
);
