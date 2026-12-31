import React from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { cn } from '../../utils/cn';
import { useAuthStore } from '../../stores/authStore';
import { useSocket } from '../../context/SocketContext';
import { Bell } from 'lucide-react';

export const MainLayout: React.FC = () => {
  const { user, logout } = useAuthStore();
  const socket = useSocket();

  // Listen for generic notifications (optional – you can push to toast elsewhere)
  React.useEffect(() => {
    if (!socket) return;
    const handler = (data: any) => {
      // @ts-ignore – using global addToast for demo purposes
      // eslint-disable-next-line @typescript-eslint/no-unsafe-call
      (window as any).addToast({
        title: data.title || 'Notification',
        message: data.message,
        type: data.type || 'info',
      });
    };
    socket.on('notification', handler);
    return () => {
      socket.off('notification', handler);
    };
  }, [socket]);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      {/* Header */}
      <header className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-md border-b border-gray-200 dark:border-gray-700 px-4 py-2 flex items-center justify-between">
        <Link to="/" className="text-2xl font-bold text-medical-600 dark:text-medical-400">
          PK Pathology & Pharmacy
        </Link>
        <nav className="flex items-center space-x-4">
          <NavLink
            to="/catalog"
            className={({ isActive }) => cn('px-3 py-1 rounded', isActive ? 'bg-medical-100 dark:bg-medical-800' : 'hover:bg-gray-200 dark:hover:bg-gray-700')}
          >
            Catalog
          </NavLink>
          {(user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN') && (
            <NavLink
              to="/admin"
              className={({ isActive }) => cn('px-3 py-1 rounded', isActive ? 'bg-medical-100 dark:bg-medical-800' : 'hover:bg-gray-200 dark:hover:bg-gray-700')}
            >
              Admin
            </NavLink>
          )}
          {user?.role === 'PATIENT' && (
            <NavLink
              to="/patient"
              className={({ isActive }) => cn('px-3 py-1 rounded', isActive ? 'bg-medical-100 dark:bg-medical-800' : 'hover:bg-gray-200 dark:hover:bg-gray-700')}
            >
              Dashboard
            </NavLink>
          )}
          <button onClick={logout} className="text-sm text-gray-600 dark:text-gray-300 hover:underline">
            Logout
          </button>
          {/* Notification bell */}
          <button className="p-1 hover:text-medical-500">
            <Bell size={20} />
          </button>
        </nav>
      </header>

      {/* Main content */}
      <main className="flex-1 container mx-auto p-4">
        <Outlet />
      </main>
      <footer className="border-t border-gray-200 dark:border-gray-700 py-4 text-center text-sm text-gray-600 dark:text-gray-400">
        © {new Date().getFullYear()} PK Pathology & Pharmacy. All rights reserved.
      </footer>
    </div>
  );
};
