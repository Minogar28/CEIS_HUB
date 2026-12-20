import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { fetchCurrentUser } from '@/services/auth.service';
import { ChangePasswordModal } from './ChangePasswordModal';

/**
 * Las cuentas creadas con el código estudiantil como clave deben cambiarla antes de seguir.
 * Mientras tanto la API responde 403 PASSWORD_CHANGE_REQUIRED a todo lo demás, así que al cambiarla
 * se vuelve a cargar la página para que lo que quedó detrás del aviso pida sus datos de nuevo.
 */
export const RequiredPasswordChange: React.FC = () => {
  const { user, updateUser } = useAuth();
  if (!user?.mustChangePassword) return null;
  return (
    <ChangePasswordModal
      required
      onClose={() => {
        updateUser({ ...user, mustChangePassword: false });
        // Guarda el usuario ya sin la marca antes de recargar (si no, el aviso parpadearía)
        fetchCurrentUser()
          .catch(() => undefined)
          .finally(() => window.location.reload());
      }}
    />
  );
};
