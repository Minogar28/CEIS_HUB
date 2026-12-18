import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { ChangePasswordModal } from './ChangePasswordModal';

/** Las cuentas creadas con el código estudiantil como clave deben cambiarla antes de seguir. */
export const RequiredPasswordChange: React.FC = () => {
  const { user, updateUser } = useAuth();
  if (!user?.mustChangePassword) return null;
  return <ChangePasswordModal required onClose={() => updateUser({ ...user, mustChangePassword: false })} />;
};
