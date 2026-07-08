'use client';

import React from 'react';
import { Card } from '@gestd/ui';

interface Representative {
  name: string;
  region: string;
  visits: number;
  kpi: number;
  avatarUrl?: string;
}

const representatives: Representative[] = [
  { name: 'Sarah Lemoine',   region: 'Région : Nord-Est',   visits: 248, kpi: 98, avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&h=80&fit=crop' },
  { name: 'Marc Chen',       region: 'Région : Pacifique',  visits: 231, kpi: 96, avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop' },
  { name: 'Élise Rodriguez', region: 'Région : Centre',     visits: 219, kpi: 95, avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=80&h=80&fit=crop' },
  { name: 'David Meunier',   region: 'Région : Sud-Est',    visits: 212, kpi: 94, avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&h=80&fit=crop' },
  { name: 'Laure Blanc',     region: 'Région : Sud-Ouest',  visits: 205, kpi: 92 },
];

export default function TopReps() {
  return (
    <Card className="bg-white border border-slate-100 p-6 flex flex-col justify-between h-full hover:shadow-xl hover:shadow-slate-100/50 transition-all duration-300">
      <div>
        <h3 className="text-[16px] font-bold text-slate-800 tracking-tight mb-5">
          Meilleurs Délégués
        </h3>

        <div className="space-y-4">
          {representatives.map((rep) => (
            <div key={rep.name} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full overflow-hidden border border-slate-100 bg-slate-100 flex items-center justify-center shrink-0">
                  {rep.avatarUrl ? (
                    <img src={rep.avatarUrl} alt={rep.name} className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-[12px] font-extrabold text-slate-500 uppercase">
                      {rep.name.split(' ').map((n) => n[0]).join('')}
                    </span>
                  )}
                </div>
                <div>
                  <span className="block text-[13px] font-extrabold text-slate-800 leading-tight">{rep.name}</span>
                  <span className="block text-[11px] font-medium text-slate-400 mt-0.5">{rep.region}</span>
                </div>
              </div>
              <div className="text-right">
                <span className="block text-[13px] font-extrabold text-slate-800 leading-tight">{rep.visits} visites</span>
                <span className="block text-[10px] font-bold text-slate-400 mt-0.5">{rep.kpi}% KPI</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-slate-50 pt-4 mt-6 text-center">
        <button className="text-[13px] font-bold text-blue-600 hover:text-blue-700 transition-colors">
          Voir le classement complet
        </button>
      </div>
    </Card>
  );
}
