import { Outlet } from 'react-router-dom';
import { SkipToContent } from '@/components/ui/SkipToContent';
import { LeftSideBar } from '@/layouts/LeftSideBar';
import { Topbar } from '@/layouts/Topbar';
import { useAppMenu } from '@/layouts/hooks/useAppMenu';
import { useSidebar } from '@/layouts/hooks/useSidebar';

/** App shell privado: sidebar responsive + topbar + contenido ruteado. */
export const VerticalLayout: React.FC = () => {
  const sidebar = useSidebar();
  const { currentTitle } = useAppMenu();

  return (
    <div className="min-h-screen bg-surface-2 text-fg flex">
      <SkipToContent />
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
