import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UserCheck,
  Pill,
  FolderTree,
  Boxes,
  Truck,
  FileText,
  ShoppingBag,
  CreditCard,
  Stethoscope,
  CalendarCheck,
  ClipboardList,
  Bell,
  Megaphone,
  TrendingUp,
  Ticket,
  ShieldAlert,
  Menu,
  X,
  Home
} from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';

export const Sidebar: React.FC = () => {
  const { user } = useAuthStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const role = user?.role || 'PATIENT';

  const isPathologist = role === 'PATHOLOGIST';

  const menuItems = [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/admin/dashboard' },
    { label: 'Users', icon: Users, path: '/admin/users', hide: isPathologist },
    { label: 'Patients', icon: UserCheck, path: '/admin/patients' },
    { label: 'Medicines', icon: Pill, path: '/admin/medicines', hide: isPathologist },
    { label: 'Categories', icon: FolderTree, path: '/admin/categories', hide: isPathologist },
    { label: 'Inventory Ledger', icon: Boxes, path: '/admin/inventory', hide: isPathologist },
    { label: 'Suppliers', icon: Truck, path: '/admin/suppliers', hide: isPathologist },
    { label: 'Prescriptions', icon: FileText, path: '/admin/prescriptions', hide: isPathologist },
    { label: 'Orders', icon: ShoppingBag, path: '/admin/orders', hide: isPathologist },
    { label: 'Payments', icon: CreditCard, path: '/admin/payments', hide: isPathologist },
    { label: 'Pathology Tests', icon: Stethoscope, path: '/admin/pathology' },
    { label: 'Appointments', icon: CalendarCheck, path: '/admin/bookings' },
    { label: 'Lab Reports', icon: ClipboardList, path: '/admin/reports' },
    { label: 'Notifications', icon: Bell, path: '/admin/notifications', hide: isPathologist },
    { label: 'Marketing Offers', icon: Megaphone, path: '/admin/offers', hide: isPathologist },
    { label: 'Coupons', icon: Ticket, path: '/admin/coupons', hide: isPathologist },
    { label: 'Revenue & Analytics', icon: TrendingUp, path: '/admin/analytics', hide: isPathologist },
    { label: 'Audit Logs', icon: ShieldAlert, path: '/admin/audit', hide: isPathologist }
  ];

  const renderNav = () => (
    <>
      <div className="p-6 border-b border-slate-800 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-600 to-indigo-600 flex items-center justify-center text-white font-extrabold text-lg">
            PK
          </div>
          <div>
            <span className="font-extrabold text-sm text-slate-100 block">PK MANAGEMENT</span>
            <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest">{role}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto custom-scrollbar">
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 mb-2 border border-slate-800"
        >
          <Home className="w-4 h-4 text-cyan-400" />
          Public Storefront
        </Link>
        {menuItems
          .filter((item) => !item.hide)
          .map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-cyan-600/20 text-cyan-400 border border-cyan-500/30 shadow-md shadow-cyan-600/10'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`
              }
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </NavLink>
          ))}
      </nav>
    </>
  );

  return (
    <>
      {/* Mobile Sidebar Trigger */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Open management menu"
        className="md:hidden fixed bottom-5 right-5 z-40 flex items-center gap-2 px-4 py-3 rounded-full bg-cyan-500 text-slate-950 font-extrabold text-xs shadow-xl shadow-cyan-500/30"
      >
        <Menu className="w-4 h-4" />
        Menu
      </button>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-full"
            onClick={(e) => e.stopPropagation()}
          >
            {renderNav()}
          </aside>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 shrink-0 bg-slate-900 border-r border-slate-800 flex-col min-h-screen">
        {renderNav()}
      </aside>
    </>
  );
};
