import { Outlet } from 'react-router-dom';
import { CircuitBackdrop } from '@/components/effects/CircuitBackdrop';
import { SkipToContent } from '@/components/ui/SkipToContent';
import { LeftSideBar } from '@/layouts/LeftSideBar';
import { Topbar } from '@/layouts/Topbar';
import { useAppMenu } from '@/layouts/hooks/useAppMenu';
import { useVisitTracking } from '@/hooks/useVisitTracking';
import { useSidebar } from '@/layouts/hooks/useSidebar';

/** App shell privado: sidebar responsive + topbar + contenido ruteado. */
export const VerticalLayout: React.FC = () => {
  const sidebar = useSidebar();
  useVisitTracking();
  const { currentTitle } = useAppMenu();

  return (
    <div className="relative isolate min-h-screen text-fg flex">
      <SkipToContent />
      {/* Circuitos en los márgenes del área de trabajo; la franja izquierda empieza tras el menú */}
      <CircuitBackdrop widthClass="w-[clamp(96px,10vw,220px)]" leftClass="left-0 lg:left-64" />
      <LeftSideBar open={sidebar.isOpen} onClose={sidebar.close} />

      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar title={currentTitle} onMenuOpen={sidebar.open} />
        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto outline-none"
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default VerticalLayout;
