import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { LoginCredentials, RegisterData, User } from '@/types/auth.types';
import {
  fetchCurrentUser,
  getStoredToken,
  getStoredUser,
  loginUser,
  logoutUser,
  registerUser,
} from '@/services/auth.service';

export interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  /** true durante la revalidación inicial de la sesión y durante login/registro. */
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  /** Un superadministrador aprueba cualquier permiso. */
  hasPermission: (permission: string) => boolean;
  hasAnyPermission: (permissions: string[]) => boolean;
  hasRole: (roleSlug: string) => boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Se parte del usuario cacheado para no parpadear, pero se revalida abajo.
  const [user, setUser] = useState<User | null>(() => getStoredUser());
  const [token, setToken] = useState<string | null>(() => getStoredToken());
  const [isLoading, setIsLoading] = useState<boolean>(() => Boolean(getStoredToken()));

  // Revalidar la sesión al arrancar: el token puede haber expirado y los permisos
  // guardados pueden estar desactualizados respecto a los roles del servidor.
  useEffect(() => {
    // isLoading ya arranca en false cuando no hay token guardado
    if (!getStoredToken()) return;

    let cancelled = false;
    fetchCurrentUser()
      .then((fresh) => {
        if (!cancelled) setUser(fresh);
      })
      .catch(() => {
        if (cancelled) return;
        logoutUser();
        setUser(null);
        setToken(null);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // Solo en el montaje: las renovaciones posteriores pasan por login/logout.
  }, []);

  const login = useCallback(async (credentials: LoginCredentials) => {
    setIsLoading(true);
    try {
      const response = await loginUser(credentials);
      setToken(response.token);
      setUser(response.user);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const register = useCallback(async (data: RegisterData) => {
    setIsLoading(true);
    try {
      const response = await registerUser(data);
      setToken(response.token);
      setUser(response.user);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    logoutUser();
    setUser(null);
    setToken(null);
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
      token,
      isAuthenticated: !!token && !!user,
      isLoading,
      login,
      register,
      logout,
      hasPermission,
      hasAnyPermission,
      hasRole,
    }),
    [user, token, isLoading, login, register, logout, hasPermission, hasAnyPermission, hasRole]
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
