'use client';

import React from 'react';
import { Card } from '@gestd/ui';
import { Package, ClipboardCheck, MapPin } from 'lucide-react';

interface ActivityItem {
  id: string;
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
  content: React.ReactNode;
  time: string;
  meta: string;
}

const activities: ActivityItem[] = [
  {
    id: '1',
    icon: <Package className="h-4.5 w-4.5" />,
    iconBg: 'bg-indigo-50',
    iconColor: 'text-indigo-600',
    content: (
      <>
        Mise à jour des stocks : 200 unités de <span className="font-bold">&quot;Gluco-X Strips&quot;</span> ajoutées par{' '}
        <span className="font-bold text-blue-600 cursor-pointer hover:underline">Marc Chen</span>.
      </>
    ),
    time: 'Il y a 2 minutes',
    meta: 'Entrepôt A',
  },
  {
    id: '2',
    icon: <ClipboardCheck className="h-4.5 w-4.5" />,
    iconBg: 'bg-emerald-50',
    iconColor: 'text-emerald-600',
    content: (
      <>
        Audit terminé : L&apos;inspection du <span className="font-bold">Laboratoire St. Jude</span> a été validée avec
        zéro non-conformité.
      </>
    ),
    time: 'Il y a 45 minutes',
    meta: 'Auditeur : Sarah Lemoine',
  },
  {
    id: '3',
    icon: <MapPin className="h-4.5 w-4.5" />,
    iconBg: 'bg-blue-50',
    iconColor: 'text-blue-600',
    content: (
      <>
        Pointage : <span className="font-bold">Élise Rodriguez</span> est arrivée à la clinique{' '}
        <span className="font-bold text-slate-800">&quot;Healthy Hearts Clinic&quot;</span>.
      </>
    ),
    time: 'Il y a 1 heure',
    meta: 'Localisation suivie',
  },
];

export default function RecentActivity() {
  return (
    <Card className="bg-white border border-slate-100 p-6 hover:shadow-xl hover:shadow-slate-100/50 transition-all duration-300">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-[16px] font-bold text-slate-800 tracking-tight">Activité récente</h3>
        <button className="text-[13px] font-bold text-blue-600 hover:text-blue-700 transition-colors">
          Filtrer
        </button>
      </div>

      <div className="relative border-l border-slate-100 pl-6 ml-3 space-y-6">
        {activities.map((activity) => (
          <div key={activity.id} className="relative">
            <span className={`absolute -left-9.5 top-0.5 flex h-7 w-7 items-center justify-center rounded-full border border-white shadow-sm ring-4 ring-white ${activity.iconBg} ${activity.iconColor}`}>
              {activity.icon}
            </span>
            <div className="space-y-1">
              <p className="text-[13px] text-slate-600 leading-normal">{activity.content}</p>
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                <span>{activity.time}</span>
                <span>•</span>
                <span>{activity.meta}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
