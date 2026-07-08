'use client';

import React from 'react';
import { Calendar, ChevronDown, Plus } from 'lucide-react';
import KPIOverview    from '@/features/dashboard/components/KPIOverview';
import LiveMap        from '@/features/dashboard/components/LiveMap';
import TopReps        from '@/features/dashboard/components/TopReps';
import RecentActivity from '@/features/dashboard/components/RecentActivity';
import QuickActions   from '@/features/dashboard/components/QuickActions';

export default function AdminDashboard() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-800 font-sans">
            Aperçu du Système
          </h2>
          <p className="text-slate-400 text-[14px] font-medium mt-1">
            Mesures de performance en temps réel de la logistique GestD Medical.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* Last 30 Days Selector */}
          <button className="flex items-center gap-2.5 px-4.5 py-2.5 rounded-xl border border-slate-200 bg-white text-[14px] font-semibold text-slate-700 shadow-sm hover:bg-slate-50 transition-colors">
            <Calendar className="h-4.5 w-4.5 text-slate-400" />
            30 derniers jours
            <ChevronDown className="h-4.5 w-4.5 text-slate-400 ml-0.5" />
          </button>
          
          {/* Create Report Action */}
          <button className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-[14px] font-bold shadow-md shadow-blue-500/20 transition-all active:scale-[0.98]">
            <Plus className="h-4.5 w-4.5" />
            Créer un rapport
          </button>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <KPIOverview />

      {/* Row 2: Live Map & Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        <div className="lg:col-span-2">
          <LiveMap />
        </div>
        <div>
          <TopReps />
        </div>
      </div>

      {/* Row 3: Recent Activity & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        <div className="lg:col-span-2">
          <RecentActivity />
        </div>
        <div>
          <QuickActions />
        </div>
      </div>
    </div>
  );
}
