'use client';

import React, { useState } from 'react';
import { Card } from '@gestd/ui';
import { 
  Search, 
  Layers,
  Mic,
  User,
  Plus,
  FlaskConical,
  History,
  MapPin,
  X,
  Compass,
  ArrowRight,
  Phone
} from 'lucide-react';
import NavigationLayout from '@/components/layout/NavigationLayout';
import { Toast } from '@/components/Toast';

interface MapMarker {
  id: string;
  name: string;
  type: 'doctor' | 'pharmacy' | 'lab';
  address: string;
  phone: string;
  top: string;
  left: string;
  badge: string;
}

const initialMarkers: MapMarker[] = [
  {
    id: '1',
    name: 'DR. VANCE',
    type: 'doctor',
    address: 'Centre Médical Saint-Hilaire, Bureau 302',
    phone: '+33 6 12 34 56 78',
    top: '33%',
    left: '49%',
    badge: 'Spécialiste Cardiologie'
  },
  {
    id: '2',
    name: 'PHARMACY',
    type: 'pharmacy',
    address: 'Pharmacie Centrale du Secteur Nord',
    phone: '+33 6 98 76 54 32',
    top: '59%',
    left: '74%',
    badge: 'Garde 24/7'
  }
];

export default function MapPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [selectedMarker, setSelectedMarker] = useState<MapMarker | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      showToast(`Recherche de "${searchQuery}" en cours...`);
    }
  };

  const handleChipClick = (filter: string) => {
    setSelectedFilter(filter);
    setSelectedMarker(null);
    const filterLabels: Record<string, string> = {
      all: 'Affichage de tous les points',
      doctor: 'Filtre : Médecins uniquement',
      pharmacy: 'Filtre : Pharmacies uniquement',
      lab: 'Filtre : Laboratoires uniquement',
      recent: 'Filtre : Récents uniquement'
    };
    showToast(filterLabels[filter] || 'Filtre appliqué');
  };

  // Filter markers based on selected chip and search query
  const filteredMarkers = initialMarkers.filter(m => {
    const matchesFilter = selectedFilter === 'all' || m.type === selectedFilter || (selectedFilter === 'recent' && m.id === '1');
    const matchesSearch = searchQuery === '' || m.name.toLowerCase().includes(searchQuery.toLowerCase()) || m.address.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <NavigationLayout>
      <div className="flex-1 max-w-5xl mx-auto w-full px-4 md:px-6 py-6 space-y-6">
        <header className="flex justify-between items-center py-2 select-none">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 leading-tight">Carte Interactive</h1>
            <p className="text-xs md:text-sm text-slate-500 font-medium mt-1">
              Visualisez et géolocalisez vos médecins cibles et pharmacies partenaires sur votre secteur.
            </p>
          </div>
          <span className="text-xs bg-blue-50 border border-blue-200/50 text-blue-700 px-3 py-1.5 rounded-full font-bold shadow-xs select-none">
            Secteur Principal
          </span>
        </header>

        {/* Map Container Card */}
        <Card className="glacial-glass rounded-3xl relative overflow-hidden h-[68vh] flex flex-col justify-between shadow-xl border border-white/60">
          
          {/* Cropped High-Fidelity Map Image Background */}
          <div className="absolute inset-0 overflow-hidden select-none z-0">
            <img 
              src="/map-bg.png" 
              alt="Map Sector Background" 
              className="absolute w-full h-full object-cover scale-[1.3] translate-y-[-2%] blur-[0.3px]" 
            />
            {/* Soft dark/light overlay to make UI elements pop */}
            <div className="absolute inset-0 bg-slate-900/5 mix-blend-multiply" />
          </div>

          {/* Floating UI Elements Overlay */}
          
          {/* Top Bar with Search & Layers */}
          <div className="absolute top-4 left-4 right-4 z-20 flex items-center gap-3">
            {/* Layers toggle button */}
            <button 
              onClick={() => showToast('Changement du style de carte...')}
              className="p-3 bg-white border border-slate-200/60 hover:bg-slate-50 text-slate-700 rounded-2xl transition-all cursor-pointer shadow-md active:scale-95 flex items-center justify-center"
              title="Couches de carte"
            >
              <Layers className="h-5 w-5" />
            </button>

            {/* Search Pill Container */}
            <form onSubmit={handleSearchSubmit} className="flex-1 relative flex items-center">
              <Search className="absolute left-4 text-slate-400 h-5 w-5 pointer-events-none" />
              <input 
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher cliniques, pharmacies..."
                className="w-full pl-11 pr-11 py-3 bg-white border border-slate-200/60 rounded-2xl text-sm placeholder:text-slate-400 focus:outline-none shadow-md transition-all text-slate-800 focus:border-blue-500"
              />
              <button 
                type="button"
                onClick={() => showToast('Recherche vocale activée...')}
                className="absolute right-4 p-1 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-650 border-none bg-transparent cursor-pointer flex items-center justify-center"
                title="Recherche vocale"
              >
                <Mic className="h-4.5 w-4.5" />
              </button>
            </form>
          </div>

          {/* Category Filter Chips */}
          <div className="absolute top-20 left-4 right-4 z-20 flex gap-2 overflow-x-auto scrollbar-none select-none flex-nowrap pb-1">
            <button
              onClick={() => handleChipClick('all')}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer transition-all border shadow-sm ${
                selectedFilter === 'all' 
                  ? 'bg-blue-600 text-white border-blue-600 glow-primary' 
                  : 'bg-white text-slate-650 border-slate-200 hover:bg-slate-50'
              }`}
            >
              Tous
            </button>
            <button
              onClick={() => handleChipClick('doctor')}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer transition-all border shadow-sm flex items-center gap-1.5 ${
                selectedFilter === 'doctor' 
                  ? 'bg-blue-600 text-white border-blue-600 glow-primary' 
                  : 'bg-white text-slate-650 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <User className="h-3.5 w-3.5" />
              Médecins
            </button>
            <button
              onClick={() => handleChipClick('pharmacy')}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer transition-all border shadow-sm flex items-center gap-1.5 ${
                selectedFilter === 'pharmacy' 
                  ? 'bg-blue-600 text-white border-blue-600 glow-primary' 
                  : 'bg-white text-slate-650 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Plus className="h-3.5 w-3.5 text-emerald-500" />
              Pharmacies
            </button>
            <button
              onClick={() => handleChipClick('lab')}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer transition-all border shadow-sm flex items-center gap-1.5 ${
                selectedFilter === 'lab' 
                  ? 'bg-blue-600 text-white border-blue-600 glow-primary' 
                  : 'bg-white text-slate-650 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <FlaskConical className="h-3.5 w-3.5" />
              Labos
            </button>
            <button
              onClick={() => handleChipClick('recent')}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer transition-all border shadow-sm flex items-center gap-1.5 ${
                selectedFilter === 'recent' 
                  ? 'bg-blue-600 text-white border-blue-600 glow-primary' 
                  : 'bg-white text-slate-650 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <History className="h-3.5 w-3.5" />
              Récents
            </button>
          </div>

          {/* Interactive Map Targets / Markers */}
          {filteredMarkers.map((marker) => {
            const isSelected = selectedMarker?.id === marker.id;
            return (
              <div 
                key={marker.id}
                style={{ top: marker.top, left: marker.left }}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center cursor-pointer select-none"
                onClick={() => setSelectedMarker(marker)}
              >
                {/* Marker Pin Icon with bounce effect */}
                <div className={`p-1.5 rounded-full border-2 border-white shadow-md transition-all duration-300 ${
                  isSelected ? 'scale-110' : 'hover:scale-105'
                } ${
                  marker.type === 'doctor' ? 'bg-blue-600 text-white' : 'bg-emerald-500 text-white'
                }`}>
                  {marker.type === 'doctor' ? <MapPin className="h-4.5 w-4.5" /> : <Plus className="h-4.5 w-4.5" />}
                </div>

                {/* Marker Text Label */}
                <div className={`mt-1.5 px-3 py-1 bg-white border border-slate-250/50 rounded-lg shadow-lg text-[10px] font-black uppercase tracking-wider text-slate-800 transition-all ${
                  isSelected ? 'ring-2 ring-blue-500 border-transparent bg-blue-50' : ''
                }`}>
                  {marker.name}
                </div>
              </div>
            );
          })}

          {/* User Location Pulsing Dot (Matches hollow circle in screenshot) */}
          <div className="absolute top-[48%] left-[50%] -translate-x-1/2 -translate-y-1/2 z-10 select-none">
            <div className="relative flex items-center justify-center">
              <div className="absolute h-9 w-9 border-4 border-white/90 rounded-full shadow-[0_0_12px_rgba(0,0,0,0.3)]" />
              <div className="absolute h-9 w-9 bg-blue-500/20 rounded-full animate-ping" />
              <div className="h-3.5 w-3.5 bg-blue-600 rounded-full border-2 border-white shadow-md" />
            </div>
          </div>

          {/* Bottom Floating Panel (Active Marker Detail View) */}
          {selectedMarker ? (
            <div className="absolute bottom-4 left-4 right-4 z-20 bg-white/95 backdrop-blur-md p-4 rounded-2xl border border-slate-200/50 shadow-xl animate-slide-up flex flex-col gap-3 select-none">
              <div className="flex justify-between items-start">
                <div>
                  <span className={`text-[9px] font-black tracking-wider uppercase px-2 py-0.5 rounded ${
                    selectedMarker.type === 'doctor' ? 'bg-blue-50 text-blue-700 border border-blue-100' : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                  }`}>
                    {selectedMarker.badge}
                  </span>
                  <h3 className="font-extrabold text-slate-800 text-sm mt-1.5">{selectedMarker.name}</h3>
                  <p className="text-xs text-slate-500 font-medium leading-relaxed mt-0.5">{selectedMarker.address}</p>
                </div>
                <button 
                  onClick={() => setSelectedMarker(null)}
                  className="p-1 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-655 border-none bg-transparent cursor-pointer flex items-center justify-center"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 pt-2 border-t border-slate-100">
                {/* <a 
                  href={`tel:${selectedMarker.phone}`}
                  onClick={(e) => { e.stopPropagation(); showToast(`Appel de ${selectedMarker.name}...`); }}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl py-2.5 text-xs font-bold transition-all border-none cursor-pointer flex items-center justify-center gap-1.5 decoration-none"
                >
                  <Phone className="h-3.5 w-3.5 text-slate-500" />
                  Appeler
                </a> */}
                <button
                  type="button"
                  onClick={() => { setSelectedMarker(null); showToast(`Navigation lancée vers ${selectedMarker.name} !`); }}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-2.5 text-xs font-extrabold transition-all border-none cursor-pointer flex items-center justify-center gap-1.5 active:scale-95 shadow-md shadow-blue-500/10 glow-primary"
                >
                  <span>Itinéraire</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ) : (
            /* Default Bottom HUD (Instructions) */
            <div className="absolute bottom-4 left-4 right-4 z-10 bg-white/80 backdrop-blur-md px-4 py-3 rounded-2xl border border-slate-150 shadow-lg select-none text-slate-600">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <Compass className="h-3.5 w-3.5 text-slate-400" />
                  Secteur de visite
                </span>
                <span className="text-[9px] bg-blue-50 text-blue-650 px-2 py-0.5 rounded font-black border border-blue-100">
                  GPS ACTIF
                </span>
              </div>
              <p className="text-[11px] font-semibold text-slate-500 mt-1 leading-normal">
                Cliquez sur un marqueur médical pour afficher les détails et calculer votre itinéraire de visite.
              </p>
            </div>
          )}

        </Card>
      </div>

      {/* Reusable Toast */}
      {toastMessage && (
        <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
      )}
    </NavigationLayout>
  );
}
