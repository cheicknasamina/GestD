'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@gestd/ui';
import { apiClient } from '@gestd/utils';
import {
  FileText,
  ClipboardCheck,
  Clock,
  XCircle,
  TrendingUp,
  Users,
  MapPin,
  ChevronRight,
  AlertCircle,
  CheckCircle2,
  RefreshCw
} from 'lucide-react';
import NavigationLayout from '@/components/layout/NavigationLayout';

/* ─── Types ─── */
type ReportStatus = 'PENDING' | 'VALIDATED' | 'REJECTED' | 'DRAFT';

interface ContactSummary {
  name: string;
  specialty: string;
  feedback: 'INTERESTED' | 'NEUTRAL' | 'NOT_INTERESTED';
}

interface LocalReport {
  id: string;
  visitId: string;
  title: string;
  centerName: string;
  date: string;
  type: 'VISIT_SUMMARY' | 'ROUTE_COMPLIANCE' | 'INVENTORY_AUDIT';
  status: ReportStatus;
  contacts: ContactSummary[];
  globalNotes: string;
  hasGps: boolean;
}

/* ─── Mock seed data ─── */
const MOCK_REPORTS: LocalReport[] = [
  {
    id: 'mock-r1',
    visitId: 'mock-visit-1',
    title: 'Rapport — Centre Médical AYA',
    centerName: 'Centre Médical AYA',
    date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    type: 'VISIT_SUMMARY',
    status: 'VALIDATED',
    contacts: [
      { name: 'Dr. Koné Ibrahim', specialty: 'Cardiologue', feedback: 'INTERESTED' },
      { name: 'Dr. Camara Fatou', specialty: 'Pneumologue', feedback: 'NEUTRAL' },
    ],
    globalNotes: 'Bonne réception. Suivi prévu dans 2 semaines.',
    hasGps: true
  },
  {
    id: 'mock-r2',
    visitId: 'mock-visit-2',
    title: 'Rapport — Clinique Mère-Enfant',
    centerName: 'Clinique Mère-Enfant',
    date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    type: 'VISIT_SUMMARY',
    status: 'PENDING',
    contacts: [
      { name: 'Dr. Touré Aminata', specialty: 'Pédiatre', feedback: 'INTERESTED' },
    ],
    globalNotes: '',
    hasGps: false
  },
  {
    id: 'mock-r3',
    visitId: 'mock-visit-3',
    title: 'Rapport — Central Pharma Hub',
    centerName: 'Central Pharma Hub',
    date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    type: 'VISIT_SUMMARY',
    status: 'REJECTED',
    contacts: [
      { name: 'Pharmacien Diallo', specialty: 'Pharmacien chef', feedback: 'NOT_INTERESTED' },
    ],
    globalNotes: 'Contact peu disponible.',
    hasGps: true
  },
  {
    id: 'mock-r4',
    visitId: 'mock-visit-4',
    title: 'Audit Stock — Lot APR-150',
    centerName: 'Entrepôt Central',
    date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    type: 'INVENTORY_AUDIT',
    status: 'VALIDATED',
    contacts: [],
    globalNotes: 'Inventaire conforme.',
    hasGps: true
  }
];

/* ─── Helpers ─── */
type TabKey = 'ALL' | ReportStatus;

const TABS: { key: TabKey; label: string }[] = [
  { key: 'ALL', label: 'Tous' },
  { key: 'PENDING', label: 'En attente' },
  { key: 'VALIDATED', label: 'Validés' },
  { key: 'REJECTED', label: 'Rejetés' },
];

function statusConfig(status: ReportStatus) {
  switch (status) {
    case 'VALIDATED': return { label: 'Validé', icon: CheckCircle2, cls: 'bg-emerald-100 text-emerald-700', iconCls: 'text-emerald-500' };
    case 'PENDING': return { label: 'En attente', icon: Clock, cls: 'bg-amber-100 text-amber-700', iconCls: 'text-amber-500' };
    case 'REJECTED': return { label: 'Rejeté', icon: XCircle, cls: 'bg-red-100 text-red-700', iconCls: 'text-red-500' };
    default: return { label: 'Brouillon', icon: AlertCircle, cls: 'bg-slate-100 text-slate-600', iconCls: 'text-slate-400' };
  }
}

function feedbackDot(fb: ContactSummary['feedback']) {
  if (fb === 'INTERESTED') return 'bg-emerald-400';
  if (fb === 'NOT_INTERESTED') return 'bg-red-400';
  return 'bg-slate-300';
}

function typeLabel(type: LocalReport['type']) {
  if (type === 'VISIT_SUMMARY') return 'Rapport de visite';
  if (type === 'ROUTE_COMPLIANCE') return 'Conformité trajet';
  return 'Audit stock';
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
}

/* ─── Component ─── */
export default function ReportsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabKey>('ALL');
  const [reports, setReports] = useState<LocalReport[]>([]);
  const [loading, setLoading] = useState(true);

  const loadReports = () => {
    setLoading(true);
    try {
      const merged = [...MOCK_REPORTS];

      // Load from localStorage
      if (typeof window !== 'undefined') {
        const localStr = localStorage.getItem('gestd_local_reports');
        if (localStr) {
          const local: LocalReport[] = JSON.parse(localStr);
          local.forEach(lr => {
            if (!merged.some(r => r.id === lr.id)) merged.unshift(lr);
          });
        }
      }

      // Try API (non-blocking)
      apiClient.get<LocalReport[]>('/reports').then(data => {
        if (data && data.length > 0) {
          data.forEach(r => {
            if (!merged.some(m => m.id === r.id)) merged.push(r);
          });
          setReports([...merged]);
        }
      }).catch(() => { /* silent: API may not exist yet */ });

      setReports(merged);
    } catch {
      setReports(MOCK_REPORTS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadReports(); }, []);

  const filtered = activeTab === 'ALL' ? reports : reports.filter(r => r.status === activeTab);

  const counts = {
    ALL: reports.length,
    PENDING: reports.filter(r => r.status === 'PENDING').length,
    VALIDATED: reports.filter(r => r.status === 'VALIDATED').length,
    REJECTED: reports.filter(r => r.status === 'REJECTED').length,
  };

  const interestedTotal = reports.flatMap(r => r.contacts).filter(c => c.feedback === 'INTERESTED').length;
  const contactsTotal = reports.flatMap(r => r.contacts).length;
  const conformityPct = contactsTotal > 0 ? Math.round((interestedTotal / contactsTotal) * 100) : 0;

  return (
    <NavigationLayout>
      {/* Outer wrapper — full width on desktop */}
      <div className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-6 lg:px-10 py-6">

        {/* Page Header */}
        <header className="flex justify-between items-center pb-5 border-b border-slate-100">
          <div>
            <h1 className="text-2xl font-extrabold text-blue-700">Mes Rapports</h1>
            <p className="text-xs text-slate-400 font-medium mt-0.5">{reports.length} rapport{reports.length !== 1 ? 's' : ''} au total</p>
          </div>
          <button type="button" onClick={loadReports}
            className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 border-none bg-transparent cursor-pointer transition-colors">
            <RefreshCw className="h-4 w-4" />
          </button>
        </header>

        {/* ── Desktop: sidebar + main / Mobile: stacked ── */}
        <div className="mt-6 flex flex-col lg:flex-row gap-6 items-start">

          {/* ── LEFT SIDEBAR (sticky on lg) ── */}
          <aside className="w-full lg:w-72 lg:sticky lg:top-6 flex-shrink-0 space-y-4">

            {/* Stats cards */}
            <div className="grid grid-cols-3 lg:grid-cols-1 gap-3">
              <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm flex lg:flex-row lg:items-center lg:justify-between flex-col items-center text-center lg:text-left gap-2">
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Validés</p>
                  <p className="text-3xl font-extrabold text-emerald-600 leading-none mt-0.5">{counts.VALIDATED}</p>
                </div>
                <CheckCircle2 className="h-7 w-7 text-emerald-200 hidden lg:block" />
              </div>
              <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm flex lg:flex-row lg:items-center lg:justify-between flex-col items-center text-center lg:text-left gap-2">
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">En attente</p>
                  <p className="text-3xl font-extrabold text-amber-500 leading-none mt-0.5">{counts.PENDING}</p>
                </div>
                <Clock className="h-7 w-7 text-amber-100 hidden lg:block" />
              </div>
              <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm flex lg:flex-row lg:items-center lg:justify-between flex-col items-center text-center lg:text-left gap-2">
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Rejetés</p>
                  <p className="text-3xl font-extrabold text-red-500 leading-none mt-0.5">{counts.REJECTED}</p>
                </div>
                <XCircle className="h-7 w-7 text-red-100 hidden lg:block" />
              </div>
            </div>

            {/* KPI Card */}
            <Card className="bg-gradient-to-br from-blue-600 to-blue-500 border-none rounded-2xl p-4 text-white shadow-lg shadow-blue-500/20">
              <div className="flex items-center gap-3 mb-3">
                <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-extrabold text-sm leading-tight">Taux d'intérêt</h4>
                  <p className="text-xs text-blue-100">contacts consultés</p>
                </div>
              </div>
              <div className="text-4xl font-extrabold">{conformityPct}%</div>
              <p className="text-xs text-blue-100 mt-1">{interestedTotal} intéressés / {contactsTotal} contacts</p>
              {/* Progress bar */}
              <div className="mt-3 h-1.5 bg-white/20 rounded-full overflow-hidden">
                <div className="h-full bg-white rounded-full transition-all" style={{ width: `${conformityPct}%` }} />
              </div>
            </Card>

            {/* Tabs (vertical on desktop) */}
            <div className="bg-[#E4E8EE]/40 p-1 rounded-2xl flex lg:flex-col gap-1 select-none">
              {TABS.map(tab => (
                <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                  className={`flex-1 lg:flex-none py-2 lg:py-2.5 px-3 text-center lg:text-left text-xs font-bold rounded-xl transition-all cursor-pointer border-none flex items-center lg:justify-between justify-center gap-1 ${
                    activeTab === tab.key ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                  }`}>
                  <span>{tab.label}</span>
                  {counts[tab.key as keyof typeof counts] > 0 && (
                    <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-full ${
                      activeTab === tab.key ? 'bg-blue-100 text-blue-600' : 'bg-slate-200 text-slate-500'
                    }`}>
                      {counts[tab.key as keyof typeof counts]}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </aside>

          {/* ── MAIN CONTENT ── */}
          <main className="flex-1 min-w-0">
            {loading ? (
              <div className="text-center py-16 text-slate-400 text-xs font-semibold">Chargement des rapports...</div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-20 space-y-3">
                <div className="h-14 w-14 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto">
                  <FileText className="h-6 w-6 text-slate-300" />
                </div>
                <p className="text-sm font-bold text-slate-400">
                  {activeTab === 'PENDING' && 'Aucun rapport en attente'}
                  {activeTab === 'VALIDATED' && 'Aucun rapport validé'}
                  {activeTab === 'REJECTED' && 'Aucun rapport rejeté'}
                  {activeTab === 'ALL' && 'Aucun rapport trouvé'}
                </p>
                <p className="text-xs text-slate-300">
                  {activeTab === 'ALL' ? 'Soumettez un rapport de visite pour le voir ici.' : 'Changez de filtre pour voir vos autres rapports.'}
                </p>
              </div>
            ) : (
              /* ── Grid: 1 col mobile / 2 col md+ ── */
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filtered.map(rep => {
                  const sc = statusConfig(rep.status);
                  const StatusIcon = sc.icon;
                  return (
                    <div key={rep.id}
                      className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all cursor-pointer group flex flex-col gap-3"
                      onClick={() => {}}>

                      {/* Card top: icon + title + date */}
                      <div className="flex items-start gap-3">
                        <div className="h-11 w-11 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                          {rep.type === 'VISIT_SUMMARY' && <ClipboardCheck className="h-5 w-5 text-blue-600" />}
                          {rep.type === 'INVENTORY_AUDIT' && <FileText className="h-5 w-5 text-indigo-600" />}
                          {rep.type === 'ROUTE_COMPLIANCE' && <MapPin className="h-5 w-5 text-teal-600" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="font-extrabold text-slate-800 text-sm leading-tight line-clamp-2">{rep.title}</h4>
                            <ChevronRight className="h-4 w-4 text-slate-300 shrink-0 group-hover:text-blue-400 transition-colors mt-0.5" />
                          </div>
                          <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
                            {typeLabel(rep.type)} • {formatDate(rep.date)}
                            {rep.hasGps && <span className="ml-1.5 text-emerald-500">📍 GPS</span>}
                          </p>
                        </div>
                      </div>

                      {/* Badges row */}
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full ${sc.cls}`}>
                          <StatusIcon className={`h-3 w-3 ${sc.iconCls}`} />
                          {sc.label}
                        </span>
                        {rep.contacts.length > 0 && (
                          <span className="flex items-center gap-1 text-[10px] text-slate-500 font-semibold bg-slate-50 px-2.5 py-1 rounded-full border border-slate-100">
                            <Users className="h-3 w-3" />
                            {rep.contacts.length} contact{rep.contacts.length > 1 ? 's' : ''}
                          </span>
                        )}
                      </div>

                      {/* Contacts pills */}
                      {rep.contacts.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {rep.contacts.map((c, i) => (
                            <div key={i} className="flex items-center gap-1 bg-slate-50 border border-slate-100 rounded-full px-2 py-0.5">
                              <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${feedbackDot(c.feedback)}`} />
                              <span className="text-[10px] text-slate-600 font-semibold truncate max-w-[90px]">{c.name}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Status messages */}
                      {rep.status === 'REJECTED' && (
                        <div className="flex items-start gap-1.5 bg-red-50 rounded-xl px-2.5 py-2">
                          <AlertCircle className="h-3 w-3 text-red-500 shrink-0 mt-0.5" />
                          <p className="text-[10px] text-red-600 font-semibold">
                            Rejeté par l'administration — correction requise.
                          </p>
                        </div>
                      )}
                      {rep.status === 'PENDING' && (
                        <div className="flex items-center gap-1.5">
                          <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse shrink-0" />
                          <p className="text-[10px] text-amber-600 font-semibold">En cours de validation</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </main>
        </div>
      </div>
    </NavigationLayout>
  );
}
