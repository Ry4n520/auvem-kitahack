import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';

export function Layout() {
  return (
    <div className="flex min-h-screen bg-gray-50/50">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <div className="mx-auto max-w-6xl px-6 py-8 animate-in">
          <div className="flex items-center justify-end mb-6">
            <a
              href="http://localhost"
              className="inline-flex items-center gap-2 rounded-md bg-primary-600 text-white px-4 py-2 text-sm font-bold hover:bg-primary-700"
            >
              Report Upload
            </a>
          </div>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
