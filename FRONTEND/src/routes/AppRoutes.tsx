import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ROUTES } from './routes';
import PublicLayout from '@/layouts/PublicLayout';
import AuthLayout from '@/layouts/AuthLayout';
import Home from '@/pages/public/Home';
import News from '@/pages/public/News';
import Events from '@/pages/public/Events';
import Curriculum from '@/pages/public/Curriculum';
import AboutCeis from '@/pages/public/AboutCeis';
import Login from '@/pages/auth/Login';
import Register from '@/pages/auth/Register';
import ForgotPassword from '@/pages/auth/ForgotPassword';
import NotFound from '@/pages/errors/NotFound';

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
          <Route path={ROUTES.aboutCeis} element={<AboutCeis />} />
          <Route path={ROUTES.contact} element={<AboutCeis />} />
        </Route>

        {/* Zona de Autenticación */}
        <Route element={<AuthLayout />}>
          <Route path={ROUTES.login} element={<Login />} />
          <Route path={ROUTES.register} element={<Register />} />
          <Route path={ROUTES.forgotPassword} element={<ForgotPassword />} />
        </Route>

        {/* 404 Not Found */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;
