import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { useCartStore } from '../../stores/cartStore';
import { useNotificationStore } from '../../stores/notificationStore';
import { ShoppingBag, Bell, User, LogOut, Activity, Pill, Stethoscope, LayoutDashboard, Shield } from 'lucide-react';
import { CartDrawer } from '../pharmacy/CartDrawer';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuthStore();
  const { items } = useCartStore();
  const { unreadCount } = useNotificationStore();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const navigate = useNavigate();

  const totalCartCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <>
      <nav className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-cyan-600 to-indigo-600 flex items-center justify-center text-white font-extrabold text-xl shadow-lg shadow-cyan-600/30 group-hover:scale-105 transition-transform">
              PK
            </div>
            <div>
              <span className="text-xl font-extrabold bg-gradient-to-r from-cyan-400 to-indigo-400 bg-clip-text text-transparent">
                PK PATHOLOGY
              </span>
              <span className="block text-xs font-semibold tracking-wider text-slate-400">
                & PHARMACY PLATFORM
              </span>
            </div>
          </Link>

          {/* Nav Links */}
          <div className="hidden md:flex items-center gap-8 text-sm font-medium">
            <Link to="/medicines" className="flex items-center gap-2 text-slate-300 hover:text-cyan-400 transition-colors">
              <Pill className="w-4 h-4 text-emerald-400" />
              Pharmacy Store
            </Link>
            <Link to="/pathology" className="flex items-center gap-2 text-slate-300 hover:text-cyan-400 transition-colors">
              <Stethoscope className="w-4 h-4 text-indigo-400" />
              Pathology Lab
            </Link>
            {isAuthenticated && user?.role === 'PATIENT' && (
              <Link to="/patient/dashboard" className="flex items-center gap-2 text-slate-300 hover:text-cyan-400 transition-colors">
                <Activity className="w-4 h-4 text-cyan-400" />
                Patient Portal
              </Link>
            )}
            {isAuthenticated && ['SUPER_ADMIN', 'ADMIN', 'PHARMACIST', 'PATHOLOGIST', 'STAFF'].includes(user?.role || '') && (
              <Link to="/admin/dashboard" className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 transition-colors font-semibold">
                <LayoutDashboard className="w-4 h-4" />
                Management Console
              </Link>
            )}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-4">
            {/* Cart Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2.5 rounded-xl bg-slate-800/80 text-slate-300 hover:text-cyan-400 hover:bg-slate-800 transition-all border border-slate-700/50"
            >
              <ShoppingBag className="w-5 h-5" />
              {totalCartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-cyan-500 text-slate-950 font-extrabold text-xs flex items-center justify-center shadow-lg">
                  {totalCartCount}
                </span>
              )}
            </button>

            {/* Notification Bell */}
            {isAuthenticated && (
              <button
                onClick={() => navigate(user?.role === 'PATIENT' ? '/patient/dashboard' : '/admin/dashboard')}
                className="relative p-2.5 rounded-xl bg-slate-800/80 text-slate-300 hover:text-cyan-400 hover:bg-slate-800 transition-all border border-slate-700/50"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-rose-500 text-white font-extrabold text-xs flex items-center justify-center animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>
            )}

            {/* User Account / Auth */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center gap-3 p-1.5 pr-3 rounded-xl bg-slate-800/90 border border-slate-700/60 hover:border-cyan-500/50 transition-all"
                >
                  <div className="w-8 h-8 rounded-lg bg-cyan-600/30 text-cyan-400 flex items-center justify-center font-bold text-sm">
                    {user?.firstName?.[0] || 'U'}
                  </div>
                  <div className="text-left hidden sm:block">
                    <span className="block text-xs font-bold text-slate-200">
                      {user?.firstName} {user?.lastName}
                    </span>
                    <span className="block text-[10px] font-semibold text-cyan-400 uppercase tracking-wider">
                      {user?.role}
                    </span>
                  </div>
                </button>

                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl p-2 z-50 animate-fade-in">
                    <div className="px-3 py-2 border-b border-slate-800">
                      <p className="text-xs font-semibold text-slate-400">Signed in as</p>
                      <p className="text-sm font-bold text-slate-100 truncate">{user?.email}</p>
                    </div>
                    {user?.role === 'PATIENT' ? (
                      <Link
                        to="/patient/dashboard"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-cyan-400 rounded-lg transition-colors"
                      >
                        <User className="w-4 h-4" />
                        My Dashboard
                      </Link>
                    ) : (
                      <Link
                        to="/admin/dashboard"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-cyan-400 rounded-lg transition-colors"
                      >
                        <Shield className="w-4 h-4 text-cyan-400" />
                        Admin Dashboard
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors mt-1"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-semibold text-slate-300 hover:text-cyan-400 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-bold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-xl transition-all shadow-lg shadow-cyan-400/20 active:scale-95"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Cart Drawer */}
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  );
};
