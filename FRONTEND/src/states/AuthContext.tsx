import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import type { LoginCredentials, RegisterData, RegisterResponse, User } from '@/types/auth.types';
import {
  fetchCurrentUser,
  getStoredUser,
  loginUser,
  logoutUser,
  registerUser,
} from '@/services/auth.service';
import { SESSION_EXPIRED_EVENT } from '@/services/session';

export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  /** true durante la revalidación inicial de la sesión y durante login/registro. */
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  /** Crea la cuenta sin sesión: hay que confirmar el correo con el enlace que llega. */
  register: (data: RegisterData) => Promise<RegisterResponse>;
  logout: () => void;
  /** Sustituye los datos de la cuenta tras editar el perfil. */
  updateUser: (user: User) => void;
  /** Un superadministrador aprueba cualquier permiso. */
  hasPermission: (permission: string) => boolean;
  hasAnyPermission: (permissions: string[]) => boolean;
  hasRole: (roleSlug: string) => boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Se parte del usuario cacheado para no parpadear, pero se revalida abajo.
  const [user, setUser] = useState<User | null>(() => getStoredUser());
  const [isLoading, setIsLoading] = useState<boolean>(() => getStoredUser() !== null);

  // Revalidar la sesión al arrancar: puede haber vencido y los permisos guardados
  // pueden estar desactualizados respecto a los roles del servidor.
  useEffect(() => {
    // isLoading ya arranca en false cuando no hay un usuario guardado
    if (!getStoredUser()) return;

    let cancelled = false;
    fetchCurrentUser()
      .then((fresh) => {
        if (!cancelled) setUser(fresh);
      })
      .catch(() => {
        // Sesión vencida: lo avisa SESSION_EXPIRED_EVENT. Sin conexión se conserva el
        // usuario cacheado; el servidor sigue autorizando cada petición.
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // Solo en el montaje: las renovaciones posteriores pasan por login/logout.
  }, []);

  // ProtectedRoute lleva al login en cuanto `user` queda en null
  useEffect(() => {
    if (!user) return;
    const onExpired = () => {
      setUser(null);
      toast.info('Tu sesión terminó. Inicia sesión de nuevo.', { id: 'session-expired' });
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
  }, [user]);

  const login = useCallback(async (credentials: LoginCredentials) => {
    setIsLoading(true);
    try {
      setUser(await loginUser(credentials));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const register = useCallback(async (data: RegisterData) => {
    setIsLoading(true);
    try {
      return await registerUser(data);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    logoutUser().catch(() => toast.error('No se pudo cerrar la sesión en el servidor. Revisa tu conexión e inténtalo de nuevo.'));
  }, []);

  const hasPermission = useCallback(
    (permission: string): boolean => {
      if (!user) return false;
      if (user.isSuperadmin) return true;
      return user.permissions.includes(permission);
    },
    [user]
  );

  const hasAnyPermission = useCallback(
    (permissions: string[]): boolean => {
      if (!user) return false;
      if (user.isSuperadmin) return true;
      return permissions.some((permission) => user.permissions.includes(permission));
    },
    [user]
  );

  const hasRole = useCallback(
    (roleSlug: string): boolean => Boolean(user?.roles.some((role) => role.slug === roleSlug)),
    [user]
  );

  // Sin useMemo el objeto value se recrearía en cada render del provider y
  // forzaría re-render de TODOS los consumidores del contexto.
  const value = useMemo<AuthContextType>(
    () => ({
      user,
      isAuthenticated: user !== null,
      isLoading,
      login,
      register,
      logout,
      updateUser: setUser,
      hasPermission,
      hasAnyPermission,
      hasRole,
    }),
    [user, isLoading, login, register, logout, hasPermission, hasAnyPermission, hasRole]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser utilizado dentro de un AuthProvider');
  }
  return context;
}
