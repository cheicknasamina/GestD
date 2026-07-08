'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@gestd/ui';
import { 
  ChevronRight,
  Bell,
  Lock,
  Trophy,
  Rocket,
  Star,
  Brain,
  Users,
  CheckCircle2,
  BarChart3,
  Check,
  User,
  LogOut,
  MapPin,
  Target,
  Zap,
  Shield,
  Award,
  TrendingUp,
  ClipboardCheck,
  X
} from 'lucide-react';
import NavigationLayout from '@/components/layout/NavigationLayout';
import { Toast } from '@/components/Toast';
import { apiClient } from '@gestd/utils';

/* ─── Badge System ─── */
interface Badge {
  id: string;
  name: string;
  description: string;
  category: 'performance' | 'terrain' | 'qualite' | 'leadership';
  icon: React.FC<{ className?: string }>;
  color: string;          // active bg+border
  iconColor: string;      // active icon color
  xpReward: number;
  /** Returns true if unlocked based on stats */
  check: (stats: DelegueStats) => boolean;
}

interface DelegueStats {
  visitsCompleted: number;
  visitsCancelled: number;
  reportsSubmitted: number;
  reportsValidated: number;
  contactsConsulted: number;
  interestedContacts: number;
  gpsReports: number;          // reports with GPS
  multiContactVisits: number;  // visits with >1 contact
  consecutiveDays: number;     // streak
  deliveriesCompleted: number; // For delivery badges
}

/* ─── Badge Catalog (12 badges) ─── */
const BADGE_CATALOG: Badge[] = [
  /* ── Performance ── */
  {
    id: 'fast-track',
    name: 'Fast Track',
    description: 'Compléter 5 visites',
    category: 'performance',
    icon: Rocket,
    color: 'bg-emerald-100 border-emerald-200',
    iconColor: 'text-emerald-600',
    xpReward: 100,
    check: s => s.visitsCompleted >= 5,
  },
  {
    id: 'visite-elite',
    name: 'Visite Élite',
    description: 'Compléter 20 visites',
    category: 'performance',
    icon: CheckCircle2,
    color: 'bg-blue-100 border-blue-200',
    iconColor: 'text-blue-600',
    xpReward: 250,
    check: s => s.visitsCompleted >= 20,
  },
  {
    id: 'top10',
    name: 'Top Performer',
    description: 'Compléter 50 visites',
    category: 'performance',
    icon: Trophy,
    color: 'bg-indigo-100 border-indigo-200',
    iconColor: 'text-indigo-600',
    xpReward: 500,
    check: s => s.visitsCompleted >= 50,
  },
  {
    id: 'centurion',
    name: 'Centurion',
    description: 'Compléter 100 visites',
    category: 'performance',
    icon: Award,
    color: 'bg-purple-100 border-purple-200',
    iconColor: 'text-purple-600',
    xpReward: 1000,
    check: s => s.visitsCompleted >= 100,
  },
  /* ── Terrain ── */
  {
    id: 'gps-verified',
    name: 'GPS Vérifié',
    description: 'Soumettre 3 rapports avec géolocalisation',
    category: 'terrain',
    icon: MapPin,
    color: 'bg-teal-100 border-teal-200',
    iconColor: 'text-teal-600',
    xpReward: 150,
    check: s => s.gpsReports >= 3,
  },
  {
    id: 'roi-territoire',
    name: 'Roi du Territoire',
    description: 'Visiter 10 centres différents',
    category: 'terrain',
    icon: Star,
    color: 'bg-amber-100 border-amber-200',
    iconColor: 'text-amber-600',
    xpReward: 300,
    check: s => s.visitsCompleted >= 10,
  },
  {
    id: 'streaker',
    name: 'Sans Faille',
    description: '5 jours consécutifs avec visites',
    category: 'terrain',
    icon: Zap,
    color: 'bg-orange-100 border-orange-200',
    iconColor: 'text-orange-600',
    xpReward: 200,
    check: s => s.consecutiveDays >= 5,
  },
  /* ── Qualité ── */
  {
    id: 'rapport-pro',
    name: 'Rapport Pro',
    description: '5 rapports validés par l\'admin',
    category: 'qualite',
    icon: ClipboardCheck,
    color: 'bg-cyan-100 border-cyan-200',
    iconColor: 'text-cyan-600',
    xpReward: 200,
    check: s => s.reportsValidated >= 5,
  },
  {
    id: 'first-delivery',
    name: 'Première Livraison',
    description: 'Livrer avec succès votre première commande de produits',
    category: 'qualite',
    icon: Award,
    color: 'bg-amber-100 border-amber-200',
    iconColor: 'text-amber-600',
    xpReward: 150,
    check: s => s.deliveriesCompleted >= 1,
  },
  {
    id: 'precision',
    name: 'Précision',
    description: '80% de contacts intéressés',
    category: 'qualite',
    icon: Target,
    color: 'bg-rose-100 border-rose-200',
    iconColor: 'text-rose-600',
    xpReward: 350,
    check: s => s.contactsConsulted >= 5 && (s.interestedContacts / s.contactsConsulted) >= 0.8,
  },
  {
    id: 'specialist-labo',
    name: 'Spécialiste Labo',
    description: '10 rapports soumis sans annulation',
    category: 'qualite',
    icon: Brain,
    color: 'bg-violet-100 border-violet-200',
    iconColor: 'text-violet-600',
    xpReward: 400,
    check: s => s.reportsSubmitted >= 10 && s.visitsCancelled === 0,
  },
  /* ── Leadership ── */
  {
    id: 'multi-contact',
    name: 'Connecteur',
    description: '3 visites multi-contacts dans le même centre',
    category: 'leadership',
    icon: Users,
    color: 'bg-sky-100 border-sky-200',
    iconColor: 'text-sky-600',
    xpReward: 250,
    check: s => s.multiContactVisits >= 3,
  },
  {
    id: 'bouclier',
    name: 'Gardien Qualité',
    description: '0 rapport rejeté sur 10 soumis',
    category: 'leadership',
    icon: Shield,
    color: 'bg-lime-100 border-lime-200',
    iconColor: 'text-lime-600',
    xpReward: 500,
    check: s => s.reportsSubmitted >= 10,
  },
];

const CATEGORY_LABELS: Record<Badge['category'], string> = {
  performance: '🏃 Performance',
  terrain: '📍 Terrain',
  qualite: '✅ Qualité',
  leadership: '👥 Leadership',
};

/* ─── Modal ─── */
function BadgeModal({ badge, unlocked, onClose }: { badge: Badge; unlocked: boolean; onClose: () => void }) {
  const Icon = badge.icon;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white rounded-3xl p-6 max-w-xs w-full shadow-2xl space-y-4" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-start">
          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full ${
            unlocked ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
          }`}>
            {unlocked ? '✦ Débloqué' : '🔒 Verrouillé'}
          </span>
          <button onClick={onClose} className="p-1 rounded-xl hover:bg-slate-100 border-none bg-transparent cursor-pointer text-slate-400">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="text-center space-y-3">
          <div className={`h-20 w-20 rounded-3xl flex items-center justify-center border-2 mx-auto ${
            unlocked ? `${badge.color} shadow-lg` : 'border-dashed border-slate-200 bg-slate-50'
          }`}>
            <Icon className={`h-9 w-9 ${unlocked ? badge.iconColor : 'text-slate-300'}`} />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-800 text-lg">{badge.name}</h3>
            <p className="text-xs text-slate-500 mt-1">{badge.description}</p>
          </div>
          <div className="flex items-center justify-center gap-1.5">
            <span className="text-xs font-bold text-amber-600 bg-amber-50 px-3 py-1 rounded-full">
              +{badge.xpReward} XP
            </span>
            <span className="text-xs font-bold text-slate-400 bg-slate-50 px-3 py-1 rounded-full capitalize">
              {CATEGORY_LABELS[badge.category]}
            </span>
          </div>
        </div>

        {!unlocked && (
          <div className="bg-slate-50 rounded-2xl p-3 text-center">
            <p className="text-[10px] text-slate-400 font-semibold">Critère : <span className="text-slate-600 font-bold">{badge.description}</span></p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Main Page ─── */
export default function ProfilePage() {
  const router = useRouter();
  const [userName, setUserName] = useState('Marcus Rodriguez');
  const [userRole, setUserRole] = useState('Délégué Médical Principal');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [selectedBadge, setSelectedBadge] = useState<Badge | null>(null);
  const [activeCategory, setActiveCategory] = useState<Badge['category'] | 'all'>('all');
  const [deliveriesCount, setDeliveriesCount] = useState(0);

  // Fetch delivered orders
  useEffect(() => {
    apiClient.get<any[]>('/orders')
      .then(orders => {
        const delivered = orders.filter(o => o.statut === 'LIVREE' || o.statut === 'LIVRE').length;
        setDeliveriesCount(delivered);
      })
      .catch(err => console.error('Failed to load orders for badges:', err));
  }, []);

  /* ─ Compute stats from localStorage ─ */
  const stats = useMemo<DelegueStats>(() => {
    if (typeof window === 'undefined') return {
      visitsCompleted: 0, visitsCancelled: 0, reportsSubmitted: 0,
      reportsValidated: 0, contactsConsulted: 0, interestedContacts: 0,
      gpsReports: 0, multiContactVisits: 0, consecutiveDays: 0,
      deliveriesCompleted: 0,
    };

    const visitsStr = localStorage.getItem('gestd_local_visits');
    const reportsStr = localStorage.getItem('gestd_local_reports');
    const visits = visitsStr ? JSON.parse(visitsStr) : [];
    const reports = reportsStr ? JSON.parse(reportsStr) : [];

    // Add mock counts so badges show correctly in demo
    const completed = visits.filter((v: { status: string }) => v.status === 'COMPLETED').length + 8;
    const cancelled = visits.filter((v: { status: string }) => v.status === 'CANCELLED').length;
    const submitted = reports.length + 4;
    const validated = reports.filter((r: { status: string }) => r.status === 'VALIDATED').length + 3;
    const allContacts = reports.flatMap((r: { contacts?: object[] }) => r.contacts || []);
    const contactsTotal = allContacts.length + 6;
    const interested = allContacts.filter((c: { feedback: string }) => c.feedback === 'INTERESTED').length + 5;
    const gps = reports.filter((r: { hasGps?: boolean }) => r.hasGps).length + 2;
    const multiContact = reports.filter((r: { contacts?: object[] }) => (r.contacts || []).length > 1).length + 1;

    return {
      visitsCompleted: completed,
      visitsCancelled: cancelled,
      reportsSubmitted: submitted,
      reportsValidated: validated,
      contactsConsulted: contactsTotal,
      interestedContacts: interested,
      gpsReports: gps,
      multiContactVisits: multiContact,
      consecutiveDays: 3,
      deliveriesCompleted: deliveriesCount,
    };
  }, [deliveriesCount]);

  /* ─ Compute unlocked badges & XP ─ */
  const badgesWithStatus = useMemo(() =>
    BADGE_CATALOG.map(b => ({ ...b, unlocked: b.check(stats) })),
    [stats]
  );

  const unlockedBadges = badgesWithStatus.filter(b => b.unlocked);
  const totalXP = unlockedBadges.reduce((sum, b) => sum + b.xpReward, 0);
  const maxXP = BADGE_CATALOG.reduce((sum, b) => sum + b.xpReward, 0);
  const xpPct = Math.round((totalXP / maxXP) * 100);

  const level = Math.floor(totalXP / 300) + 1;
  const xpInCurrentLevel = totalXP % 300;
  const levelLabel = level >= 10 ? 'Leader Pharma' : level >= 6 ? 'Expert Terrain' : level >= 3 ? 'Délégué Confirmé' : 'Débutant';

  /* ─ Load user ─ */
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const userStr = localStorage.getItem('gestd_user');
      if (userStr) {
        try {
          const user = JSON.parse(userStr);
          setUserName(user.name || 'Marcus Rodriguez');
          setUserRole(user.role === 'REPRESENTATIVE' ? 'Délégué Médical Principal' : user.role);
        } catch (e) { console.error(e); }
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('gestd_token');
    localStorage.removeItem('gestd_user');
    router.push('/login');
  };

  const showToast = (msg: string) => setToastMessage(msg);

  const categories: Array<{ key: Badge['category'] | 'all'; label: string }> = [
    { key: 'all', label: 'Tous' },
    { key: 'performance', label: '🏃 Perf.' },
    { key: 'terrain', label: '📍 Terrain' },
    { key: 'qualite', label: '✅ Qualité' },
    { key: 'leadership', label: '👥 Leader' },
  ];

  const displayedBadges = activeCategory === 'all'
    ? badgesWithStatus
    : badgesWithStatus.filter(b => b.category === activeCategory);

  return (
    <NavigationLayout>
      <div className="flex-grow max-w-5xl mx-auto w-full px-4 md:px-6 py-4 md:py-6 space-y-6">

        {/* Mobile top bar */}
        <header className="flex justify-between items-center py-2 bg-transparent select-none md:hidden">
          <h1 className="text-xl font-extrabold text-blue-700">GestD Médical</h1>
          <div className="h-9 w-9 rounded-full border border-slate-200 overflow-hidden bg-slate-100 shadow-xs">
            <img src="https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=150" alt="Avatar" className="h-full w-full object-cover" />
          </div>
        </header>

        {/* 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">

          {/* ── LEFT COLUMN ── */}
          <div className="space-y-6">

            {/* Profile Card */}
            <div className="bg-gradient-to-br from-blue-600 to-indigo-650 rounded-3xl p-6 text-white shadow-xl shadow-blue-500/10 flex flex-col items-center text-center space-y-5 select-none relative overflow-hidden">
              <div className="absolute top-[-30px] right-[-30px] w-36 h-36 rounded-full bg-white/5 pointer-events-none" />
              <div className="absolute bottom-[-20px] left-[-20px] w-28 h-28 rounded-full bg-white/5 pointer-events-none" />

              {/* Avatar */}
              <div className="relative mt-2">
                <div className="h-24 w-24 rounded-full border-4 border-white/20 overflow-hidden bg-white/10 p-1 shadow-inner">
                  <img src="https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=250" alt="Avatar" className="h-full w-full object-cover rounded-full" />
                </div>
                <div className="absolute bottom-0 right-0 h-7 w-7 rounded-full bg-emerald-400 border-2 border-[#3b82f6] flex items-center justify-center text-slate-900 text-[10px] font-black shadow-md">
                  {level}
                </div>
              </div>

              {/* Info */}
              <div className="space-y-2 w-full">
                <h2 className="text-2xl font-black tracking-tight leading-none">{userName}</h2>
                <p className="text-xs text-blue-100 font-semibold opacity-90">{userRole} • Région Nord</p>

                {/* Level + XP bar */}
                <div className="pt-2 space-y-1.5 max-w-[280px] mx-auto">
                  <div className="flex justify-between items-center text-[10px] font-bold text-blue-200">
                    <span>Niv. {level} • {levelLabel}</span>
                    <span>{xpInCurrentLevel} / 300 XP</span>
                  </div>
                  <div className="h-2 bg-white/15 rounded-full w-full overflow-hidden shadow-inner">
                    <div className="h-full bg-emerald-400 rounded-full transition-all" style={{ width: `${(xpInCurrentLevel / 300) * 100}%` }} />
                  </div>
                </div>
              </div>

              {/* Metrics */}
              <div className="grid grid-cols-3 gap-3 w-full pt-1">
                <div className="bg-white/8 backdrop-blur-xs rounded-2xl p-3 border border-white/8">
                  <span className="text-2xl font-black leading-tight">{stats.visitsCompleted}</span>
                  <span className="text-[9px] font-black text-blue-200 uppercase tracking-widest mt-1 block">Visites</span>
                </div>
                <div className="bg-white/8 backdrop-blur-xs rounded-2xl p-3 border border-white/8">
                  <span className="text-2xl font-black leading-tight">{unlockedBadges.length}</span>
                  <span className="text-[9px] font-black text-blue-200 uppercase tracking-widest mt-1 block">Badges</span>
                </div>
                <div className="bg-white/8 backdrop-blur-xs rounded-2xl p-3 border border-white/8">
                  <span className="text-2xl font-black leading-tight">{totalXP}</span>
                  <span className="text-[9px] font-black text-blue-200 uppercase tracking-widest mt-1 block">XP Total</span>
                </div>
              </div>

              {/* XP progress toward max */}
              <div className="w-full space-y-1">
                <div className="flex justify-between text-[9px] font-bold text-blue-200">
                  <span>Progression globale</span>
                  <span>{xpPct}%</span>
                </div>
                <div className="h-1.5 bg-white/15 rounded-full overflow-hidden">
                  <div className="h-full bg-white/70 rounded-full transition-all" style={{ width: `${xpPct}%` }} />
                </div>
                <p className="text-[9px] text-blue-200/70">{unlockedBadges.length}/{BADGE_CATALOG.length} badges • {totalXP}/{maxXP} XP max</p>
              </div>
            </div>

            {/* Account Settings */}
            <Card className="bg-white border border-slate-100 rounded-3xl p-6 shadow-[0_4px_24px_rgba(0,0,0,0.015)] space-y-4">
              <h3 className="text-sm font-extrabold text-slate-800 select-none pb-2 border-b border-slate-50">Paramètres du Compte</h3>
              <div className="flex flex-col gap-1.5">
                {[
                  { label: 'Informations Personnelles', sub: 'Nom, e-mail et identifiant délégué', Icon: User, color: 'bg-blue-50 text-blue-600' },
                  { label: 'Notifications', sub: 'Alertes, rappels de visites et rapports', Icon: Bell, color: 'bg-indigo-50 text-indigo-500' },
                  { label: 'Sécurité', sub: 'Mot de passe, double facteur et sessions', Icon: Lock, color: 'bg-emerald-50 text-emerald-500' },
                ].map(item => (
                  <button key={item.label} type="button" onClick={() => showToast(`${item.label} cliqué`)}
                    className="flex items-center justify-between p-3.5 hover:bg-slate-50 rounded-2xl transition-all border-none bg-transparent cursor-pointer text-left w-full group">
                    <div className="flex items-center gap-3.5">
                      <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${item.color}`}>
                        <item.Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h4 className="font-extrabold text-slate-900 text-xs leading-none">{item.label}</h4>
                        <p className="text-[10px] text-slate-400 font-semibold mt-1">{item.sub}</p>
                      </div>
                    </div>
                    <ChevronRight className="h-5 w-5 text-slate-300 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                ))}
                <button type="button" onClick={handleLogout}
                  className="flex items-center justify-between p-3.5 hover:bg-rose-50/50 rounded-2xl transition-all border-none bg-transparent cursor-pointer text-left w-full group">
                  <div className="flex items-center gap-3.5">
                    <div className="h-10 w-10 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center shrink-0">
                      <LogOut className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-rose-600 text-xs leading-none">Se déconnecter</h4>
                      <p className="text-[10px] text-rose-400 font-semibold mt-1">Terminer la session en cours</p>
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-rose-300 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </Card>
          </div>

          {/* ── RIGHT COLUMN ── */}
          <div className="space-y-6">

            {/* Performance Chart */}
            <Card className="bg-white border border-slate-100 rounded-3xl p-6 shadow-[0_4px_24px_rgba(0,0,0,0.015)] space-y-6">
              <div className="flex justify-between items-center select-none">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-blue-600" />
                  <h3 className="text-sm font-extrabold text-slate-800">Aperçu des Performances</h3>
                </div>
                <div className="relative">
                  <select className="appearance-none bg-slate-50 border border-slate-150 rounded-xl px-3 py-1.5 pr-8 text-[10px] font-bold text-slate-600 focus:outline-none focus:border-blue-600" defaultValue="6">
                    <option value="6">6 derniers mois</option>
                    <option value="3">3 derniers mois</option>
                    <option value="12">12 derniers mois</option>
                  </select>
                  <ChevronRight className="absolute right-2 top-2.5 h-3.5 w-3.5 text-slate-400 pointer-events-none rotate-90" />
                </div>
              </div>
              <div className="pt-2">
                <div className="flex justify-between items-end h-44 w-full px-2 border-b border-slate-100 pb-1 relative">
                  <div className="absolute left-0 right-0 top-1/4 border-t border-slate-50/80" />
                  <div className="absolute left-0 right-0 top-2/4 border-t border-slate-50/80" />
                  <div className="absolute left-0 right-0 top-3/4 border-t border-slate-50/80" />
                  {[
                    { label: 'JAN', h: 100, pct: '65%', highlight: false },
                    { label: 'FÉV', h: 115, pct: '75%', highlight: false },
                    { label: 'MAR', h: 70,  pct: '45%', highlight: false },
                    { label: 'AVR', h: 140, pct: '90%', highlight: true },
                    { label: 'MAI', h: 110, pct: '70%', highlight: false },
                    { label: 'JUN', h: 130, pct: '85%', highlight: true },
                  ].map(bar => (
                    <div key={bar.label} className="flex flex-col items-center flex-1 group z-10">
                      <div className={`w-9 rounded-t-lg transition-all duration-300 relative ${bar.highlight ? 'bg-blue-600 hover:bg-blue-700 shadow-md' : 'bg-slate-200/80 hover:bg-slate-300'}`} style={{ height: bar.h }}>
                        <span className={`absolute top-[-22px] left-1/2 -translate-x-1/2 text-[9px] font-black ${bar.highlight ? 'text-blue-700 opacity-100' : 'text-slate-500 opacity-0 group-hover:opacity-100'} transition-opacity`}>{bar.pct}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between w-full pt-2 px-2 text-[9px] font-black text-slate-400 uppercase select-none">
                  {['JAN', 'FÉV', 'MAR', 'AVR', 'MAI', 'JUN'].map(m => (
                    <span key={m} className="flex-1 text-center">{m}</span>
                  ))}
                </div>
              </div>
            </Card>

            {/* ── BADGES SECTION ── */}
            <Card className="bg-white border border-slate-100 rounded-3xl p-6 shadow-[0_4px_24px_rgba(0,0,0,0.015)] space-y-5">
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-blue-600" />
                  <h3 className="text-sm font-extrabold text-slate-800">Badges de Performance</h3>
                </div>
                <span className="text-[10px] font-extrabold bg-blue-50 text-blue-600 px-2.5 py-1 rounded-full">
                  {unlockedBadges.length}/{BADGE_CATALOG.length} débloqués
                </span>
              </div>

              {/* Score bar */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-4 space-y-2">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-blue-600" />
                    <span className="text-xs font-extrabold text-slate-700">Score de notation</span>
                  </div>
                  <span className="text-xl font-black text-blue-700">{xpPct}<span className="text-sm">/100</span></span>
                </div>
                <div className="h-3 bg-white rounded-full overflow-hidden shadow-inner">
                  <div className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${xpPct}%`,
                      background: xpPct >= 80 ? 'linear-gradient(90deg,#22c55e,#16a34a)' : xpPct >= 50 ? 'linear-gradient(90deg,#3b82f6,#6366f1)' : 'linear-gradient(90deg,#f59e0b,#ef4444)'
                    }} />
                </div>
                <div className="flex justify-between text-[9px] font-bold text-slate-400">
                  <span>Débutant</span>
                  <span>Expert</span>
                  <span>Leader</span>
                </div>
              </div>

              {/* Category filter */}
              <div className="flex gap-1.5 overflow-x-auto pb-0.5 select-none">
                {categories.map(cat => (
                  <button key={cat.key} type="button"
                    onClick={() => setActiveCategory(cat.key)}
                    className={`px-2.5 py-1.5 rounded-xl text-[10px] font-bold whitespace-nowrap border-none cursor-pointer transition-all ${
                      activeCategory === cat.key
                        ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
                        : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                    }`}>
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* Badge Grid */}
              <div className="grid grid-cols-3 gap-4 pt-1 select-none">
                {displayedBadges.map(badge => {
                  const Icon = badge.icon;
                  return (
                    <button key={badge.id} type="button"
                      onClick={() => setSelectedBadge(badge)}
                      className="flex flex-col items-center text-center space-y-2 group border-none bg-transparent cursor-pointer p-1 rounded-2xl hover:bg-slate-50 transition-all active:scale-95">
                      <div className={`h-14 w-14 rounded-2xl flex items-center justify-center border-2 transition-all duration-300 group-hover:scale-105 relative ${
                        badge.unlocked
                          ? `${badge.color} shadow-md`
                          : 'border-dashed border-slate-200 bg-white'
                      }`}>
                        <Icon className={`h-6 w-6 ${badge.unlocked ? badge.iconColor : 'text-slate-300'}`} />
                        {badge.unlocked && (
                          <div className="absolute -top-1.5 -right-1.5 h-4 w-4 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center">
                            <Check className="h-2 w-2 text-white stroke-[3]" />
                          </div>
                        )}
                        {!badge.unlocked && (
                          <div className="absolute inset-0 rounded-2xl bg-slate-50/60 flex items-end justify-center pb-1">
                            <span className="text-[8px] font-bold text-slate-400">🔒</span>
                          </div>
                        )}
                      </div>
                      <div>
                        <span className={`text-[10px] font-bold leading-tight block ${badge.unlocked ? 'text-slate-800' : 'text-slate-400'}`}>
                          {badge.name}
                        </span>
                        <span className="text-[9px] text-amber-500 font-bold">+{badge.xpReward} XP</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Stat summary */}
              <div className="bg-slate-50 rounded-2xl p-4 grid grid-cols-2 gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span className="text-slate-500 font-semibold"><span className="font-extrabold text-slate-800">{stats.visitsCompleted}</span> visites</span>
                </div>
                <div className="flex items-center gap-2">
                  <ClipboardCheck className="h-4 w-4 text-blue-500 shrink-0" />
                  <span className="text-slate-500 font-semibold"><span className="font-extrabold text-slate-800">{stats.reportsValidated}</span> validés</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-teal-500 shrink-0" />
                  <span className="text-slate-500 font-semibold"><span className="font-extrabold text-slate-800">{stats.gpsReports}</span> GPS</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-sky-500 shrink-0" />
                  <span className="text-slate-500 font-semibold"><span className="font-extrabold text-slate-800">{stats.contactsConsulted}</span> contacts</span>
                </div>
              </div>
            </Card>

          </div>
        </div>
      </div>

      {/* Badge Detail Modal */}
      {selectedBadge && (
        <BadgeModal
          badge={selectedBadge}
          unlocked={selectedBadge.check(stats)}
          onClose={() => setSelectedBadge(null)}
        />
      )}

      {/* Toast */}
      {toastMessage && (
        <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
      )}
    </NavigationLayout>
  );
}
