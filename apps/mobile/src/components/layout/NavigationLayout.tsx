'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { LogOut, Menu } from 'lucide-react';
import { MOBILE_NAV_ITEMS, HIDDEN_NAV_ROUTES } from '@/lib/constants';

interface NavigationLayoutProps {
  children: React.ReactNode;
}

export default function NavigationLayout({ children }: NavigationLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();
  
  const [userName, setUserName] = useState('Marcus');
  const [userRole, setUserRole] = useState('Délégué Médical');
  const [loading, setLoading] = useState(true);
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Masquer la barre de navigation sur certaines routes (ex: détail de visite, login)
  const isNavHidden = HIDDEN_NAV_ROUTES.includes(pathname ?? '');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('gestd_token');
      if (!token) {
        router.push('/login');
        return;
      }

      // Load sidebar collapsed state
      const collapsedVal = localStorage.getItem('gestd_sidebar_collapsed');
      setIsCollapsed(collapsedVal === 'true');

      // Load user details
      const userStr = localStorage.getItem('gestd_user');
      if (userStr) {
        try {
          const user = JSON.parse(userStr);
          const firstName = user.name.split(' ')[0];
          setUserName(firstName);
          if (user.role) {
            setUserRole(user.role === 'REPRESENTATIVE' ? 'Délégué Médical' : user.role);
          }
        } catch (e) {
          console.error('Error parsing user details:', e);
        }
      }
      setLoading(false);
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('gestd_token');
    localStorage.removeItem('gestd_user');
    router.push('/login');
  };

  const toggleSidebar = () => {
    const newVal = !isCollapsed;
    setIsCollapsed(newVal);
    localStorage.setItem('gestd_sidebar_collapsed', String(newVal));
  };

  /** Calcule si un item de nav est actif selon la route courante */
  const isItemActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname?.startsWith(href) ?? false;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F9FB] flex items-center justify-center text-slate-450 font-sans">
        <div className="text-center space-y-2">
          <svg className="animate-spin h-8 w-8 text-blue-600 mx-auto" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <p className="text-sm font-semibold">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen glacial-bg text-slate-800 pb-20 md:pb-6 font-sans flex flex-col md:flex-row relative overflow-hidden">
      {/* Glacial ambient frost orbs */}
      <div className="frost-orb-1" />
      <div className="frost-orb-2" />
      
      {/* Desktop Sidebar Navigation (Visible on md and up) */}
      <aside className={`hidden md:flex flex-col justify-between glacial-sidebar shrink-0 h-screen sticky top-0 select-none shadow-[4px_0_24px_rgba(0,0,0,0.015)] transition-all duration-300 ${
        isCollapsed ? 'w-20 p-4' : 'w-64 p-6'
      }`}>
        <div className="space-y-8">
          <div className={`flex items-center px-1 ${isCollapsed ? 'flex-col gap-4' : 'justify-between'}`}>
            {!isCollapsed ? (
              <>
                <div className="flex items-center gap-2">
                  <div className="h-8.5 w-8.5 bg-blue-600 rounded-xl flex items-center justify-center text-white font-extrabold shadow-md shadow-blue-500/20">
                    G
                  </div>
                  <h1 className="text-xl font-black tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    GestD Médical
                  </h1>
                </div>
                <button 
                  onClick={toggleSidebar}
                  className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 border-none bg-transparent cursor-pointer flex items-center justify-center transition-colors"
                  title="Réduire le menu"
                >
                  <Menu className="h-5 w-5" />
                </button>
              </>
            ) : (
              <>
                <button 
                  onClick={toggleSidebar}
                  className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 border-none bg-transparent cursor-pointer flex items-center justify-center transition-colors"
                  title="Agrandir le menu"
                >
                  <Menu className="h-5 w-5" />
                </button>
                <div className="h-8.5 w-8.5 bg-blue-600 rounded-xl flex items-center justify-center text-white font-extrabold shadow-md shadow-blue-500/20">
                  G
                </div>
              </>
            )}
          </div>
          
          <nav className="flex flex-col gap-1.5">
            {MOBILE_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isItemActive(item.href);
              return (
                <button
                  key={item.href}
                  onClick={() => router.push(item.href)}
                  title={item.label}
                  className={`flex items-center rounded-xl text-sm font-bold cursor-pointer border-none bg-transparent transition-all duration-200 ${
                    isCollapsed
                      ? `justify-center w-12 h-12 mx-auto ${active ? 'bg-blue-50/70 text-blue-600 border border-white/50 backdrop-blur-xs shadow-xs' : 'text-slate-400 hover:bg-white/30 hover:text-blue-600'}`
                      : `gap-3.5 w-full px-4 py-3 text-left ${active ? 'bg-white/60 backdrop-blur-xs text-blue-600 shadow-[0_2px_8px_rgba(31,38,135,0.02)] border-l-4 border-blue-600 rounded-l-none pl-3 border-y border-r border-white/40' : 'hover:bg-white/20 hover:text-blue-600 hover:translate-x-1 text-slate-500 hover:text-slate-700'}`
                  }`}
                >
                  <Icon className={`h-5 w-5 shrink-0 ${active ? 'text-blue-600' : 'text-slate-400'}`} />
                  {!isCollapsed && <span>{item.label}</span>}
                </button>
              );
            })}
          </nav>
        </div>

        {/* User profile footer in Sidebar */}
        <div className={`pt-4 border-t border-slate-100 flex items-center justify-between select-none ${isCollapsed ? 'flex-col gap-3 px-1' : ''}`}>
          <div className="flex items-center gap-2.5">
            <div className="h-9.5 w-9.5 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white text-xs font-black shadow-md shadow-blue-500/10 shrink-0">
              {userName.slice(0, 2).toUpperCase()}
            </div>
            {!isCollapsed && (
              <div className="text-left leading-none">
                <p className="font-extrabold text-slate-800 text-xs">{userName}</p>
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-1 block">{userRole}</span>
              </div>
            )}
          </div>
          <button 
            onClick={handleLogout}
            className={`p-2 rounded-xl text-slate-400 hover:text-red-655 hover:bg-red-50/50 transition-all cursor-pointer border-none bg-transparent active:scale-90 flex items-center justify-center ${isCollapsed ? 'w-10 h-10' : ''}`}
            title="Se déconnecter"
          >
            <LogOut className="h-4.5 w-4.5" />
          </button>
        </div>
      </aside>

      {/* Main Content Wrap */}
      <div className="flex-1 w-full flex flex-col min-h-screen md:min-h-0">
        {children}
      </div>

      {/* Barre de navigation flottante mobile (masquée sur certaines routes et sur desktop) */}
      {!isNavHidden && (
        <nav className="fixed bottom-0 left-0 right-0 h-16 glacial-bottom-nav flex justify-around items-center z-40 shadow-xl max-w-md mx-auto md:hidden select-none">
          {MOBILE_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isItemActive(item.href);
            return (
              <button
                key={item.href}
                onClick={() => router.push(item.href)}
                className={`flex flex-col items-center justify-center gap-1 bg-transparent border-none cursor-pointer ${
                  active ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                {active ? (
                  <>
                    <div className="bg-blue-50 px-4 py-0.5 rounded-full flex items-center justify-center">
                      <Icon className="h-5 w-5 text-blue-600" />
                    </div>
                    <span className="text-[10px] font-bold text-blue-700">{item.label}</span>
                  </>
                ) : (
                  <>
                    <Icon className="h-5 w-5 text-slate-400" />
                    <span className="text-[10px] font-semibold text-slate-400">{item.label}</span>
                  </>
                )}
              </button>
            );
          })}
        </nav>
      )}
    </main>
  );
}
