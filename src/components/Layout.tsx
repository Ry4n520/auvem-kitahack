import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { ConnectButton } from '@rainbow-me/rainbowkit';

export function Layout() {
  return (
    <div className="flex min-h-screen bg-gray-50/50">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <div className="mx-auto max-w-6xl px-6 py-8 animate-in">
          <div className="flex items-center justify-end mb-6 gap-4">
            <ConnectButton showBalance={false} accountStatus="address" />
          </div>

          <Outlet />
        </div>
      </main>
    </div>
  );
}