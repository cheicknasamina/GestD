'use client';

import React from 'react';
import { Card } from '@gestd/ui';
import { CalendarCheck, Gauge, ClipboardList } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: string;
  change: string;
  isPositive: boolean;
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
  sparklineColor: string;
  sparklinePath: string;
  sparklineFillPath: string;
}

const KPICard = ({
  title,
  value,
  change,
  isPositive,
  icon,
  iconBg,
  iconColor,
  sparklineColor,
  sparklinePath,
  sparklineFillPath,
}: KPICardProps) => {
  return (
    <Card className="p-6 bg-white border border-slate-100 hover:shadow-xl hover:shadow-slate-100/50 transition-all duration-300 relative overflow-hidden flex flex-col justify-between h-48">
      <div>
        {/* Top bar with icon and change badge */}
        <div className="flex items-center justify-between">
          <div className={`p-3 rounded-2xl ${iconBg} ${iconColor} flex items-center justify-center`}>
            {icon}
          </div>
          <span
            className={`text-[12px] font-bold px-2.5 py-1 rounded-full ${
              isPositive
                ? 'bg-emerald-50 text-emerald-600'
                : 'bg-rose-50 text-rose-600'
            }`}
          >
            {isPositive ? `+${change}` : change}
          </span>
        </div>

        {/* Title and Value */}
        <div className="mt-4">
          <span className="text-[13px] font-bold text-slate-400 block tracking-wide">
            {title}
          </span>
          <span className="text-3xl font-extrabold text-slate-800 tracking-tight block mt-1">
            {value}
          </span>
        </div>
      </div>

      {/* Sparkline chart at the bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-14 w-full">
        <svg
          className="w-full h-full"
          viewBox="0 0 300 60"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id={`grad-${title.replace(/\s+/g, '-')}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={sparklineColor} stopOpacity="0.15" />
              <stop offset="100%" stopColor={sparklineColor} stopOpacity="0.0" />
            </linearGradient>
          </defs>
          <path d={sparklineFillPath} fill={`url(#grad-${title.replace(/\s+/g, '-')})`} />
          <path
            d={sparklinePath}
            fill="none"
            stroke={sparklineColor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </Card>
  );
};

export default function KPIOverview() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <KPICard
        title="Total des Visites Réalisées"
        value="1,482"
        change="12.5%"
        isPositive={true}
        icon={<CalendarCheck className="h-6 w-6" />}
        iconBg="bg-indigo-50"
        iconColor="text-indigo-600"
        sparklineColor="#3b82f6"
        sparklinePath="M 0 50 Q 30 45 60 48 T 120 35 T 180 40 T 240 25 T 300 15"
        sparklineFillPath="M 0 50 Q 30 45 60 48 T 120 35 T 180 40 T 240 25 T 300 15 L 300 60 L 0 60 Z"
      />
      <KPICard
        title="Indice de Performance Délégués"
        value="94.8%"
        change="4.2%"
        isPositive={true}
        icon={<Gauge className="h-6 w-6" />}
        iconBg="bg-emerald-50"
        iconColor="text-emerald-600"
        sparklineColor="#10b981"
        sparklinePath="M 0 45 Q 35 48 70 40 T 140 38 T 210 25 T 280 20 T 300 18"
        sparklineFillPath="M 0 45 Q 35 48 70 40 T 140 38 T 210 25 T 280 20 T 300 18 L 300 60 L 0 60 Z"
      />
      <KPICard
        title="Audits de Laboratoire Actifs"
        value="28"
        change="-2.1%"
        isPositive={false}
        icon={<ClipboardList className="h-6 w-6" />}
        iconBg="bg-blue-50"
        iconColor="text-blue-600"
        sparklineColor="#ef4444"
        sparklinePath="M 0 25 Q 35 30 70 20 T 140 35 T 210 28 T 280 42 T 300 38"
        sparklineFillPath="M 0 25 Q 35 30 70 20 T 140 35 T 210 28 T 280 42 T 300 38 L 300 60 L 0 60 Z"
      />
    </div>
  );
}
