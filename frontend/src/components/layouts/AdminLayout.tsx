import React from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import { cn } from '../../utils/cn';
import { useAuthStore } from '../../stores/authStore';
import { useSocket } from '../../context/SocketContext';
import { Bell } from 'lucide-react';

export const AdminLayout: React.FC = () => {
  const { user, logout } = useAuthStore();
  const socket = useSocket();

  React.useEffect(() => {
    if (!socket) return;
    const handler = (data: any) => {
      // @ts-ignore
      (window as any).addToast({ title: data.title, message: data.message, type: data.type || 'info' });
    };
    socket.on('notification', handler);
    return () => {
      socket.off('notification', handler);
    };
  }, [socket]);

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white/70 dark:bg-gray-800/70 backdrop-blur-md border-r border-gray-200 dark:border-gray-700 p-4">
        <div className="text-xl font-bold mb-6 text-medical-600 dark:text-medical-400">Admin</div>
        <nav className="flex flex-col space-y-2">
          <NavLink
            to="/admin"
            end
            className={({ isActive }) => cn('px-3 py-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700', isActive ? 'bg-medical-100 dark:bg-medical-800' : '')}
          >
            Dashboard
          </NavLink>
          <NavLink
            to="/admin/users"
            className={({ isActive }) => cn('px-3 py-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700', isActive ? 'bg-medical-100 dark:bg-medical-800' : '')}
          >
            Users
          </NavLink>
          <NavLink
            to="/admin/inventory"
            className={({ isActive }) => cn('px-3 py-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700', isActive ? 'bg-medical-100 dark:bg-medical-800' : '')}
          >
            Inventory
          </NavLink>
        </nav>
        <div className="mt-auto pt-4">
          <button onClick={logout} className="w-full text-left text-sm text-gray-600 dark:text-gray-300 hover:underline">
            Logout
          </button>
        </div>
      </aside>
      {/* Main content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-md border-b border-gray-200 dark:border-gray-700 px-4 py-2 flex items-center justify-between">
          <h1 className="text-2xl font-semibold text-medical-600 dark:text-medical-400">PK Pathology & Pharmacy – Admin</h1>
          <button className="p-1 hover:text-medical-500">
            <Bell size={20} />
          </button>
        </header>
        <main className="flex-1 p-4 overflow-auto">
          <Outlet />
        </main>
        <footer className="border-t border-gray-200 dark:border-gray-700 py-2 text-center text-sm text-gray-600 dark:text-gray-400">
          © {new Date().getFullYear()} PK Pathology & Pharmacy
        </footer>
      </div>
    </div>
  );
};
