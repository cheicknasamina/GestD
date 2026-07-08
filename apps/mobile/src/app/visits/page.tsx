'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient, formatTime } from '@gestd/utils';
import { 
  Search,
  Plus,
  X
} from 'lucide-react';
import NavigationLayout from '@/components/layout/NavigationLayout';
import { VisitCard } from '@/features/visits/components/VisitCard';
import { Visit } from '@/features/visits/types';

const mockVisitsList: Visit[] = [
  {
    id: 'mock-elena',
    status: 'CHECKED_IN',
    scheduledDate: new Date().toISOString(),
    doctor: {
      name: 'Dr. Elena Rodriguez',
      specialty: 'Centre Médical Sanitas, Étage 4',
      hospital: {
        name: 'Centre Médical Sanitas, Étage 4',
        address: 'Sanitas Medical Center, Floor 4'
      }
    },
    timeLabel: '09:30 - 10:30 (Durée : 60 min)',
    type: 'doctor',
    isToday: true
  },
  {
    id: 'mock-pharma',
    status: 'PLANNED',
    scheduledDate: new Date().toISOString(),
    doctor: {
      name: 'Central Pharma Hub',
      specialty: '122 Boulevard de l\'Innovation, Aile Est',
      hospital: {
        name: '122 Boulevard de l\'Innovation, Aile Est',
        address: '122 Innovation Blvd, East Wing'
      }
    },
    timeLabel: '14:00 - 15:00',
    type: 'pharma',
    isToday: true
  },
  {
    id: 'mock-biopath',
    status: 'PLANNED',
    scheduledDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    doctor: {
      name: 'BioPath Laboratory',
      specialty: 'Parc des Sciences, Suite 202',
      hospital: {
        name: 'Parc des Sciences, Suite 202',
        address: 'Science Park, Suite 202'
      }
    },
    timeLabel: '10:00 - 11:30',
    type: 'lab',
    isToday: false
  }
];

export default function VisitsTimeline() {
  const router = useRouter();
  const [visits, setVisits] = useState<Visit[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Search & Filters State
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'Upcoming' | 'Completed' | 'Canceled'>('Upcoming');

  // Modal State for Planning
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newVisitName, setNewVisitName] = useState('');
  const [newVisitType, setNewVisitType] = useState<'doctor' | 'pharma' | 'lab'>('doctor');
  const [newVisitSpecialty, setNewVisitSpecialty] = useState('');
  const [newVisitHospital, setNewVisitHospital] = useState('');
  const [newVisitTime, setNewVisitTime] = useState('16:00 - 17:00');
  const [newVisitDay, setNewVisitDay] = useState<'today' | 'tomorrow'>('today');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      fetchVisits();
    }
  }, []);

  const fetchVisits = async () => {
    try {
      setLoading(true);
      let merged: Visit[] = [];
      try {
        const data = await apiClient.get<Visit[]>('/visits');
        if (data && data.length > 0) {
          const formatted: Visit[] = data.map(v => {
            const scheduledDate = v.scheduledDate || v.datePlanifiee || new Date().toISOString();
            const docName = v.medecin?.nom || v.doctor?.name || '';
            const isToday = new Date(scheduledDate).toDateString() === new Date().toDateString();
            let type: 'doctor' | 'pharma' | 'lab' = 'doctor';
            if (docName.toLowerCase().includes('pharma') || docName.toLowerCase().includes('hub')) {
              type = 'pharma';
            } else if (docName.toLowerCase().includes('lab') || docName.toLowerCase().includes('biopath')) {
              type = 'lab';
            }

            return {
              ...v,
              isToday,
              timeLabel: formatTime(scheduledDate),
              type
            };
          });
          merged = [...formatted];
        }
      } catch (apiErr) {
        console.error('Failed to fetch visits from API:', apiErr);
      }

      // Merge keeping mockup items
      mockVisitsList.forEach(mock => {
        if (!merged.some(v => v.id === mock.id)) {
          merged.push(mock);
        }
      });

      // Load client-side updates/creations from local storage
      if (typeof window !== 'undefined') {
        const localVisitsStr = localStorage.getItem('gestd_local_visits');
        if (localVisitsStr) {
          const localVisits: Visit[] = JSON.parse(localVisitsStr);
          localVisits.forEach(localV => {
            const index = merged.findIndex(v => v.id === localV.id);
            if (index > -1) {
              // Override details from local storage (e.g. status, notes)
              merged[index] = {
                ...merged[index],
                ...localV
              };
            } else {
              // It's a new custom visit, add it to the front
              const isToday = new Date(localV.scheduledDate || localV.datePlanifiee || new Date().toISOString()).toDateString() === new Date().toDateString();
              merged.unshift({
                ...localV,
                isToday
              });
            }
          });
        }
      }

      setVisits(merged);
    } catch (err) {
      console.error('Failed to process visits:', err);
      // Fallback: merge mocks and local storage
      const merged = [...mockVisitsList];
      if (typeof window !== 'undefined') {
        const localVisitsStr = localStorage.getItem('gestd_local_visits');
        if (localVisitsStr) {
          const localVisits: Visit[] = JSON.parse(localVisitsStr);
          localVisits.forEach(localV => {
            const index = merged.findIndex(v => v.id === localV.id);
            if (index > -1) {
              merged[index] = {
                ...merged[index],
                ...localV
              };
            } else {
              const isToday = new Date(localV.scheduledDate || localV.datePlanifiee || new Date().toISOString()).toDateString() === new Date().toDateString();
              merged.unshift({
                ...localV,
                isToday
              });
            }
          });
        }
      }
      setVisits(merged);
    } finally {
      setLoading(false);
    }
  };

  const handleStartVisit = (visitId: string) => {
    router.push(`/visits/visitDetails?id=${visitId}`);
  };

  const handlePlanVisit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVisitName.trim() || !newVisitHospital.trim() || !newVisitTime.trim()) return;

    const scheduledDate = new Date();
    if (newVisitDay === 'tomorrow') {
      scheduledDate.setDate(scheduledDate.getDate() + 1);
    }

    const newV: Visit = {
      id: Date.now().toString(),
      status: 'PLANNED',
      scheduledDate: scheduledDate.toISOString(),
      doctor: {
        name: newVisitName.trim(),
        specialty: newVisitSpecialty.trim() || (newVisitType === 'doctor' ? 'Médecin' : newVisitType === 'pharma' ? 'Pharmacie' : 'Laboratoire'),
        hospital: {
          name: newVisitHospital.trim(),
          address: ''
        }
      },
      timeLabel: newVisitTime.trim(),
      type: newVisitType,
      isToday: newVisitDay === 'today'
    };

    // Save to local storage
    if (typeof window !== 'undefined') {
      const localVisitsStr = localStorage.getItem('gestd_local_visits');
      let localVisits: Visit[] = [];
      if (localVisitsStr) {
        localVisits = JSON.parse(localVisitsStr);
      }
      localVisits.unshift(newV);
      localStorage.setItem('gestd_local_visits', JSON.stringify(localVisits));
    }

    setVisits(prev => [newV, ...prev]);
    setIsAddModalOpen(false);

    // Reset Form inputs
    setNewVisitName('');
    setNewVisitType('doctor');
    setNewVisitSpecialty('');
    setNewVisitHospital('');
    setNewVisitTime('16:00 - 17:00');
    setNewVisitDay('today');
  };

  // Filter list of visits based on active tab and search query
  const filteredVisits = visits.filter(visit => {
    // Tab Filter
    if (activeTab === 'Upcoming') {
      if (visit.status !== 'PLANNED' && visit.status !== 'CHECKED_IN') return false;
    } else if (activeTab === 'Completed') {
      if (visit.status !== 'COMPLETED') return false;
    } else if (activeTab === 'Canceled') {
      if (visit.status !== 'CANCELLED') return false;
    }

    // Search Query Filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      const docName = visit.doctor?.name?.toLowerCase() || '';
      const specialty = visit.doctor?.specialty?.toLowerCase() || '';
      const hospitalName = visit.doctor?.hospital?.name?.toLowerCase() || '';
      return docName.includes(query) || specialty.includes(query) || hospitalName.includes(query);
    }

    return true;
  });

  // Group visits into today and tomorrow/future
  const todayVisits = filteredVisits.filter(v => v.isToday);
  const tomorrowVisits = filteredVisits.filter(v => !v.isToday);

  return (
    <NavigationLayout>
      {/* Main Responsive Content Area */}
      <div className="flex-1 max-w-5xl mx-auto w-full px-4 md:px-6 py-4 md:py-6 space-y-6">
        {/* Mobile top bar */}
        <header className="flex justify-between items-center py-2 bg-transparent select-none md:hidden">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-extrabold text-blue-700">GestD Médical</h1>
          </div>
          <div className="h-9 w-9 rounded-full border border-slate-200 overflow-hidden bg-slate-100 shadow-xs">
            <img 
              src="https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=150" 
              alt="Avatar" 
              className="h-full w-full object-cover"
            />
          </div>
        </header>

        {/* Desktop Header */}
        <header className="hidden md:flex justify-between items-center py-2 border-b border-slate-200 select-none">
          <h1 className="text-2xl font-extrabold text-slate-900">Visites du Délégué</h1>
          <span className="text-xs bg-blue-100 text-blue-800 px-3 py-1 rounded-full font-bold">
            {filteredVisits.length} Visite(s)
          </span>
        </header>

        {/* Search Bar Input */}
        <div className="relative flex items-center">
          <Search className="absolute left-4 text-slate-400 h-5 w-5 pointer-events-none" />
          <input
            type="text"
            placeholder="Rechercher des visites, médecins ou cliniques..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-2xl border border-slate-150 bg-white pl-12 pr-4 py-3.5 text-sm transition-all placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 shadow-[0_2px_10px_rgba(0,0,0,0.01)]"
          />
        </div>

        {/* Filter Tabs */}
        <div className="bg-[#E4E8EE]/40 p-1 rounded-2xl flex gap-1 select-none">
          <button
            onClick={() => setActiveTab('Upcoming')}
            className={`flex-1 py-2 text-center text-xs font-bold rounded-xl transition-all cursor-pointer border-none ${
              activeTab === 'Upcoming' 
                ? 'bg-white text-blue-600 shadow-sm' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Planifiées
          </button>
          <button
            onClick={() => setActiveTab('Completed')}
            className={`flex-1 py-2 text-center text-xs font-bold rounded-xl transition-all cursor-pointer border-none ${
              activeTab === 'Completed' 
                ? 'bg-white text-blue-600 shadow-sm' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Complétées
          </button>
          <button
            onClick={() => setActiveTab('Canceled')}
            className={`flex-1 py-2 text-center text-xs font-bold rounded-xl transition-all cursor-pointer border-none ${
              activeTab === 'Canceled' 
                ? 'bg-white text-blue-600 shadow-sm' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Annulées
          </button>
        </div>

        {/* Timeline list */}
        {loading ? (
          <div className="text-center py-12 text-slate-400 text-xs font-semibold">Chargement des visites...</div>
        ) : (
          <div className="space-y-6 pt-2">
            {/* AUJOURD'HUI Section */}
            {todayVisits.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 select-none">
                  <span className="text-[10px] font-extrabold bg-blue-600 text-white px-3 py-1 rounded-lg uppercase tracking-wider shadow-sm shadow-blue-500/10">
                    Aujourd'hui
                  </span>
                  <div className="flex-grow h-0.5 bg-slate-100" />
                </div>

                <div className="relative md:pl-0 md:border-l-0 pl-6 border-l-2 border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                  {todayVisits.map(visit => {
                    const isCheckedIn = visit.status === 'CHECKED_IN';
                    return (
                      <div key={visit.id} className="relative">
                        {/* Timeline point */}
                        <div className={`absolute left-[-29px] top-4.5 h-3.5 w-3.5 rounded-full border-3 border-[#F8F9FB] shadow-xs md:hidden ${
                          isCheckedIn ? 'bg-blue-600' : 'bg-slate-350'
                        }`} />
                        <VisitCard visit={visit} onStartVisit={handleStartVisit} />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* DEMAIN Section */}
            {tomorrowVisits.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 select-none">
                  <span className="text-[10px] font-extrabold bg-[#E2E8F0] text-slate-500 px-3 py-1 rounded-lg uppercase tracking-wider">
                    Demain
                  </span>
                  <div className="flex-grow h-0.5 bg-slate-100" />
                </div>

                <div className="relative md:pl-0 md:border-l-0 pl-6 border-l-2 border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                  {tomorrowVisits.map(visit => (
                    <div key={visit.id} className="relative">
                      {/* Timeline point */}
                      <div className="absolute left-[-29px] top-4.5 h-3.5 w-3.5 rounded-full border-3 border-[#F8F9FB] bg-slate-350 shadow-xs md:hidden" />
                      <VisitCard visit={visit} onStartVisit={handleStartVisit} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {filteredVisits.length === 0 && (
              <div className="text-center py-12 text-slate-400 text-xs font-medium">
                Aucune visite trouvée pour cette sélection.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Floating Action Button (FAB) */}
      <button 
        type="button"
        className="fixed bottom-20 right-6 z-30 h-14 w-14 rounded-full bg-blue-600 text-white shadow-lg hover:bg-blue-700 flex items-center justify-center cursor-pointer active:scale-95 border-none"
        onClick={() => setIsAddModalOpen(true)}
      >
        <Plus className="h-6 w-6" />
      </button>

      {/* Custom Planning Popup Modal Form */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden animate-scale-up border border-slate-100 p-6 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100 select-none">
              <h3 className="text-base font-extrabold text-slate-800">Planifier une Visite</h3>
              <button 
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-colors border-none bg-transparent cursor-pointer flex items-center justify-center"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handlePlanVisit} className="space-y-3.5">
              {/* Contact Name */}
              <div className="space-y-1 text-left">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Nom du contact / Établissement</label>
                <input 
                  type="text"
                  required
                  value={newVisitName}
                  onChange={(e) => setNewVisitName(e.target.value)}
                  placeholder="ex: Dr. Mamadou Traoré ou Central Pharma"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 text-slate-800"
                />
              </div>

              {/* Type Select */}
              <div className="space-y-1 text-left select-none">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Type de contact</label>
                <select 
                  value={newVisitType}
                  onChange={(e) => setNewVisitType(e.target.value as 'doctor' | 'pharma' | 'lab')}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 text-slate-800 bg-white"
                >
                  <option value="doctor">Médecin / Cabinet</option>
                  <option value="pharma">Pharmacie / Distributeur</option>
                  <option value="lab">Laboratoire d'analyses</option>
                </select>
              </div>

              {/* Specialty */}
              <div className="space-y-1 text-left">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Spécialité / Description</label>
                <input 
                  type="text"
                  value={newVisitSpecialty}
                  onChange={(e) => setNewVisitSpecialty(e.target.value)}
                  placeholder="ex: Cabinet de Cardiologie ou Aile Est"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 text-slate-800"
                />
              </div>

              {/* Hospital / Clinic */}
              <div className="space-y-1 text-left">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Établissement / Adresse</label>
                <input 
                  type="text"
                  required
                  value={newVisitHospital}
                  onChange={(e) => setNewVisitHospital(e.target.value)}
                  placeholder="ex: Clinique Kénédougou"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 text-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Time Slot */}
                <div className="space-y-1 text-left">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Créneau horaire</label>
                  <input 
                    type="text"
                    required
                    value={newVisitTime}
                    onChange={(e) => setNewVisitTime(e.target.value)}
                    placeholder="ex: 16:00 - 17:00"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 text-slate-800"
                  />
                </div>

                {/* Day Select */}
                <div className="space-y-1 text-left select-none">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Date prévue</label>
                  <select 
                    value={newVisitDay}
                    onChange={(e) => setNewVisitDay(e.target.value as 'today' | 'tomorrow')}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 text-slate-800 bg-white"
                  >
                    <option value="today">Aujourd'hui</option>
                    <option value="tomorrow">Demain</option>
                  </select>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="flex gap-3 pt-3 border-t border-slate-100 justify-end select-none">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 text-xs font-extrabold cursor-pointer transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold cursor-pointer transition-colors shadow-md shadow-blue-500/10 active:scale-95 border-none"
                >
                  Planifier
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </NavigationLayout>
  );
}
