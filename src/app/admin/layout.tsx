'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { getAdminToken, clearAdminToken, getAdminUser } from '@/lib/admin-auth';
import {
  FiGrid,
  FiShoppingBag,
  FiBox,
  FiFolder,
  FiUsers,
  FiSettings,
  FiLogOut,
  FiMenu,
  FiX,
  FiExternalLink
} from 'react-icons/fi';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [adminUser, setAdminUser] = useState<any>(null);

  const isLoginPage = pathname === '/admin/login';

  useEffect(() => {
    if (!isLoginPage) {
      const token = getAdminToken();
      if (!token) {
        router.push('/admin/login');
      } else {
        setAdminUser(getAdminUser() || { name: 'Admin' });
      }
    }
  }, [pathname, isLoginPage, router]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  const handleLogout = () => {
    clearAdminToken();
    router.push('/admin/login');
  };

  const navItems = [
    { label: 'Dashboard', href: '/admin/dashboard', icon: FiGrid },
    { label: 'Orders (ஆர்டர்கள்)', href: '/admin/orders', icon: FiShoppingBag },
    { label: 'Products (பொருட்கள்)', href: '/admin/products', icon: FiBox },
    { label: 'Categories (பிரிவுகள்)', href: '/admin/categories', icon: FiFolder },
    { label: 'Customers (வாடிக்கையாளர்கள்)', href: '/admin/customers', icon: FiUsers },
    { label: 'Website Settings (கஸ்டமைசேஷன்)', href: '/admin/settings', icon: FiSettings },
  ];

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col md:flex-row">
      {/* Mobile Topbar */}
      <div className="md:hidden bg-slate-950 border-b border-slate-800 p-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🍛</span>
          <span className="font-black text-amber-500">Jaya Admin</span>
        </div>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 text-slate-400 hover:text-white"
        >
          {sidebarOpen ? <FiX className="w-6 h-6" /> : <FiMenu className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-40 h-screen w-64 bg-slate-950 border-r border-slate-800 flex flex-col justify-between transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="p-6">
          {/* Brand */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-600 to-orange-500 flex items-center justify-center text-white text-xl font-bold shadow-md shadow-amber-500/20">
              🍛
            </div>
            <div>
              <h2 className="font-black text-white text-base leading-tight">Jaya&apos;s Store</h2>
              <span className="text-[11px] text-amber-400 font-bold uppercase tracking-wider">
                Admin Control
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || (item.href !== '/admin/dashboard' && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-xs sm:text-sm transition-all ${
                    isActive
                      ? 'bg-amber-600 text-white shadow-md shadow-amber-600/30'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User Info & Footer */}
        <div className="p-6 border-t border-slate-800/80 space-y-4">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-between text-xs font-bold text-slate-400 hover:text-amber-400 transition"
          >
            <span>View Customer Site</span>
            <FiExternalLink />
          </Link>

          <div className="flex items-center justify-between pt-2">
            <div>
              <div className="text-xs font-bold text-white">{adminUser?.name || 'Administrator'}</div>
              <div className="text-[11px] text-slate-500">Super Admin</div>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition"
              title="Logout"
            >
              <FiLogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Pane */}
      <main className="flex-1 min-w-0 bg-slate-900 min-h-screen p-4 sm:p-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
