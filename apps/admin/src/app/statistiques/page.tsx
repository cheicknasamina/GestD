'use client';

import React, { useState, useMemo } from 'react';
import { Card, Button } from '@gestd/ui';
import { 
  BarChart3, 
  TrendingUp, 
  MapPin, 
  Calendar, 
  Users, 
  CheckCircle2, 
  Package, 
  Download, 
  Award, 
  Sparkles, 
  Clock,
  ArrowUpRight,
  TrendingDown,
  FileSpreadsheet,
  X
} from 'lucide-react';

interface DelegatePerformance {
  name: string;
  region: string;
  visitsCount: number;
  gpsCompliance: number; // percentage
  interestRate: number; // percentage
  samplesCount: number;
  badgesCount: number;
}

const DELEGATES_PERFORMANCE: DelegatePerformance[] = [
  { name: 'Sarah Jenkins', region: 'NE-1', visitsCount: 145, gpsCompliance: 98, interestRate: 82, samplesCount: 1420, badgesCount: 5 },
  { name: 'Michael Chen', region: 'SW-3', visitsCount: 128, gpsCompliance: 96, interestRate: 78, samplesCount: 1150, badgesCount: 4 },
  { name: 'Elena Rodriguez', region: 'MW-1', visitsCount: 110, gpsCompliance: 95, interestRate: 88, samplesCount: 920, badgesCount: 3 },
  { name: 'David Meunier', region: 'SE-2', visitsCount: 135, gpsCompliance: 92, interestRate: 70, samplesCount: 1280, badgesCount: 4 },
  { name: 'Laure Blanc', region: 'SW-1', visitsCount: 95, gpsCompliance: 99, interestRate: 75, samplesCount: 800, badgesCount: 2 },
  { name: 'Marc Dupuis', region: 'NE-2', visitsCount: 104, gpsCompliance: 88, interestRate: 80, samplesCount: 980, badgesCount: 3 },
  { name: 'Sophie Martin', region: 'CE-1', visitsCount: 155, gpsCompliance: 97, interestRate: 85, samplesCount: 1650, badgesCount: 6 },
  { name: 'Jean Dupont', region: 'NW-1', visitsCount: 120, gpsCompliance: 94, interestRate: 72, samplesCount: 1100, badgesCount: 3 }
];

export default function StatistiquesPage() {
  const [timeRange, setTimeRange] = useState<'30days' | 'quarter' | 'year'>('30days');
  const [selectedRegion, setSelectedRegion] = useState('Tous');
  
  // Toast
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const regions = ['Tous', 'NE-1', 'SW-3', 'CE-1', 'MW-1', 'SE-2', 'SW-1', 'NE-2', 'NW-1'];

  // Simulate data variation based on time range
  const multiplier = useMemo(() => {
    if (timeRange === 'quarter') return 3;
    if (timeRange === 'year') return 12;
    return 1;
  }, [timeRange]);

  const kpis = useMemo(() => {
    return {
      totalVisits: Math.round(1432 * multiplier),
      totalVisitsGrowth: '+12.4%',
      completionRate: 88.5,
      completionRateGrowth: '+2.1%',
      gpsCompliance: 95.4,
      gpsComplianceGrowth: '+0.8%',
      samplesDistributed: Math.round(14230 * multiplier),
      samplesDistributedGrowth: '+18.2%'
    };
  }, [multiplier]);

  const filteredPerformance = useMemo(() => {
    return DELEGATES_PERFORMANCE.filter(d => 
      selectedRegion === 'Tous' || d.region === selectedRegion
    ).sort((a, b) => b.visitsCount - a.visitsCount);
  }, [selectedRegion]);

  const handleExport = (format: 'pdf' | 'excel') => {
    setToastMessage(`Génération et téléchargement du rapport statistiques au format ${format.toUpperCase()}...`);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  return (
    <div className="space-y-7 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-blue-700 font-sans flex items-center gap-3">
            <BarChart3 className="h-8 w-8 text-blue-600" />
            Statistiques & KPIs
          </h2>
          <p className="text-slate-400 text-[13px] font-bold uppercase tracking-wider mt-0.5">
            Analyses de performance des délégués et de conformité terrain
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => handleExport('excel')}
            className="flex items-center gap-1.5 border-slate-200 text-slate-700 hover:bg-slate-50"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Export Excel
          </Button>
          <Button 
            variant="primary" 
            size="sm" 
            onClick={() => handleExport('pdf')}
            className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Download className="h-4 w-4" />
            Rapport PDF
          </Button>
        </div>
      </div>

      {/* Control panel / Filters */}
      <Card className="p-4 bg-white border border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-2 bg-[#E4E8EE]/40 p-1.5 rounded-2xl w-full sm:w-auto">
          <button
            onClick={() => setTimeRange('30days')}
            className={`flex-1 sm:flex-none px-4 py-2 text-center text-xs font-bold rounded-xl transition-all cursor-pointer border-none ${
              timeRange === '30days' 
                ? 'bg-blue-600 text-white shadow-sm' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            30 derniers jours
          </button>
          <button
            onClick={() => setTimeRange('quarter')}
            className={`flex-1 sm:flex-none px-4 py-2 text-center text-xs font-bold rounded-xl transition-all cursor-pointer border-none ${
              timeRange === 'quarter' 
                ? 'bg-blue-600 text-white shadow-sm' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Trimestre
          </button>
          <button
            onClick={() => setTimeRange('year')}
            className={`flex-1 sm:flex-none px-4 py-2 text-center text-xs font-bold rounded-xl transition-all cursor-pointer border-none ${
              timeRange === 'year' 
                ? 'bg-blue-600 text-white shadow-sm' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Année
          </button>
        </div>

        <div className="flex items-center gap-2 bg-slate-50 border border-slate-100 rounded-xl px-3.5 py-2.5 w-full sm:w-auto shrink-0 font-bold text-slate-700">
          <MapPin className="h-4 w-4 text-slate-400" />
          <select
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
            className="bg-transparent border-none text-[13px] font-bold text-slate-700 focus:outline-none cursor-pointer w-full"
          >
            {regions.map(reg => (
              <option key={reg} value={reg}>{reg === 'Tous' ? 'Toutes Régions' : `Zone ${reg}`}</option>
            ))}
          </select>
        </div>
      </Card>

      {/* KPIs Cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <Card className="p-5 bg-white border border-slate-100 shadow-sm space-y-3">
          <div className="flex justify-between items-center">
            <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Calendar className="h-5 w-5" />
            </div>
            <span className="flex items-center gap-0.5 text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-lg">
              <ArrowUpRight className="h-3 w-3" />
              {kpis.totalVisitsGrowth}
            </span>
          </div>
          <div>
            <span className="block text-[11px] font-bold text-slate-400 uppercase">Visites effectuées</span>
            <span className="text-2xl font-black text-slate-800 mt-0.5">{kpis.totalVisits.toLocaleString('fr-FR')}</span>
          </div>
        </Card>

        <Card className="p-5 bg-white border border-slate-100 shadow-sm space-y-3">
          <div className="flex justify-between items-center">
            <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-650 flex items-center justify-center">
              <TrendingUp className="h-5 w-5" />
            </div>
            <span className="flex items-center gap-0.5 text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-lg">
              <ArrowUpRight className="h-3 w-3" />
              {kpis.completionRateGrowth}
            </span>
          </div>
          <div>
            <span className="block text-[11px] font-bold text-slate-400 uppercase">Taux de réalisation</span>
            <span className="text-2xl font-black text-slate-800 mt-0.5">{kpis.completionRate}%</span>
          </div>
        </Card>

        <Card className="p-5 bg-white border border-slate-100 shadow-sm space-y-3">
          <div className="flex justify-between items-center">
            <div className="h-10 w-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <MapPin className="h-5 w-5" />
            </div>
            <span className="flex items-center gap-0.5 text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-lg">
              <ArrowUpRight className="h-3 w-3" />
              {kpis.gpsComplianceGrowth}
            </span>
          </div>
          <div>
            <span className="block text-[11px] font-bold text-slate-400 uppercase">Conformité GPS Terrain</span>
            <span className="text-2xl font-black text-slate-800 mt-0.5">{kpis.gpsCompliance}%</span>
          </div>
        </Card>

        <Card className="p-5 bg-white border border-slate-100 shadow-sm space-y-3">
          <div className="flex justify-between items-center">
            <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Package className="h-5 w-5" />
            </div>
            <span className="flex items-center gap-0.5 text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-lg">
              <ArrowUpRight className="h-3 w-3" />
              {kpis.samplesDistributedGrowth}
            </span>
          </div>
          <div>
            <span className="block text-[11px] font-bold text-slate-400 uppercase">Échantillons distribués</span>
            <span className="text-2xl font-black text-slate-800 mt-0.5">{kpis.samplesDistributed.toLocaleString('fr-FR')}</span>
          </div>
        </Card>
      </div>

      {/* Graphical section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Compliance trends (2 cols) */}
        <Card className="lg:col-span-2 p-6 bg-white border border-slate-100 shadow-sm space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-slate-50">
            <div>
              <h4 className="text-[14.5px] font-black text-slate-850">Historique mensuel de Conformité GPS</h4>
              <span className="text-[11px] font-semibold text-slate-400 block mt-0.5">Taux de checkout à l'adresse théorique de l'établissement</span>
            </div>
            <span className="text-xs bg-emerald-50 text-emerald-600 px-2.5 py-1 rounded-xl font-bold flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Objectif 95% atteint
            </span>
          </div>

          <div className="h-64 relative w-full pt-4">
            <svg className="w-full h-full" viewBox="0 0 500 200" preserveAspectRatio="none">
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563eb" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#2563eb" stopOpacity="0.00" />
                </linearGradient>
              </defs>
              {/* Horizontal Grid lines */}
              <line x1="0" y1="20" x2="500" y2="20" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="0" y1="80" x2="500" y2="80" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="0" y1="140" x2="500" y2="140" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="0" y1="200" x2="500" y2="200" stroke="#e2e8f0" strokeWidth="1" />

              {/* Chart line area */}
              <path d="M 0 160 Q 100 120 150 70 T 300 50 T 400 42 T 500 20 L 500 200 L 0 200 Z" fill="url(#areaGrad)" />
              <path d="M 0 160 Q 100 120 150 70 T 300 50 T 400 42 T 500 20" fill="none" stroke="#2563eb" strokeWidth="3" strokeLinecap="round" />

              {/* Data points */}
              <circle cx="150" cy="70" r="4.5" fill="#2563eb" stroke="#ffffff" strokeWidth="1.5" />
              <circle cx="300" cy="50" r="4.5" fill="#2563eb" stroke="#ffffff" strokeWidth="1.5" />
              <circle cx="500" cy="20" r="4.5" fill="#2563eb" stroke="#ffffff" strokeWidth="1.5" />
            </svg>
            <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-[10px] font-bold text-slate-400 select-none pl-1">
              <span>100%</span>
              <span>80%</span>
              <span>60%</span>
              <span>40%</span>
            </div>
          </div>
          <div className="flex justify-between text-[11px] font-bold text-slate-400 select-none px-2 pt-2 border-t border-slate-50">
            <span>Mai</span>
            <span>Juin</span>
            <span>Juillet</span>
            <span>Août</span>
            <span>Septembre</span>
            <span>Octobre (Aujourd'hui)</span>
          </div>
        </Card>

        {/* Doctor interest by Category (1 col) */}
        <Card className="p-6 bg-white border border-slate-100 shadow-sm space-y-4">
          <div className="pb-2 border-b border-slate-50">
            <h4 className="text-[14.5px] font-black text-slate-850">Taux d'intérêt Médecins</h4>
            <span className="text-[11px] font-semibold text-slate-400 block mt-0.5">Pourcentage de retours favorables par gamme</span>
          </div>

          <div className="space-y-4 pt-2">
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700 mb-1.5">
                <span>Cardiovasculaire</span>
                <span>85%</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-650 rounded-full" style={{ width: '85%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700 mb-1.5">
                <span>Oncologie</span>
                <span>72%</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: '72%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700 mb-1.5">
                <span>Neurologie</span>
                <span>64%</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div className="h-full bg-rose-500 rounded-full" style={{ width: '64%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700 mb-1.5">
                <span>Pédiatrie</span>
                <span>78%</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div className="h-full bg-amber-500 rounded-full" style={{ width: '78%' }}></div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Leaderboard Table of Medical Representatives */}
      <Card className="bg-white border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-50 flex items-center justify-between">
          <div>
            <h4 className="text-[15px] font-black text-slate-850">Classement de Performance Délégués</h4>
            <span className="text-[11px] font-semibold text-slate-400 block mt-0.5">Détails de visites, conformité GPS et retours favorables</span>
          </div>
          <span className="text-xs font-bold text-slate-500 flex items-center gap-1.5 bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-xl">
            <Award className="h-4 w-4 text-amber-500" />
            Classement Dynamique
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="px-6 py-4.5 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Délégué</th>
                <th className="px-6 py-4.5 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Zone</th>
                <th className="px-6 py-4.5 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Visites effectuées</th>
                <th className="px-6 py-4.5 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Conformité GPS</th>
                <th className="px-6 py-4.5 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Taux d'intérêt</th>
                <th className="px-6 py-4.5 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Échantillons déposés</th>
                <th className="px-6 py-4.5 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Badges obtenus</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredPerformance.map((rep, idx) => (
                <tr key={rep.name} className="hover:bg-slate-50/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-slate-400">#{idx + 1}</span>
                      <span className="text-[13px] font-black text-slate-800">{rep.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-[12.5px] font-bold text-slate-500">
                    {rep.region}
                  </td>
                  <td className="px-6 py-4 text-[12.5px] font-extrabold text-slate-800">
                    {Math.round(rep.visitsCount * multiplier)}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-[12.5px] font-extrabold ${rep.gpsCompliance >= 95 ? 'text-emerald-600' : 'text-amber-605'}`}>
                      {rep.gpsCompliance}%
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-[12.5px] font-extrabold text-slate-850">
                      {rep.interestRate}%
                    </span>
                  </td>
                  <td className="px-6 py-4 text-[12.5px] font-semibold text-slate-650">
                    {(rep.samplesCount * multiplier).toLocaleString('fr-FR')}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1 text-amber-500 font-extrabold text-[12px]">
                      <Sparkles className="h-3.5 w-3.5 fill-amber-500" />
                      <span>{rep.badgesCount} badges</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Floating Toast Notification */}
      {showToast && (
        <div className="fixed bottom-5 right-5 z-55 bg-slate-900/90 backdrop-blur-xs text-white px-4 py-3 rounded-2xl shadow-xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom-5 duration-300">
          <span className="text-[13px] font-bold">{toastMessage}</span>
          <button 
            onClick={() => setShowToast(false)}
            className="text-slate-400 hover:text-white border-none bg-transparent cursor-pointer flex"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
