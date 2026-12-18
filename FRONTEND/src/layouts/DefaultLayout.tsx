import React from 'react';
import { Outlet } from 'react-router-dom';
import { ScrollProvider } from '@/states/ScrollContext';
import { SkipToContent } from '@/components/ui/SkipToContent';
import { BackToTop } from '@/components/ui/BackToTop';
import { WhatsAppButton } from '@/components/ui/WhatsAppButton';
import { useVisitTracking } from '@/hooks/useVisitTracking';
import { CircuitBackdrop } from '@/components/effects/CircuitBackdrop';
import { PublicHeader } from './PublicHeader';
import { PublicFooter } from './PublicFooter';

/**
 * Layout mínimo de las rutas públicas.
 *
 * El ScrollProvider vive por fuera del contenido para que el header,
 * BackToTop y ScrollProgressBar (montado dentro de las páginas vía <Outlet/>)
 * compartan una única suscripción al scroll en vez de una por componente.
 */
export const DefaultLayout: React.FC = () => {
  useVisitTracking();
  return (
  <ScrollProvider>
    <div className="relative isolate min-h-screen flex flex-col text-fg">
      <CircuitBackdrop />
      <SkipToContent />
      <PublicHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        <Outlet />
      </main>
      <PublicFooter />
      <BackToTop />
      <WhatsAppButton />
    </div>
  </ScrollProvider>
  );
};

export default DefaultLayout;
