'use client';

import React from 'react';
import { Card } from '@gestd/ui';
import { MapPinPlus, FilePlus, HelpCircle, Settings } from 'lucide-react';

export default function QuickActions() {
  return (
    <div className="grid grid-cols-2 gap-4 h-full">
      <button className="text-left w-full h-full">
        <Card className="h-full bg-blue-600 hover:bg-blue-700 text-white border-none p-6 flex flex-col items-center justify-center gap-3 cursor-pointer transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-500/25">
          <div className="p-3 bg-white/10 rounded-2xl">
            <MapPinPlus className="h-6 w-6 text-white" />
          </div>
          <span className="text-[14px] font-bold tracking-tight">Nouvelle Visite</span>
        </Card>
      </button>

      <button className="text-left w-full h-full">
        <Card className="h-full bg-[#5fe2a9] hover:bg-[#4dd096] text-slate-800 border-none p-6 flex flex-col items-center justify-center gap-3 cursor-pointer transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-emerald-400/25">
          <div className="p-3 bg-white/20 rounded-2xl">
            <FilePlus className="h-6 w-6 text-slate-800" />
          </div>
          <span className="text-[14px] font-bold tracking-tight">Nouvel Audit</span>
        </Card>
      </button>

      <button className="text-left w-full h-full">
        <Card className="h-full bg-slate-100 hover:bg-slate-200 text-slate-700 border-none p-6 flex flex-col items-center justify-center gap-3 cursor-pointer transition-all duration-300 hover:-translate-y-0.5">
          <div className="p-3 bg-white rounded-2xl shadow-sm border border-slate-50">
            <HelpCircle className="h-6 w-6 text-slate-600" />
          </div>
          <span className="text-[14px] font-bold tracking-tight">Assistance</span>
        </Card>
      </button>

      <button className="text-left w-full h-full">
        <Card className="h-full bg-slate-100 hover:bg-slate-200 text-slate-700 border-none p-6 flex flex-col items-center justify-center gap-3 cursor-pointer transition-all duration-300 hover:-translate-y-0.5">
          <div className="p-3 bg-white rounded-2xl shadow-sm border border-slate-50">
            <Settings className="h-6 w-6 text-slate-600" />
          </div>
          <span className="text-[14px] font-bold tracking-tight">Paramètres</span>
        </Card>
      </button>
    </div>
  );
}
