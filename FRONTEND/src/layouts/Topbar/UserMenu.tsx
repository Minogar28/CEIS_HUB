import { Avatar } from '@/components/ui/Avatar';
import { useAuth } from '@/hooks/useAuth';

/** Identidad del usuario en la barra superior: nombre, rol y avatar. */
export const UserMenu: React.FC = () => {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <div className="flex items-center gap-2 sm:gap-3">
      <div className="hidden sm:flex flex-col text-right">
        <span className="text-sm font-semibold text-fg">{user.name}</span>
        <span className="text-xs text-fg-muted">
          {user.isSuperadmin ? 'Superadministrador' : (user.roles[0]?.name ?? 'Sin rol')}
        </span>
      </div>
      <Avatar name={user.name} size="sm" />
    </div>
  );
};
