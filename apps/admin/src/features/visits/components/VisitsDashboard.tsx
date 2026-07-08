'use client';

import React, { useState, useMemo } from 'react';
import { Card, Button, Input } from '@gestd/ui';
import { 
  Search, 
  Plus, 
  Calendar, 
  CheckCircle2, 
  AlertCircle, 
  MapPin, 
  Clock, 
  Eye, 
  Check, 
  X, 
  Edit2, 
  ChevronLeft, 
  ChevronRight,
  Filter,
  Download,
  CheckCircle
} from 'lucide-react';

interface VisitRecord {
  id: string;
  repName: string;
  repSector: string;
  repAvatar?: string;
  targetName: string;
  targetDetails: string;
  dateStr: string;
  timeStr: string;
  status: 'Terminée' | 'En cours' | 'Signalée' | 'Planifiée';
  gpsStatus: 'ok' | 'tracking' | 'alert' | 'pending';
  report?: string;
  duration?: string;
  signatureCaptured?: boolean;
  coordinates?: { x: number; y: number };
  expectedLatitude?: number;
  expectedLongitude?: number;
  checkOutLatitude?: number;
  checkOutLongitude?: number;
  deviationDistance?: number; // deviation in meters
  notes?: string;
}

const INITIAL_VISITS: VisitRecord[] = [
  {
    id: '1',
    repName: 'Jean Dupont',
    repSector: 'Secteur : Nord-Est',
    repAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop',
    targetName: 'Clinique du Parc',
    targetDetails: 'Dr. Marc Leroy (Cardiologie)',
    dateStr: '14 Oct 2023',
    timeStr: '09:30 - 10:15',
    status: 'Terminée',
    gpsStatus: 'ok',
    report: 'Échanges productifs sur le nouveau protocole cardio. Le Dr. Leroy a manifesté un intérêt pour l\'étude comparative. Échantillons déposés conformément à la régulation.',
    duration: '45 min',
    signatureCaptured: true,
    coordinates: { x: 160, y: 110 },
    expectedLatitude: 5.34880,
    expectedLongitude: -4.01980,
    checkOutLatitude: 5.34885,
    checkOutLongitude: -4.01982,
    deviationDistance: 7, // 7 meters
    notes: 'Rapport validé après vérification GPS. Délégué sur site.'
  },
  {
    id: '2',
    repName: 'Marie Claire',
    repSector: 'Secteur : Paris Centre',
    repAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&h=80&fit=crop',
    targetName: 'Pharmacie Centrale',
    targetDetails: 'Stockage vaccins (Suivi)',
    dateStr: '14 Oct 2023',
    timeStr: '10:45 (En cours)',
    status: 'En cours',
    gpsStatus: 'tracking',
    report: 'Visite de suivi pour le stockage des vaccins thermolabiles. Inventaire des réfrigérateurs en cours de vérification par le pharmacien titulaire.',
    duration: 'En cours',
    signatureCaptured: false,
    coordinates: { x: 120, y: 130 },
    expectedLatitude: 5.36100,
    expectedLongitude: -4.00250,
    checkOutLatitude: 5.36105,
    checkOutLongitude: -4.00258,
    deviationDistance: 11,
    notes: 'Visite en cours de déroulement.'
  },
  {
    id: '3',
    repName: 'Robert Martin',
    repSector: 'Secteur : Sud-Ouest',
    repAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&h=80&fit=crop',
    targetName: 'Cabinet Dr. Bernard',
    targetDetails: 'Lancement produit X',
    dateStr: '14 Oct 2023',
    timeStr: '08:00 - 08:30',
    status: 'Signalée',
    gpsStatus: 'alert',
    report: 'Déviation d\'itinéraire détectée. Le représentant s\'est enregistré à 1.2km du cabinet médical spécifié. Explication requise concernant le lieu de rendez-vous.',
    duration: '30 min',
    signatureCaptured: false,
    coordinates: { x: 210, y: 80 },
    expectedLatitude: 5.32140,
    expectedLongitude: -4.02450,
    checkOutLatitude: 5.33410,
    checkOutLongitude: -4.03210,
    deviationDistance: 1620, // 1.62 km
    notes: 'Ecart GPS important détecté. Explication requise.'
  },
  {
    id: '4',
    repName: 'Sophie Lambert',
    repSector: 'Secteur : Lyon Est',
    repAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=80&h=80&fit=crop',
    targetName: 'Hôpital St. Joseph',
    targetDetails: 'Chef de service (Pédiatrie)',
    dateStr: '14 Oct 2023',
    timeStr: '14:00 (Planifiée)',
    status: 'Planifiée',
    gpsStatus: 'pending',
    report: 'Présentation de la nouvelle gamme de compléments pédiatriques multivitaminés. Réunion planifiée avec le chef de service.',
    duration: 'Non démarrée',
    signatureCaptured: false,
    coordinates: { x: 180, y: 150 },
    expectedLatitude: 5.34220,
    expectedLongitude: -3.98540
  }
];

export default function VisitsDashboard() {
  const [visits, setVisits] = useState<VisitRecord[]>(INITIAL_VISITS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDateFilter, setSelectedDateFilter] = useState("Aujourd'hui");
  const [selectedVisitId, setSelectedVisitId] = useState<string | null>('1'); // Default select first item
  const [showAddModal, setShowAddModal] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Notification Modal state
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');
  const [notifiedRepName, setNotifiedRepName] = useState('');
  const [notifiedVisitId, setNotifiedVisitId] = useState('');

  const handleSendNotificationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notificationMessage.trim()) return;

    setToastMessage(`Notification envoyée à ${notifiedRepName} !`);
    setShowToast(true);
    setShowNotificationModal(false);
    setNotificationMessage('');
    setTimeout(() => setShowToast(false), 3000);
  };

  // New Visit form state
  const [newRepName, setNewRepName] = useState('');
  const [newRepSector, setNewRepSector] = useState('Secteur : Nord-Est');
  const [newTargetName, setNewTargetName] = useState('');
  const [newTargetDetails, setNewTargetDetails] = useState('');
  const [newTimeStr, setNewTimeStr] = useState('10:00 - 10:45');
  const [newStatus, setNewStatus] = useState<VisitRecord['status']>('Planifiée');

  // Find the selected visit details
  const selectedVisit = useMemo(() => {
    return visits.find(v => v.id === selectedVisitId) || null;
  }, [visits, selectedVisitId]);

  // Statistics
  const stats = useMemo(() => {
    const totalCount = 142; // Fixed default value matching screenshot
    const completionRate = 84.5;
    const alertCount = visits.filter(v => v.status === 'Signalée').length + 5; // Offset to match screenshot '07'
    
    return {
      totalCount,
      completionRate,
      alertCount
    };
  }, [visits]);

  // Filtered visits
  const filteredVisits = useMemo(() => {
    return visits.filter(visit => {
      const matchesSearch = 
        visit.repName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        visit.targetName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        visit.repSector.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesSearch;
    });
  }, [visits, searchQuery]);

  const handleApproveReport = (id: string) => {
    setVisits(prev => prev.map(v => {
      if (v.id === id) {
        return {
          ...v,
          status: 'Terminée',
          gpsStatus: 'ok',
          signatureCaptured: true
        };
      }
      return v;
    }));
    setToastMessage(`Rapport de visite approuvé avec succès !`);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleSignalReport = (id: string) => {
    setVisits(prev => prev.map(v => {
      if (v.id === id) {
        return {
          ...v,
          status: 'Signalée',
          gpsStatus: 'alert'
        };
      }
      return v;
    }));
    setToastMessage(`Visite signalée pour vérification d'itinéraire.`);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleAddVisitSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRepName.trim() || !newTargetName.trim()) return;

    const newId = String(visits.length + 1);
    const newRecord: VisitRecord = {
      id: newId,
      repName: newRepName,
      repSector: newRepSector,
      targetName: newTargetName,
      targetDetails: newTargetDetails || 'Rendez-vous général',
      dateStr: '14 Oct 2023',
      timeStr: newTimeStr,
      status: newStatus,
      gpsStatus: newStatus === 'Terminée' ? 'ok' : newStatus === 'En cours' ? 'tracking' : newStatus === 'Signalée' ? 'alert' : 'pending',
      report: newStatus === 'Terminée' ? 'Rapport standard complété.' : 'Aucun rapport rédigé pour le moment.',
      duration: newStatus === 'Terminée' ? '45 min' : 'Non spécifiée',
      signatureCaptured: newStatus === 'Terminée',
      coordinates: { x: 130 + Math.random() * 80, y: 70 + Math.random() * 80 }
    };

    setVisits([...visits, newRecord]);
    setSelectedVisitId(newId);
    setShowAddModal(false);

    // Reset Form
    setNewRepName('');
    setNewRepSector('Secteur : Nord-Est');
    setNewTargetName('');
    setNewTargetDetails('');
    setNewTimeStr('10:00 - 10:45');
    setNewStatus('Planifiée');

    setToastMessage(`Visite planifiée pour ${newRepName} !`);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleDeleteVisit = (id: string, name: string) => {
    setVisits(prev => prev.filter(v => v.id !== id));
    if (selectedVisitId === id) {
      setSelectedVisitId(null);
    }
    setToastMessage(`Planification de visite pour ${name} supprimée.`);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const triggerActionMessage = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 pb-10 select-none">
      {/* Left Main View - occupy 70% if sidebar selected, otherwise 100% */}
      <div className={`flex-1 space-y-6 ${selectedVisit ? 'lg:max-w-[70%]' : ''} transition-all duration-300`}>
        {/* Header Block */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight text-blue-700 font-sans">
              Gestion des Visites
            </h2>
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 mt-1">
              <span>Admin</span>
              <span>&gt;</span>
              <span className="text-blue-600">Planning de visites</span>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-48 sm:w-56">
              <Input
                icon={<Search className="h-4.5 w-4.5 text-slate-400" />}
                placeholder="Rechercher ID ou Délégué..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="border-slate-100 bg-white hover:bg-slate-50 text-xs py-2"
              />
            </div>
            
            <div className="flex items-center bg-white border border-slate-100 rounded-xl px-3 py-2 text-[12.5px] font-bold text-slate-700 cursor-pointer">
              <Calendar className="h-4 w-4 mr-2 text-slate-400" />
              <select
                value={selectedDateFilter}
                onChange={(e) => setSelectedDateFilter(e.target.value)}
                className="bg-transparent border-none focus:outline-none cursor-pointer text-slate-700"
              >
                <option value="Aujourd'hui">Aujourd&apos;hui</option>
                <option value="Hier">Hier</option>
                <option value="Cette semaine">Cette semaine</option>
              </select>
            </div>

            <Button 
              variant="primary" 
              size="sm" 
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-2"
            >
              <Plus className="h-4 w-4" />
              Nouvelle Visite
            </Button>
          </div>
        </div>

        {/* KPIs row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {/* KPI 1 */}
          <Card className="p-5 bg-white border border-slate-100 flex items-center gap-4 shadow-xs">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
              <Calendar className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Visites du jour</span>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-2xl font-black text-slate-800">{stats.totalCount}</span>
                <span className="text-[10px] font-extrabold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full">+12% vs hier</span>
              </div>
            </div>
          </Card>

          {/* KPI 2 */}
          <Card className="p-5 bg-white border border-slate-100 flex items-center gap-4 shadow-xs">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Taux de complétion</span>
              <div className="flex items-baseline gap-2 mt-0.5 mb-1.5">
                <span className="text-2xl font-black text-slate-800">{stats.completionRate}%</span>
              </div>
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${stats.completionRate}%` }}></div>
              </div>
            </div>
          </Card>

          {/* KPI 3 */}
          <Card className="p-5 bg-white border border-slate-100 flex items-center gap-4 shadow-xs">
            <div className="p-3 bg-rose-50 text-rose-600 rounded-2xl">
              <AlertCircle className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Alertes (hors zone)</span>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-2xl font-black text-slate-800">0{stats.alertCount}</span>
                <span className="text-[10px] font-extrabold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded-full">Attention requise</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Journal Section Table */}
        <Card className="bg-white border border-slate-100 shadow-xs overflow-hidden">
          {/* Table Header Filter controls */}
          <div className="px-6 py-4.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/20">
            <h3 className="text-[15px] font-extrabold text-slate-800">
              Journal des Opérations
            </h3>
            <div className="flex items-center gap-2">
              <button className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 border-none bg-transparent cursor-pointer">
                <Filter className="h-4 w-4" />
              </button>
              <button className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 border-none bg-transparent cursor-pointer">
                <Download className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  <th className="px-6 py-4 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Délégué</th>
                  <th className="px-6 py-4 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Cible (Médecin/Pharmacie)</th>
                  <th className="px-6 py-4 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Date &amp; Heure</th>
                  <th className="px-6 py-4 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Statut</th>
                  <th className="px-6 py-4 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider text-center">GPS</th>
                  <th className="px-6 py-4 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredVisits.length > 0 ? (
                  filteredVisits.map((visit) => {
                    const isSelected = visit.id === selectedVisitId;
                    const isAlert = visit.status === 'Signalée';
                    
                    // Row backgrounds
                    let rowBgClass = 'hover:bg-slate-50/50 transition-colors';
                    if (isAlert) {
                      rowBgClass = 'bg-rose-50/20 hover:bg-rose-50/30 border-l-4 border-rose-500 transition-colors';
                    } else if (isSelected) {
                      rowBgClass = 'bg-blue-50/20 hover:bg-blue-50/30 transition-colors';
                    }

                    // Statut badges
                    const statusBadgeClass = 
                      visit.status === 'Terminée' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                      visit.status === 'En cours' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                      visit.status === 'Signalée' ? 'bg-rose-50 text-rose-600 border-rose-100 font-extrabold animate-pulse' :
                      'bg-slate-100 text-slate-600 border-slate-200';

                    // GPS indicator icons
                    let gpsIcon = <Clock className="h-4.5 w-4.5 text-slate-400" />;
                    if (visit.gpsStatus === 'ok') {
                      gpsIcon = <CheckCircle className="h-4.5 w-4.5 text-emerald-500" />;
                    } else if (visit.gpsStatus === 'tracking') {
                      gpsIcon = <MapPin className="h-4.5 w-4.5 text-slate-400" />;
                    } else if (visit.gpsStatus === 'alert') {
                      gpsIcon = <AlertCircle className="h-4.5 w-4.5 text-rose-500 animate-bounce" />;
                    }

                    return (
                      <tr 
                        key={visit.id} 
                        className={`group cursor-pointer ${rowBgClass}`}
                        onClick={() => setSelectedVisitId(visit.id)}
                      >
                        {/* Delegate */}
                        <td className="px-6 py-4.5">
                          <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-full overflow-hidden border border-slate-100 bg-slate-100 flex items-center justify-center shrink-0">
                              {visit.repAvatar ? (
                                <img src={visit.repAvatar} alt={visit.repName} className="h-full w-full object-cover" />
                              ) : (
                                <span className="text-[11px] font-extrabold text-slate-500 uppercase">
                                  {visit.repName.split(' ').map(n => n[0]).join('')}
                                </span>
                              )}
                            </div>
                            <div>
                              <span className="block text-[13px] font-extrabold text-slate-800 leading-tight">
                                {visit.repName}
                              </span>
                              <span className="block text-[10px] font-bold text-slate-400 mt-0.5">
                                {visit.repSector}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Target Doctor / Pharmacy */}
                        <td className="px-6 py-4.5">
                          <div>
                            <span className="block text-[13px] font-bold text-slate-700 leading-tight">
                              {visit.targetName}
                            </span>
                            <span className="block text-[10.5px] font-medium text-slate-400 mt-0.5">
                              {visit.targetDetails}
                            </span>
                          </div>
                        </td>

                        {/* Date & Time */}
                        <td className="px-6 py-4.5">
                          <div>
                            <span className="block text-[12.5px] font-bold text-slate-700 leading-tight">
                              {visit.dateStr}
                            </span>
                            <span className="block text-[10.5px] font-medium text-slate-400 mt-0.5">
                              {visit.timeStr}
                            </span>
                          </div>
                        </td>

                        {/* Status badge */}
                        <td className="px-6 py-4.5">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${statusBadgeClass}`}>
                            {visit.status}
                          </span>
                        </td>

                        {/* GPS */}
                        <td className="px-6 py-4.5 text-center">
                          <div className="flex justify-center">
                            {gpsIcon}
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="px-6 py-4.5 text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="flex justify-end gap-1.5 opacity-80 group-hover:opacity-100 transition-opacity">
                            {visit.status === 'Planifiée' ? (
                              <>
                                <button 
                                  onClick={() => triggerActionMessage(`Modification de la planification pour ${visit.repName}…`)}
                                  className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-slate-100 rounded-lg transition-colors border-none bg-transparent cursor-pointer"
                                >
                                  <Edit2 className="h-4 w-4" />
                                </button>
                                <button 
                                  onClick={() => handleDeleteVisit(visit.id, visit.repName)}
                                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded-lg transition-colors border-none bg-transparent cursor-pointer"
                                >
                                  <X className="h-4 w-4" />
                                </button>
                              </>
                            ) : (
                              <>
                                <button 
                                  onClick={() => setSelectedVisitId(visit.id)}
                                  className={`p-1.5 rounded-lg transition-colors border-none bg-transparent cursor-pointer ${
                                    isSelected ? 'text-blue-600 bg-blue-50/50' : 'text-slate-400 hover:text-blue-600 hover:bg-slate-100'
                                  }`}
                                >
                                  <Eye className="h-4 w-4" />
                                </button>
                                
                                {visit.status === 'En cours' && (
                                  <button 
                                    onClick={() => handleApproveReport(visit.id)}
                                    className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-slate-100 rounded-lg transition-colors border-none bg-transparent cursor-pointer"
                                  >
                                    <Check className="h-4 w-4" />
                                  </button>
                                )}
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-slate-400 text-[14px]">
                      Aucune opération enregistrée.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Footer pagination */}
          <div className="px-6 py-4.5 border-t border-slate-100 flex items-center justify-between bg-slate-50/20">
            <span className="text-[12px] font-bold text-slate-400">
              Affichage de 1-4 sur 1 432 visites
            </span>
            <div className="flex items-center gap-1.5">
              <button className="p-2 rounded-lg border border-slate-200 text-slate-400 disabled:opacity-40 bg-white cursor-pointer">
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button className="h-8.5 w-8.5 text-[12.5px] font-bold rounded-lg bg-blue-600 text-white border-blue-600 shadow-sm flex items-center justify-center cursor-pointer">1</button>
              <button className="h-8.5 w-8.5 text-[12.5px] font-bold rounded-lg border border-slate-200 text-slate-700 bg-white flex items-center justify-center cursor-pointer">2</button>
              <button className="h-8.5 w-8.5 text-[12.5px] font-bold rounded-lg border border-slate-200 text-slate-700 bg-white flex items-center justify-center cursor-pointer">3</button>
              <span className="text-slate-400 text-xs">...</span>
              <button className="h-8.5 w-8.5 text-[12.5px] font-bold rounded-lg border border-slate-200 text-slate-700 bg-white flex items-center justify-center cursor-pointer">144</button>
              <button className="p-2 rounded-lg border border-slate-200 text-slate-700 bg-white cursor-pointer">
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </Card>
      </div>

      {/* Right sliding panel - Visit Details drawer */}
      {selectedVisit && (
        <div className="w-full lg:w-80 shrink-0 bg-white border border-slate-100 rounded-3xl p-6 shadow-xl flex flex-col justify-between h-auto self-start animate-in slide-in-from-right-8 duration-300">
          <div>
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-50 pb-3 mb-5">
              <h3 className="text-[16px] font-extrabold text-slate-800">
                Détails de la Visite
              </h3>
              <button 
                onClick={() => setSelectedVisitId(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50 border-none bg-transparent cursor-pointer"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="space-y-5">
              {/* Map container */}
              <div>
                <span className="text-[9.5px] font-extrabold text-slate-400 tracking-wider uppercase block mb-2">Localisation en temps réel</span>
                <div className="bg-slate-50 border border-slate-100 rounded-2xl overflow-hidden h-40 relative">
                  <svg className="w-full h-full select-none" viewBox="0 0 300 160">
                    {/* Water bodies (Seine river mockup) */}
                    <path d="M -10 60 Q 80 50 140 80 T 310 90 L 310 110 Q 200 100 140 95 T -10 80 Z" fill="#e0f2fe" opacity="0.8" />
                    
                    {/* Road mockup lines */}
                    <line x1="20" y1="10" x2="280" y2="150" stroke="#e2e8f0" strokeWidth="1.5" />
                    <line x1="260" y1="10" x2="40" y2="150" stroke="#e2e8f0" strokeWidth="1.5" />
                    <line x1="140" y1="10" x2="140" y2="150" stroke="#e2e8f0" strokeWidth="1.5" />
                    <line x1="20" y1="80" x2="280" y2="80" stroke="#e2e8f0" strokeWidth="1.5" />
                    
                    {/* Pulsing Target Dot */}
                    {selectedVisit.coordinates && (
                      <g>
                        <circle cx={selectedVisit.coordinates.x} cy={selectedVisit.coordinates.y} r="10" fill="#3b82f6" fillOpacity="0.25" className="animate-ping" style={{ transformOrigin: `${selectedVisit.coordinates.x}px ${selectedVisit.coordinates.y}px` }} />
                        <circle cx={selectedVisit.coordinates.x} cy={selectedVisit.coordinates.y} r="5" fill="#3b82f6" stroke="#ffffff" strokeWidth="1.5" />
                      </g>
                    )}
                  </svg>
                </div>
              </div>

              {/* GPS Conformity Control Section */}
              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 space-y-3">
                <span className="text-[9.5px] font-extrabold text-slate-400 tracking-wider uppercase block">Contrôle de Conformité GPS</span>
                
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-450">GPS Théorique :</span>
                    <span className="font-bold text-slate-700">
                      {selectedVisit.expectedLatitude ? `${selectedVisit.expectedLatitude.toFixed(5)}, ${selectedVisit.expectedLongitude?.toFixed(5)}` : 'Non défini'}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-450">GPS Checkout Réel :</span>
                    <span className="font-bold text-slate-700">
                      {selectedVisit.checkOutLatitude ? `${selectedVisit.checkOutLatitude.toFixed(5)}, ${selectedVisit.checkOutLongitude?.toFixed(5)}` : 'En attente'}
                    </span>
                  </div>

                  <div className="border-t border-slate-200/60 pt-2 flex justify-between items-center">
                    <span className="text-slate-450">Écart mesuré :</span>
                    {selectedVisit.status === 'Planifiée' ? (
                      <span className="font-bold text-slate-400 italic">En attente</span>
                    ) : selectedVisit.status === 'En cours' ? (
                      <span className="font-bold text-blue-600 animate-pulse">En cours de suivi...</span>
                    ) : selectedVisit.deviationDistance !== undefined ? (
                      <span className={`font-black ${selectedVisit.deviationDistance > 100 ? 'text-red-600' : 'text-emerald-600'}`}>
                        {selectedVisit.deviationDistance >= 1000 
                          ? `${(selectedVisit.deviationDistance / 1000).toFixed(2)} km` 
                          : `${selectedVisit.deviationDistance} m`}
                      </span>
                    ) : (
                      <span className="font-bold text-slate-400">Non disponible</span>
                    )}
                  </div>

                  {/* Conformity diagnostic badge */}
                  <div className="pt-1">
                    {selectedVisit.status === 'Planifiée' || selectedVisit.status === 'En cours' ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-slate-100 text-slate-500 border border-slate-200">
                        Checkout non effectué
                      </span>
                    ) : selectedVisit.deviationDistance !== undefined ? (
                      selectedVisit.deviationDistance > 100 ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-red-50 text-red-600 border border-red-100">
                          <AlertCircle className="h-3 w-3 shrink-0" />
                          Alerte Écart Itinéraire
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100">
                          <CheckCircle2 className="h-3 w-3 shrink-0" />
                          Position Conforme
                        </span>
                      )
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-amber-50 text-amber-600 border border-amber-100">
                        GPS absent (Rapport papier)
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Report Description */}
              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4">
                <span className="text-[9.5px] font-extrabold text-slate-400 tracking-wider uppercase block mb-1">Rapport de visite</span>
                <p className="text-[12px] text-slate-600 font-medium italic leading-relaxed">
                  &ldquo;{selectedVisit.report || 'Aucun compte rendu rédigé par le délégué.'}&rdquo;
                </p>
              </div>

              {/* Stats parameters */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3">
                  <span className="text-[9.5px] font-bold text-slate-400 uppercase">Durée</span>
                  <span className="block text-sm font-extrabold text-slate-800 mt-0.5">{selectedVisit.duration}</span>
                </div>
                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3 flex flex-col justify-between">
                  <span className="text-[9.5px] font-bold text-slate-400 uppercase">Signature</span>
                  <span className="flex items-center gap-1 text-[12.5px] font-extrabold text-emerald-600 mt-0.5">
                    {selectedVisit.signatureCaptured ? (
                      <>
                        <Check className="h-4 w-4 shrink-0" />
                        Capturée
                      </>
                    ) : (
                      <span className="text-slate-400 font-semibold">Absente</span>
                    )}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Action buttons footer */}
          <div className="space-y-2 mt-6 pt-4 border-t border-slate-50">
            {selectedVisit.status !== 'Terminée' && (
              <button 
                onClick={() => handleApproveReport(selectedVisit.id)}
                className="w-full bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white border-none py-3 rounded-2xl text-[13px] font-bold transition-all cursor-pointer flex items-center justify-center"
              >
                Approuver le Rapport
              </button>
            )}
            
            {selectedVisit.status !== 'Signalée' && (
              <button 
                onClick={() => handleSignalReport(selectedVisit.id)}
                className="w-full bg-red-600 hover:bg-red-700 active:scale-95 text-white border-none py-3 rounded-2xl text-[13px] font-bold transition-all cursor-pointer flex items-center justify-center"
              >
                Signaler une Anomalie
              </button>
            )}

            <button 
              onClick={() => {
                setNotifiedRepName(selectedVisit.repName);
                setNotifiedVisitId(selectedVisit.id);
                setShowNotificationModal(true);
              }}
              className="w-full bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-200 py-3 rounded-2xl text-[13px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              Contacter le Délégué
            </button>
          </div>
        </div>
      )}

      {/* Add Visit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-100 rounded-3xl w-full max-w-md p-7 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <h3 className="text-lg font-bold text-slate-800">Planifier une Visite</h3>
              <button 
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors border-none bg-transparent cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddVisitSubmit} className="space-y-4">
              <div>
                <Input
                  label="Délégué affecté"
                  required
                  placeholder="Ex: Jean Dupont"
                  value={newRepName}
                  onChange={(e) => setNewRepName(e.target.value)}
                  className="border-slate-200 bg-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">Secteur</label>
                <select
                  value={newRepSector}
                  onChange={(e) => setNewRepSector(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                >
                  <option value="Secteur : Nord-Est">Secteur : Nord-Est</option>
                  <option value="Secteur : Paris Centre">Secteur : Paris Centre</option>
                  <option value="Secteur : Sud-Ouest">Secteur : Sud-Ouest</option>
                  <option value="Secteur : Lyon Est">Secteur : Lyon Est</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Input
                    label="Établissement (Cible)"
                    required
                    placeholder="Ex: Clinique du Parc"
                    value={newTargetName}
                    onChange={(e) => setNewTargetName(e.target.value)}
                    className="border-slate-200 bg-white"
                  />
                </div>

                <div>
                  <Input
                    label="Détail Cible"
                    placeholder="Ex: Dr. Leroy (Cardio)"
                    value={newTargetDetails}
                    onChange={(e) => setNewTargetDetails(e.target.value)}
                    className="border-slate-200 bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Input
                    label="Heure de rendez-vous"
                    required
                    placeholder="Ex: 10:00 - 10:45"
                    value={newTimeStr}
                    onChange={(e) => setNewTimeStr(e.target.value)}
                    className="border-slate-200 bg-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Statut Initial</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as VisitRecord['status'])}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  >
                    <option value="Planifiée">Planifiée</option>
                    <option value="En cours">En cours</option>
                    <option value="Terminée">Terminée</option>
                    <option value="Signalée">Signalée</option>
                  </select>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-5 mt-6 flex justify-end gap-3">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setShowAddModal(false)}
                  className="border-slate-200 hover:bg-slate-50 text-slate-700"
                >
                  Annuler
                </Button>
                <Button 
                  type="submit" 
                  variant="primary"
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  Planifier
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Contact Delegate (Notification) Modal */}
      {showNotificationModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-100 rounded-3xl w-full max-w-md p-7 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <div>
                <h3 className="text-lg font-bold text-slate-800">Contacter le Délégué</h3>
                <span className="text-xs font-semibold text-slate-400">Destinataire : {notifiedRepName}</span>
              </div>
              <button 
                onClick={() => setShowNotificationModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors border-none bg-transparent cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSendNotificationSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">Message de notification</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Écrivez votre message ici (ex: Votre position GPS présente un écart important avec l'adresse théorique de l'établissement. Merci de justifier.)"
                  value={notificationMessage}
                  onChange={(e) => setNotificationMessage(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-805 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none"
                />
              </div>

              <div className="border-t border-slate-100 pt-5 mt-6 flex justify-end gap-3">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setShowNotificationModal(false)}
                  className="border-slate-200 hover:bg-slate-50 text-slate-700"
                >
                  Annuler
                </Button>
                <Button 
                  type="submit" 
                  variant="primary"
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  Envoyer la Notification
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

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
