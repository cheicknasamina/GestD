'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@gestd/ui';
import { 
  Calendar, 
  PlusCircle, 
  Briefcase, 
  BarChart3
} from 'lucide-react';
import NavigationLayout from '@/components/layout/NavigationLayout';
import { VisitCard } from '@/features/visits/components/VisitCard';
import { Visit } from '@/features/visits/types';

export default function MobileDashboard() {
  const router = useRouter();
  
  const [userName, setUserName] = useState('Marcus');
  const todayVisits = '4/6';
  const targetPercent = '85%';
  const sampleCount = '12';

  // French Date Formatting
  const [formattedDate, setFormattedDate] = useState('Lundi, 24 Juillet 2024');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Load user details
      const userStr = localStorage.getItem('gestd_user');
      if (userStr) {
        try {
          const user = JSON.parse(userStr);
          const firstName = user.name.split(' ')[0];
          setUserName(firstName);
        } catch (e) {
          console.error(e);
        }
      }

      // Calculate dynamic date in French format
      const options: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
      const rawDate = new Date().toLocaleDateString('fr-FR', options);
      const capitalized = rawDate
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
      setFormattedDate(capitalized);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('gestd_token');
    localStorage.removeItem('gestd_user');
    router.push('/login');
  };

  const nextVisits: Visit[] = [
    {
      id: 'traore',
      status: 'PLANNED',
      scheduledDate: '',
      doctor: { name: 'Dr. Mamadou Traoré', specialty: 'Cabinet de Cardiologie' },
      timeLabel: '14:30',
      type: 'doctor'
    },
    {
      id: 'kenedougou',
      status: 'PLANNED',
      scheduledDate: '',
      doctor: { name: 'Clinique Kénédougou', specialty: 'Rendez-vous Groupé' },
      timeLabel: '16:00',
      type: 'pharma'
    },
    {
      id: 'diallo',
      status: 'PLANNED',
      scheduledDate: '',
      doctor: { name: 'Dr. Aïssata Diallo', specialty: 'Hôpital du Point G' },
      timeLabel: 'Demain',
      type: 'doctor'
    }
  ];

  return (
    <NavigationLayout>
      {/* Main Content Area */}
      <div className="flex-1 max-w-5xl mx-auto w-full px-6 py-6 space-y-6">
        {/* Top Header Bar */}
        <header className="flex justify-between items-center md:hidden">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-blue-600">
              GestD Médical
            </h1>
          </div>
          {/* Avatar Profile Icon */}
          <div className="relative group">
            <button 
              onClick={handleLogout}
              className="h-10 w-10 rounded-full border-2 border-white shadow bg-slate-200 overflow-hidden flex items-center justify-center hover:bg-slate-300 transition-colors"
              title="Se déconnecter"
            >
              <div className="bg-gradient-to-tr from-blue-500 to-indigo-600 h-full w-full flex items-center justify-center text-white text-xs font-bold">
                {userName.slice(0, 2).toUpperCase()}
              </div>
            </button>
          </div>
        </header>

        {/* Greeting block */}
        <section className="space-y-1">
          <h2 className="text-3xl font-extrabold text-slate-900">
            Bonjour, {userName}
          </h2>
          <p className="text-sm font-semibold text-slate-400">
            {formattedDate}
          </p>
        </section>

        {/* row of 3 Status summary cards */}
        <section className="grid grid-cols-3 gap-4">
          <Card className="bg-slate-100/50 border border-slate-200/40 shadow-sm rounded-2xl p-4 flex flex-col justify-between h-24">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Visites aujourd'hui</span>
            <span className="text-2xl font-extrabold text-blue-600 leading-none">{todayVisits}</span>
          </Card>
          
          <Card className="bg-slate-100/50 border border-slate-200/40 shadow-sm rounded-2xl p-4 flex flex-col justify-between h-24">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Objectifs</span>
            <span className="text-2xl font-extrabold text-emerald-600 leading-none">{targetPercent}</span>
          </Card>

          <Card className="bg-slate-100/50 border border-slate-200/40 shadow-sm rounded-2xl p-4 flex flex-col justify-between h-24">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Échantillons</span>
            <span className="text-2xl font-extrabold text-slate-900 leading-none">{sampleCount}</span>
          </Card>
        </section>

        {/* Two-Column split layout for Actions and Prochaines Visites */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Left Column: Actions Rapides (7 cols on desktop) */}
          <div className="md:col-span-7 space-y-6">
            <section className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Actions Rapides
              </h3>
              <div className="grid grid-cols-2 gap-4">
                {/* Nouvelle Visite Button */}
                <button
                  onClick={() => router.push('/visits')}
                  className="bg-blue-600 hover:bg-blue-700 text-white rounded-2xl p-4 flex flex-col items-center justify-center gap-2 shadow-lg shadow-blue-500/10 active:scale-98 transition-all h-28 w-full border-none cursor-pointer"
                >
                  <PlusCircle className="h-7 w-7 text-white" />
                  <span className="text-sm font-bold">Nouvelle Visite</span>
                </button>

                {/* Planning Button */}
                <button
                  onClick={() => router.push('/visits')}
                  className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 rounded-2xl p-4 flex flex-col items-center justify-center gap-2 shadow-sm active:scale-98 transition-all h-28 w-full cursor-pointer"
                >
                  <Calendar className="h-7 w-7 text-blue-600" />
                  <span className="text-sm font-bold text-slate-800">Planning</span>
                </button>

                {/* Produits Button */}
                <button
                  onClick={() => router.push('/products')}
                  className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 rounded-2xl p-4 flex flex-col items-center justify-center gap-2 shadow-sm active:scale-98 transition-all h-28 w-full cursor-pointer"
                >
                  <Briefcase className="h-7 w-7 text-blue-600" />
                  <span className="text-sm font-bold text-slate-800">Produits</span>
                </button>

                {/* Rapport Button */}
                <button
                  onClick={() => router.push('/reports')}
                  className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 rounded-2xl p-4 flex flex-col items-center justify-center gap-2 shadow-sm active:scale-98 transition-all h-28 w-full cursor-pointer"
                >
                  <BarChart3 className="h-7 w-7 text-blue-600" />
                  <span className="text-sm font-bold text-slate-800">Rapports</span>
                </button>
              </div>
            </section>
          </div>

          {/* Right Column: Prochaines Visites (5 cols on desktop) */}
          <div className="md:col-span-5 space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Prochaines Visites
              </h3>
              <button 
                onClick={() => router.push('/visits')}
                className="text-xs font-bold text-blue-600 hover:underline bg-transparent border-none cursor-pointer"
              >
                Voir tout
              </button>
            </div>

            <div className="space-y-3">
              {nextVisits.map((visit) => (
                <VisitCard 
                  key={visit.id} 
                  visit={visit} 
                  variant="compact" 
                  onStartVisit={() => router.push('/visits')} 
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </NavigationLayout>
  );
}
