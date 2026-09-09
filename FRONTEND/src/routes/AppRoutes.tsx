import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ROUTES } from './routes';
import ProtectedRoute from './ProtectedRoute';
import { PERMISSIONS } from '@/lib/permissions';

import PublicLayout from '@/layouts/PublicLayout';
import AuthLayout from '@/layouts/AuthLayout';
import DashboardLayout from '@/layouts/DashboardLayout';

import Home from '@/pages/public/Home';
import News from '@/pages/public/News';
import Events from '@/pages/public/Events';
import Curriculum from '@/pages/public/Curriculum';
import AboutCeis from '@/pages/public/AboutCeis';
import Seedbeds from '@/pages/public/Seedbeds';
import SeedbedDetail from '@/pages/public/SeedbedDetail';

import Login from '@/pages/auth/Login';
import Register from '@/pages/auth/Register';
import ForgotPassword from '@/pages/auth/ForgotPassword';
import ResetPassword from '@/pages/auth/ResetPassword';

import AdminDashboard from '@/pages/admin/dashboard/AdminDashboard';
import SeedbedsList from '@/pages/admin/seedbeds/SeedbedsList';
import SeedbedForm from '@/pages/admin/seedbeds/SeedbedForm';
import Applications from '@/pages/admin/seedbeds/Applications';
import DocumentManager from '@/pages/admin/documents/DocumentManager';
import UsersPage from '@/pages/admin/security/Users';
import RolesPage from '@/pages/admin/security/Roles';
import BoardMembers from '@/pages/admin/ceis/BoardMembers';
import SettingsPage from '@/pages/admin/settings/Settings';

import NotFound from '@/pages/errors/NotFound';
import Forbidden from '@/pages/errors/Forbidden';

export const AppRoutes: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Zona Pública */}
        <Route element={<PublicLayout />}>
          <Route path={ROUTES.home} element={<Home />} />
          <Route path={ROUTES.news} element={<News />} />
          <Route path={ROUTES.events} element={<Events />} />
          <Route path={ROUTES.curriculum} element={<Curriculum />} />
          <Route path={ROUTES.seedbeds} element={<Seedbeds />} />
          <Route path={ROUTES.seedbedDetail} element={<SeedbedDetail />} />
          <Route path={ROUTES.aboutCeis} element={<AboutCeis />} />
          <Route path={ROUTES.contact} element={<AboutCeis />} />
        </Route>

        {/* Zona de Autenticación */}
        <Route element={<AuthLayout />}>
          <Route path={ROUTES.login} element={<Login />} />
          <Route path={ROUTES.register} element={<Register />} />
          <Route path={ROUTES.forgotPassword} element={<ForgotPassword />} />
          <Route path={ROUTES.resetPassword} element={<ResetPassword />} />
        </Route>

        {/*
          Panel administrativo. ProtectedRoute exige sesión y, por ruta, el permiso
          correspondiente. Es control de navegación, no de seguridad: cada endpoint
          debe volver a validar el permiso en el servidor.
        */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path={ROUTES.adminDashboard} element={<AdminDashboard />} />

            <Route element={<ProtectedRoute permission={PERMISSIONS.SEEDBEDS_READ} />}>
              <Route path={ROUTES.adminSeedbeds} element={<SeedbedsList />} />
            </Route>
            <Route element={<ProtectedRoute permission={PERMISSIONS.SEEDBEDS_CREATE} />}>
              <Route path={ROUTES.adminSeedbedNew} element={<SeedbedForm />} />
            </Route>
            {/*
              Capa gruesa: deja pasar a cualquiera con acceso global (SEEDBEDS_UPDATE)
              O a un tutor con seedbeds.manage_own — este último solo administra el
              suyo, pero eso no se puede resolver aquí sin cargar antes el registro
              (no se sabe el :id todavía). El chequeo fino ("¿es dueño de ESTE
              semillero?") vive dentro de SeedbedForm.tsx una vez cargado el dato.
            */}
            <Route
              element={
                <ProtectedRoute
                  anyPermission={[PERMISSIONS.SEEDBEDS_UPDATE, PERMISSIONS.SEEDBEDS_MANAGE_OWN]}
                />
              }
            >
              <Route path={ROUTES.adminSeedbedEdit} element={<SeedbedForm />} />
            </Route>
            <Route
              element={
                <ProtectedRoute
                  anyPermission={[
                    PERMISSIONS.SEEDBEDS_MANAGE_APPLICATIONS,
                    PERMISSIONS.SEEDBEDS_MANAGE_OWN,
                  ]}
                />
              }
            >
              <Route path={ROUTES.adminApplications} element={<Applications />} />
            </Route>

            <Route element={<ProtectedRoute permission={PERMISSIONS.DOCUMENTS_READ} />}>
              <Route path={ROUTES.adminDocuments} element={<DocumentManager />} />
            </Route>

            <Route element={<ProtectedRoute permission={PERMISSIONS.USERS_READ} />}>
              <Route path={ROUTES.adminUsers} element={<UsersPage />} />
            </Route>
            <Route element={<ProtectedRoute permission={PERMISSIONS.ROLES_READ} />}>
              <Route path={ROUTES.adminRoles} element={<RolesPage />} />
            </Route>

            <Route element={<ProtectedRoute permission={PERMISSIONS.CEIS_MEMBERS_READ} />}>
              <Route path={ROUTES.adminCeisBoard} element={<BoardMembers />} />
            </Route>

            <Route element={<ProtectedRoute permission={PERMISSIONS.SETTINGS_READ} />}>
              <Route path={ROUTES.adminSettings} element={<SettingsPage />} />
            </Route>
          </Route>
        </Route>

        {/* Errores */}
        <Route path={ROUTES.forbidden} element={<Forbidden />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;
