import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { KeyRound, LayoutDashboard, LogOut, UserRound } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { useAuth } from '@/hooks/useAuth';
import { useLogout } from '@/hooks/useLogout';
import { canUsePanel } from '@/helpers/permissions';
import { useEscapeKey } from '@/hooks/useEscapeKey';
import { ROUTES } from '@/routes/routes';
import { cn } from '@/helpers/utils';
import { ChangePasswordModal } from './ChangePasswordModal';

const itemClass =
  'flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-fg transition-colors hover:bg-surface-3 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ceis-primary';

interface AccountMenuProps {
  showName?: boolean;
  onOpen?: () => void;
  /** 'onDark': botón sobre la barra azul del panel (solo en modo claro). El menú desplegable no cambia. */
  tone?: 'default' | 'onDark';
}

/** Foto de la cuenta con su menú: perfil, contraseña y cierre de sesión. Lo comparten el sitio y el panel. */
export const AccountMenu: React.FC<AccountMenuProps> = ({ showName = false, onOpen, tone = 'default' }) => {
  const onDark = tone === 'onDark';
  const { user } = useAuth();
  const logout = useLogout();
  const [open, setOpen] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const close = () => setOpen(false);
  // En el sitio público el menú también lleva al panel, si la cuenta tiene algo que administrar
  const inPanel = useLocation().pathname.startsWith(ROUTES.adminDashboard);

  useEscapeKey(() => {
    close();
    ref.current?.querySelector('button')?.focus();
  }, open);
  useEffect(() => {
    if (!open) return;
    const onOutside = (event: Event) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onOutside);
    document.addEventListener('focusin', onOutside);
    return () => {
      document.removeEventListener('pointerdown', onOutside);
      document.removeEventListener('focusin', onOutside);
    };
  }, [open]);

  if (!user) return null;
  const role = user.isSuperadmin ? 'Superadministrador' : (user.roles[0]?.name ?? 'Sin rol');

  return (
    <div ref={ref} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls="menu-cuenta"
        onClick={() => {
          if (!open) onOpen?.();
          setOpen(!open);
        }}
        className={cn(
          'flex cursor-pointer items-center gap-3 rounded-full p-0.5 transition-colors focus-visible:outline-2',
          onDark
            ? 'hover:bg-white/10 focus-visible:outline-white dark:hover:bg-surface-3 dark:focus-visible:outline-ceis-primary'
            : 'hover:bg-surface-3 focus-visible:outline-ceis-primary'
        )}
      >
        {/* Nombre del botón: texto para lectores (sin aria-label, que chocaba con el texto visible) */}
        <span className="sr-only">Cuenta de {user.name}</span>
        {showName && (
          <span aria-hidden className="hidden flex-col pl-3 text-right sm:flex">
            <span className={cn('text-sm font-semibold', onDark ? 'text-white dark:text-fg' : 'text-fg')}>{user.name}</span>
            <span className={cn('text-xs', onDark ? 'text-white/80 dark:text-fg-muted' : 'text-fg-muted')}>{role}</span>
          </span>
        )}
        {/* Las iniciales del avatar no son parte del nombre del botón */}
        <span aria-hidden className="contents">
          <Avatar name={user.name} src={user.avatarUrl} size="sm" className={onDark ? 'bg-white ring-white/40 dark:bg-ceis-secondary/15 dark:ring-white/10' : undefined} />
        </span>
      </button>

      {open && (
        <div id="menu-cuenta" className="absolute right-0 top-full z-50 mt-2 w-64 rounded-xl border border-border bg-surface p-1.5 animate-menu-in">
          <div className="mb-1 border-b border-border px-3 pb-2.5 pt-1.5">
            <p className="truncate text-sm font-semibold text-fg">{user.name}</p>
            <p className="truncate text-sm text-fg-muted">{role}</p>
          </div>
          <Link to={ROUTES.profile} onClick={close} className={itemClass}>
            <UserRound className="h-4 w-4 text-fg-muted" /> Perfil
          </Link>
          {!inPanel && canUsePanel(user) && (
            <Link to={ROUTES.adminDashboard} onClick={close} className={itemClass}>
              <LayoutDashboard className="h-4 w-4 text-fg-muted" /> Panel
            </Link>
          )}
          <button
            type="button"
            className={itemClass}
            onClick={() => {
              // El diálogo devolverá el foco al botón de la cuenta, no a esta opción que desaparece
              triggerRef.current?.focus();
              close();
              setChangingPassword(true);
            }}
          >
            <KeyRound className="h-4 w-4 text-fg-muted" /> Cambiar contraseña
          </button>
          <button type="button" className={itemClass} onClick={logout}>
            <LogOut className="h-4 w-4 text-fg-muted" /> Cerrar sesión
          </button>
        </div>
      )}
      {changingPassword && <ChangePasswordModal onClose={() => setChangingPassword(false)} />}
    </div>
  );
};
