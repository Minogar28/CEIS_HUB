import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { ShieldCheck} from 'lucide-react';
import { BrandMark } from '@/components/ui/BrandMark';
import { Card } from '@/components/ui/Card';
import { SkipToContent } from '@/components/ui/SkipToContent';

export const AuthLayout: React.FC = () => {
  return (
    <div
      className="min-h-screen w-full flex items-center justify-center p-4 sm:p-6 relative overflow-hidden bg-gradient-to-br from-ceis-primary via-ceis-dark to-udec-blue"
    >
      <SkipToContent />

      {/* Luz de marca que el vidrio de la tarjeta refracta */}
      <div className="absolute -top-32 -left-24 w-[28rem] h-[28rem] bg-ceis-secondary/30 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-24 w-[30rem] h-[30rem] bg-ceis-accent/30 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10 my-auto">
        {/* Card Principal con Glassmorphism */}
        <Card glass className="p-6 sm:p-8 animate-glass-in">
          {/* Header Institucional */}
          <div className="text-center mb-6">
            <Link
              to="/"
              className="inline-flex mb-2 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ceis-primary/40"
            >
              <BrandMark size="lg" subtitle="Ingeniería de Sistemas · UdeC" />
            </Link>
          </div>

          {/* Contenido de la página de auth */}
          <main id="main-content" tabIndex={-1} className="outline-none">
            <Outlet />
          </main>

          {/* Sello de Seguridad */}
          <div className="mt-6 pt-4 border-t border-border flex items-center justify-center gap-1.5 text-fg-subtle text-xs">
            <ShieldCheck className="w-4 h-4" />
            <span>Acceso seguro y protegido para la comunidad UdeC</span>
          </div>
        </Card>

        {/* Footer Institucional Obligatorio */}
        <footer className="mt-6 text-center">
          <p className="text-xs text-white/80 font-medium drop-shadow-sm tracking-wide">
            © 2026 CEIS — Consejo Estudiantil de Ingeniería de Sistemas | Universidad de Cartagena
          </p>
        </footer>
      </div>
    </div>
  );
};

export default AuthLayout;
