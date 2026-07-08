'use client';

import React from 'react';
import { Search, Bell } from 'lucide-react';

export default function Navbar() {
  return (
    <header className="h-18 border-b border-slate-100 bg-white px-8 flex items-center justify-between shrink-0">
      {/* Search Input */}
      <div className="w-96 relative flex items-center">
        <Search className="absolute left-4 h-4.5 w-4.5 text-slate-400 pointer-events-none" />
        <input
          type="text"
          placeholder="Rechercher des visites, labos ou délégués..."
          className="w-full bg-slate-50 text-slate-800 placeholder-slate-400 text-[14px] rounded-full pl-11 pr-4 py-2 border border-transparent focus:outline-none focus:bg-white focus:border-slate-200 transition-all duration-200"
        />
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-6">
        {/* Notification Bell */}
        <button className="relative p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-colors">
          <Bell className="h-5 w-5" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white"></span>
        </button>

        {/* User Profile */}
        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="block text-[14px] font-bold text-slate-800 leading-tight">
              Alexandre Thompson
            </span>
            <span className="block text-[11px] font-medium text-slate-400">
              Responsable de Flotte
            </span>
          </div>
          <div className="h-10 w-10 rounded-full overflow-hidden border border-slate-200 bg-slate-100 flex items-center justify-center">
            {/* Using a high-quality professional portrait */}
            <img 
              src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=80&h=80&fit=crop&auto=format" 
              alt="Alexandre Thompson"
              className="h-full w-full object-cover"
              onError={(e) => {
                // Failback to SVG initials if image fails to load
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
