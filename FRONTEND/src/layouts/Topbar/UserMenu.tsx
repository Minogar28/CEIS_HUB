import { useAuth } from '@/hooks/useAuth';

/** Identidad del usuario en la barra superior: nombre, rol y avatar. */
export const UserMenu: React.FC = () => {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <div className="flex items-center gap-2 sm:gap-3">
      <div className="hidden sm:flex flex-col text-right">
        <span className="text-xs font-bold text-fg">{user.name}</span>
        <span className="text-[10px] text-fg-muted uppercase tracking-wider">
          {user.isSuperadmin ? 'Superadministrador' : (user.roles[0]?.name ?? 'Sin rol')}
        </span>
      </div>
      <div className="w-9 h-9 rounded-xl bg-ceis-primary/10 border border-ceis-primary/30 flex items-center justify-center text-ceis-primary text-xs font-bold">
        {user.name.slice(0, 2).toUpperCase()}
      </div>
    </div>
  );
};
