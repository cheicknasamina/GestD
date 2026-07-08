'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NAV_ITEMS } from '@/lib/constants';

interface SidebarItemProps {
  href: string;
  label: string;
  icon: React.ReactNode;
  active?: boolean;
}

const SidebarItem = ({ href, label, icon, active }: SidebarItemProps) => (
  <Link
    href={href}
    className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-[14px] font-semibold transition-all duration-200 ${
      active
        ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
        : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
    }`}
  >
    <span className={`transition-colors ${active ? 'text-white' : 'text-slate-400'}`}>
      {icon}
    </span>
    {label}
  </Link>
);

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-68 border-r border-slate-100 bg-white p-5 flex flex-col justify-between h-screen shrink-0">
      <div className="space-y-7">
        {/* Marque */}
        <div className="px-2">
          <h1 className="text-xl font-extrabold tracking-tight text-blue-700 font-sans">
            GestD Medical
          </h1>
          <p className="text-[10px] font-bold text-slate-400 tracking-widest uppercase mt-0.5">
            Logistique Médicale
          </p>
        </div>

        {/* Navigation — piloté par NAV_ITEMS */}
        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : pathname?.startsWith(item.href);
            const Icon = item.icon;
            return (
              <SidebarItem
                key={item.href}
                href={item.href}
                label={item.label}
                icon={<Icon className="h-5 w-5" />}
                active={isActive}
              />
            );
          })}
        </nav>
      </div>

      {/* Profil administrateur */}
      <div className="p-3 bg-slate-50 border border-slate-100 rounded-2xl flex items-center gap-3">
        <div className="h-10 w-10 rounded-full bg-blue-600 flex items-center justify-center text-sm font-bold text-white shadow-inner">
          AD
        </div>
        <div>
          <span className="block text-[13px] font-bold text-slate-800">GestD Admin</span>
          <span className="block text-[10px] font-semibold text-slate-400">V2.4.0</span>
        </div>
      </div>
    </aside>
  );
}
