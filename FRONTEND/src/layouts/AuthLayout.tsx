import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { ShieldCheck, GraduationCap } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { SkipToContent } from '@/components/ui/SkipToContent';

export const AuthLayout: React.FC = () => {
  return (
    <div
      className="min-h-screen w-full flex items-center justify-center p-4 sm:p-6 relative overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #1c8793 0%, #0f4c81 50%, #003366 100%)',
      }}
    >
      <SkipToContent />

      {/* Background SVG Grid Texture */}
      <div
        className="absolute inset-0 pointer-events-none opacity-10"
        style={{
          backgroundImage: `radial-gradient(circle at 25px 25px, white 2%, transparent 0%), radial-gradient(circle at 75px 75px, white 2%, transparent 0%)`,
          backgroundSize: '100px 100px',
        }}
      />

      {/* Decorative Blur Circles */}
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-[#32c5af]/25 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-[#4677ea]/25 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10 my-auto">
        {/* Card Principal con Glassmorphism */}
        <Card glass className="border-white/50 shadow-2xl rounded-3xl p-6 sm:p-8">
          {/* Header Institucional */}
          <div className="text-center mb-6">
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2.5 mb-3 group transition-transform hover:scale-105"
            >
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#1c8793] to-[#4677ea] flex items-center justify-center text-white shadow-lg shadow-[#1c8793]/30">
                <GraduationCap className="w-7 h-7" />
              </div>
              <div className="text-left">
                <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-[#0f4c81] to-[#1c8793] dark:from-[#32c5af] dark:to-[#4677ea] bg-clip-text text-transparent leading-none">
                  CEIS HUB
                </h1>
                <p className="text-[10px] font-medium text-fg-muted tracking-wider uppercase mt-0.5">
                  Ingeniería de Sistemas · UdeC
                </p>
              </div>
            </Link>

            <div className="w-12 h-1 bg-gradient-to-r from-[#32c5af] to-[#4677ea] rounded-full mx-auto mt-2 mb-4" />
          </div>

          {/* Contenido de la página de auth */}
          <main id="main-content" tabIndex={-1} className="outline-none">
            <Outlet />
          </main>

          {/* Sello de Seguridad */}
          <div className="mt-6 pt-4 border-t border-border flex items-center justify-center gap-1.5 text-fg-subtle text-xs">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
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
