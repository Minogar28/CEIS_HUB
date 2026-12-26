import React, { Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ADMIN_ROUTES, AUTH_ROUTES, PUBLIC_ROUTES } from './appRoutes';
import { ROUTES } from './routes';
import ProtectedRoute from './ProtectedRoute';
import { Spinner } from '@/components/ui/Spinner';

import DefaultLayout from '@/layouts/DefaultLayout';
import AuthLayout from '@/pages/auth/AuthLayout';
import VerticalLayout from '@/layouts/VerticalLayout';

import NotFound from '@/pages/error/Error404';
import Forbidden from '@/pages/error/Error403';

const Farewell = React.lazy(() => import('@/pages/auth/Farewell'));

/**
 * Los guards por ruta son control de navegación, no de seguridad: cada
 * endpoint debe volver a validar el permiso en el servidor.
 *
 * Las páginas entran por React.lazy (ver appRoutes.tsx) — cada módulo es un
 * chunk independiente servido bajo demanda.
 */
const RouteFallback: React.FC = () => (
  <div className="min-h-screen flex items-center justify-center bg-surface-2">
    <Spinner size="lg" />
  </div>
);

export const AppRoutes: React.FC = () => {
  return (
    <BrowserRouter>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          {/* Zona Pública */}
          <Route element={<DefaultLayout />}>
            {PUBLIC_ROUTES.map(({ path, page: Page, requiresAuth, permission }) => (
              <Route
                key={path}
                path={path}
                element={
                  requiresAuth ? (
                    <ProtectedRoute permission={permission}>
                      <Page />
                    </ProtectedRoute>
                  ) : (
                    <Page />
                  )
                }
              />
            ))}
          </Route>

          {/* Zona de Autenticación */}
          <Route element={<AuthLayout />}>
            {AUTH_ROUTES.map(({ path, page: Page }) => (
              <Route key={path} path={path} element={<Page />} />
            ))}
          </Route>

          {/* Panel administrativo: sesión + permiso por ruta (capa gruesa) */}
          <Route element={<ProtectedRoute />}>
            <Route element={<VerticalLayout />}>
              {ADMIN_ROUTES.map(({ path, page: Page, permission, anyPermission }) => (
                <Route
                  key={path}
                  element={
                    <ProtectedRoute permission={permission} anyPermission={anyPermission} />
                  }
                >
                  <Route path={path} element={<Page />} />
                </Route>
              ))}
            </Route>
          </Route>

          {/* Dirección anterior, por si alguien la tiene guardada */}
          <Route path="/admin/ceis/mesa-directiva" element={<Navigate to={ROUTES.adminCeisBoard} replace />} />

          {/* Errores */}
          <Route path={ROUTES.farewell} element={<Farewell />} />
          <Route path={ROUTES.forbidden} element={<Forbidden />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};

export default AppRoutes;
