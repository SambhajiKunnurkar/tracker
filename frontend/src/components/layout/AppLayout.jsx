import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import ApplicationFormModal from '../applications/ApplicationFormModal';

export default function AppLayout() {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [newAppModalOpen, setNewAppModalOpen] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);

  const triggerRefresh = () => setRefreshTick((t) => t + 1);

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      <Sidebar
        mobileOpen={mobileSidebarOpen}
        onClose={() => setMobileSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar
          onOpenSidebar={() => setMobileSidebarOpen(true)}
          onOpenNewApp={() => setNewAppModalOpen(true)}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet
            context={{
              refreshTick,
              triggerRefresh,
              openNewAppModal: () => setNewAppModalOpen(true),
            }}
          />
        </main>
      </div>

      <ApplicationFormModal
        isOpen={newAppModalOpen}
        onClose={() => setNewAppModalOpen(false)}
        onSuccess={() => {
          setNewAppModalOpen(false);
          triggerRefresh();
        }}
      />
    </div>
  );
}
