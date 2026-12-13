import { Outlet } from 'react-router-dom';

import { BottomNav } from './BottomNav';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

export function AppLayout() {
  return (
    <div className="min-h-dvh bg-background">
      <Sidebar />
      <div className="md:pl-64">
        <TopBar />
        <main className="mx-auto w-full max-w-3xl px-4 pb-28 pt-6 md:pb-12">
          <Outlet />
        </main>
      </div>
      <BottomNav />
    </div>
  );
}
