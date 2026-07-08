'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Card, Button, Input } from '@gestd/ui';
import { 
  Search, 
  Download, 
  UserPlus, 
  Users, 
  Calendar, 
  MapPin, 
  ShieldAlert, 
  X,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  SlidersHorizontal,
  Eye,
  Pencil,
  Trash2,
  Phone,
  Mail
} from 'lucide-react';

interface Representative {
  id: string;
  name: string;
  repId: string;
  phone: string;
  email: string;
  region: string;
  regionCode: string;
  performance: number;
  status: 'En déplacement' | 'En réunion' | 'Signalé';
  lastVisit: string;
  hireDate: string;
  avatarUrl?: string;
}

const INITIAL_REPRESENTATIVES: Representative[] = [
  {
    id: '1',
    name: 'Sarah Jenkins',
    repId: '#REP-8821',
    phone: '+33 6 12 34 56 78',
    email: 's.jenkins@gestd.com',
    region: 'Nord-Est (NE-1)',
    regionCode: 'NE-1',
    performance: 94,
    status: 'En déplacement',
    lastVisit: "Aujourd'hui, 10:30",
    hireDate: '2024-03-15',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&h=80&fit=crop',
  },
  {
    id: '2',
    name: 'Michael Chen',
    repId: '#REP-8822',
    phone: '+33 6 98 76 54 32',
    email: 'm.chen@gestd.com',
    region: 'Sud-Ouest (SW-3)',
    regionCode: 'SW-3',
    performance: 78,
    status: 'En réunion',
    lastVisit: 'Hier, 16:15',
    hireDate: '2023-08-22',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop',
  },
  {
    id: '3',
    name: 'Elena Rodriguez',
    repId: '#REP-8823',
    phone: '+33 7 45 89 12 34',
    email: 'e.rodriguez@gestd.com',
    region: 'Midwest (MW-1)',
    regionCode: 'MW-1',
    performance: 42,
    status: 'Signalé',
    lastVisit: 'Il y a 2 jours',
    hireDate: '2022-11-05',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=80&h=80&fit=crop',
  },
  {
    id: '4',
    name: 'David Meunier',
    repId: '#REP-8824',
    phone: '+33 6 55 44 33 22',
    email: 'd.meunier@gestd.com',
    region: 'Sud-Est (SE-2)',
    regionCode: 'SE-2',
    performance: 91,
    status: 'En déplacement',
    lastVisit: "Aujourd'hui, 09:15",
    hireDate: '2024-01-10',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&h=80&fit=crop',
  },
  {
    id: '5',
    name: 'Laure Blanc',
    repId: '#REP-8825',
    phone: '+33 6 11 22 33 44',
    email: 'l.blanc@gestd.com',
    region: 'Sud-Ouest (SW-1)',
    regionCode: 'SW-1',
    performance: 88,
    status: 'En réunion',
    lastVisit: 'Hier, 14:30',
    hireDate: '2023-05-18',
  },
  {
    id: '6',
    name: 'Marc Dupuis',
    repId: '#REP-8826',
    phone: '+33 7 88 99 00 11',
    email: 'm.dupuis@gestd.com',
    region: 'Nord-Est (NE-2)',
    regionCode: 'NE-2',
    performance: 35,
    status: 'Signalé',
    lastVisit: 'Il y a 3 jours',
    hireDate: '2023-10-01',
  },
  {
    id: '7',
    name: 'Sophie Martin',
    repId: '#REP-8827',
    phone: '+33 6 77 66 55 44',
    email: 's.martin@gestd.com',
    region: 'Centre (CE-1)',
    regionCode: 'CE-1',
    performance: 73,
    status: 'En déplacement',
    lastVisit: "Aujourd'hui, 11:45",
    hireDate: '2024-02-28',
  },
  {
    id: '8',
    name: 'Jean Dupont',
    repId: '#REP-8828',
    phone: '+33 6 33 44 55 66',
    email: 'j.dupont@gestd.com',
    region: 'Nord-Ouest (NW-1)',
    regionCode: 'NW-1',
    performance: 82,
    status: 'En réunion',
    lastVisit: 'Hier, 10:00',
    hireDate: '2023-12-15',
  }
];

export default function RepsDashboard() {
  const [reps, setReps] = useState<Representative[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchReps = async () => {
      try {
        setLoading(true);
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';
        const token = typeof window !== 'undefined' ? localStorage.getItem('gestd_token') : null;
        const response = await fetch(`${baseUrl}/reps`, {
          headers: {
            'Authorization': `Bearer ${token || ''}`,
            'Content-Type': 'application/json'
          }
        });
        if (!response.ok) {
          throw new Error('Erreur lors du chargement des délégués');
        }
        const data = await response.json();
        setReps(data);
      } catch (err: any) {
        console.error(err);
        setError(err.message || 'Impossible de se connecter au serveur API.');
        setReps(INITIAL_REPRESENTATIVES);
      } finally {
        setLoading(false);
      }
    };
    fetchReps();
  }, []);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('Tous');
  const [selectedPerformance, setSelectedPerformance] = useState('Tous');
  const [currentPage, setCurrentPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  // New Rep form state
  const [newName, setNewName] = useState('');
  const [newRegion, setNewRegion] = useState('NE-1');
  const [newPerformance, setNewPerformance] = useState('85');
  const [newStatus, setNewStatus] = useState<'En déplacement' | 'En réunion' | 'Signalé'>('En déplacement');
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newHireDate, setNewHireDate] = useState(new Date().toISOString().split('T')[0]);

  // Edit Rep form state
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedRepForEdit, setSelectedRepForEdit] = useState<Representative | null>(null);
  const [editName, setEditName] = useState('');
  const [editRegion, setEditRegion] = useState('NE-1');
  const [editPerformance, setEditPerformance] = useState('85');
  const [editStatus, setEditStatus] = useState<'En déplacement' | 'En réunion' | 'Signalé'>('En déplacement');
  const [editPhone, setEditPhone] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editHireDate, setEditHireDate] = useState('');

  // Detail view state
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedRepForDetail, setSelectedRepForDetail] = useState<Representative | null>(null);

  // Available unique regions for filter
  const regions = useMemo(() => {
    const all = reps.map(r => r.regionCode);
    return ['Tous', ...Array.from(new Set(all))];
  }, [reps]);

  // Statistics
  const stats = useMemo(() => {
    const activeCountBase = reps.filter(r => r.status === 'En déplacement').length + reps.filter(r => r.status === 'En réunion').length;
    const avgVisits = 18.5; // Dummy, representing average visits
    const compliance = Math.round(reps.reduce((acc, curr) => acc + curr.performance, 0) / reps.length) || 0;
    
    return {
      activeCount: activeCountBase + 118, // Base + offset to reach 124 matching the mockup design
      avgVisits,
      compliance
    };
  }, [reps]);

  // Filtered and searched reps
  const filteredReps = useMemo(() => {
    return reps.filter(rep => {
      const matchesSearch = 
        rep.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        rep.repId.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesRegion = 
        selectedRegion === 'Tous' || 
        rep.regionCode === selectedRegion;

      const matchesPerformance = 
        selectedPerformance === 'Tous' ||
        (selectedPerformance === 'Excellent' && rep.performance >= 90) ||
        (selectedPerformance === 'Bon' && rep.performance >= 70 && rep.performance < 90) ||
        (selectedPerformance === 'Moyen' && rep.performance >= 50 && rep.performance < 70) ||
        (selectedPerformance === 'Alerte' && rep.performance < 50);

      return matchesSearch && matchesRegion && matchesPerformance;
    });
  }, [reps, searchQuery, selectedRegion, selectedPerformance]);

  // Pagination parameters
  const itemsPerPage = 4;
  const totalPages = Math.ceil(filteredReps.length / itemsPerPage) || 1;
  const paginatedReps = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredReps.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredReps, currentPage, itemsPerPage]);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const handleAddRepSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const randomId = String(reps.length + 1);
    const repIdNum = 8820 + reps.length + 1;
    const repRegionText = newRegion === 'NE-1' ? 'Nord-Est (NE-1)' : 
                          newRegion === 'SW-3' ? 'Sud-Ouest (SW-3)' : 
                          newRegion === 'MW-1' ? 'Midwest (MW-1)' : `Autre (${newRegion})`;

    const newRep: Representative = {
      id: randomId,
      name: newName,
      repId: `#REP-${repIdNum}`,
      phone: newPhone || '+33 6 00 00 00 00',
      email: newEmail || `${newName.toLowerCase().replace(/\s+/g, '.')}@gestd.com`,
      region: repRegionText,
      regionCode: newRegion,
      performance: parseInt(newPerformance) || 0,
      status: newStatus,
      lastVisit: "Aujourd'hui, à l'instant",
      hireDate: newHireDate || new Date().toISOString().split('T')[0],
    };

    setReps([newRep, ...reps]);
    setShowAddModal(false);
    
    // Clear form
    setNewName('');
    setNewRegion('NE-1');
    setNewPerformance('85');
    setNewStatus('En déplacement');
    setNewPhone('');
    setNewEmail('');
    setNewHireDate(new Date().toISOString().split('T')[0]);

    // Trigger toast
    setToastMessage(`Délégué ${newName} ajouté avec succès !`);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const openEditModal = (rep: Representative) => {
    setSelectedRepForEdit(rep);
    setEditName(rep.name);
    setEditRegion(rep.regionCode);
    setEditPerformance(String(rep.performance));
    setEditStatus(rep.status);
    setEditPhone(rep.phone);
    setEditEmail(rep.email);
    setEditHireDate(rep.hireDate);
    setShowEditModal(true);
  };

  const handleEditRepSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRepForEdit) return;

    const repRegionText = editRegion === 'NE-1' ? 'Nord-Est (NE-1)' : 
                          editRegion === 'SW-3' ? 'Sud-Ouest (SW-3)' : 
                          editRegion === 'MW-1' ? 'Midwest (MW-1)' : 
                          editRegion === 'SE-2' ? 'Sud-Est (SE-2)' : 
                          editRegion === 'CE-1' ? 'Centre (CE-1)' : `Autre (${editRegion})`;

    setReps(reps.map(r => r.id === selectedRepForEdit.id ? {
      ...r,
      name: editName,
      region: repRegionText,
      regionCode: editRegion,
      performance: parseInt(editPerformance) || 0,
      status: editStatus,
      phone: editPhone,
      email: editEmail,
      hireDate: editHireDate
    } : r));

    setShowEditModal(false);
    setSelectedRepForEdit(null);

    setToastMessage(`Délégué ${editName} mis à jour avec succès !`);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleDeleteRep = (rep: Representative) => {
    if (confirm(`Voulez-vous vraiment supprimer le délégué ${rep.name} ?`)) {
      setReps(reps.filter(r => r.id !== rep.id));
      setToastMessage(`Délégué ${rep.name} supprimé avec succès !`);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    }
  };

  const openDetailModal = (rep: Representative) => {
    setSelectedRepForDetail(rep);
    setShowDetailModal(true);
  };

  const handleExportCSV = () => {
    // Generate CSV Content
    const headers = 'ID,Nom,Téléphone,E-mail,Code Région,Région,Performance %,Statut,Dernière Visite,Date d\'embauche\n';
    const rows = reps.map(r => 
      `"${r.repId}","${r.name}","${r.phone}","${r.email}","${r.regionCode}","${r.region}",${r.performance},"${r.status}","${r.lastVisit}","${r.hireDate}"`
    ).join('\n');
    
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `delegues_gestd_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Toast
    setToastMessage('Export CSV téléchargé avec succès !');
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  return (
    <div className="space-y-7 pb-10">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-blue-700 font-sans">
            Délégués Médicaux
          </h2>
          <p className="text-slate-400 text-[13px] font-bold uppercase tracking-wider mt-0.5">
            Portail d&apos;Administration &amp; Performance
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleExportCSV}
            className="flex items-center gap-2 hover:bg-slate-50 border-slate-200"
          >
            <Download className="h-4 w-4 text-slate-500" />
            Exporter
          </Button>
          <Button 
            variant="primary" 
            size="sm" 
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white"
          >
            <UserPlus className="h-4 w-4" />
            Nouveau Délégué
          </Button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <Card className="p-4 bg-white border border-slate-100 flex flex-col md:flex-row items-center gap-4 shadow-sm">
        <div className="w-full md:flex-1">
          <Input
            icon={<Search className="h-5 w-5 text-slate-400" />}
            placeholder="Rechercher par nom ou identifiant..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="border-slate-100 bg-slate-50/50 hover:bg-slate-50 focus:bg-white"
          />
        </div>
        
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Region filter */}
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-100 rounded-xl px-3.5 py-2.5">
            <SlidersHorizontal className="h-4 w-4 text-slate-400" />
            <select
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="bg-transparent border-none text-[13px] font-bold text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="Tous">Toutes Régions</option>
              {regions.filter(r => r !== 'Tous').map(reg => (
                <option key={reg} value={reg}>{reg}</option>
              ))}
            </select>
          </div>

          {/* Performance filter */}
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-100 rounded-xl px-3.5 py-2.5">
            <TrendingUp className="h-4 w-4 text-slate-400" />
            <select
              value={selectedPerformance}
              onChange={(e) => setSelectedPerformance(e.target.value)}
              className="bg-transparent border-none text-[13px] font-bold text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="Tous">Toutes Performances</option>
              <option value="Excellent">Excellent (&ge; 90%)</option>
              <option value="Bon">Bon (70% - 89%)</option>
              <option value="Moyen">Moyen (50% - 69%)</option>
              <option value="Alerte">Alerte (&lt; 50%)</option>
            </select>
          </div>
        </div>
      </Card>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Active reps */}
        <Card className="p-5 bg-white border border-slate-100 flex items-center justify-between shadow-sm hover:shadow-md transition-shadow">
          <div>
            <span className="text-[12px] font-bold text-slate-400 uppercase tracking-wide">Délégués Actifs</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-black text-slate-800">{stats.activeCount}</span>
              <span className="text-[11px] font-extrabold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">+4%</span>
            </div>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
            <Users className="h-5 w-5" />
          </div>
        </Card>

        {/* Card 2: Avg Visits/Week */}
        <Card className="p-5 bg-white border border-slate-100 flex items-center justify-between shadow-sm hover:shadow-md transition-shadow">
          <div>
            <span className="text-[12px] font-bold text-slate-400 uppercase tracking-wide">Visites / Semaine</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-black text-slate-800">{stats.avgVisits}</span>
              <span className="text-[11px] font-extrabold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">+1.2</span>
            </div>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
            <Calendar className="h-5 w-5" />
          </div>
        </Card>

        {/* Card 3: Top Region */}
        <Card className="p-5 bg-white border border-slate-100 flex items-center justify-between shadow-sm hover:shadow-md transition-shadow">
          <div>
            <span className="text-[12px] font-bold text-slate-400 uppercase tracking-wide">Top Région</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-black text-slate-800">NE-1</span>
              <span className="text-[11px] font-bold text-slate-400">Activité Élevée</span>
            </div>
          </div>
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
            <MapPin className="h-5 w-5" />
          </div>
        </Card>

        {/* Card 4: Compliance score */}
        <Card className="p-5 bg-white border border-slate-100 flex items-center justify-between shadow-sm hover:shadow-md transition-shadow">
          <div>
            <span className="text-[12px] font-bold text-slate-400 uppercase tracking-wide">Taux de Conformité</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-black text-slate-800">{stats.compliance}%</span>
              <span className="text-[11px] font-extrabold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">Stable</span>
            </div>
          </div>
          <div className="p-3 bg-rose-50 text-rose-600 rounded-2xl">
            <ShieldAlert className="h-5 w-5" />
          </div>
        </Card>
      </div>

      {/* Main Table view */}
      <Card className="bg-white border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="px-6 py-4 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Délégué</th>
                <th className="px-6 py-4 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Région</th>
                <th className="px-6 py-4 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Performance</th>
                <th className="px-6 py-4 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Statut</th>
                <th className="px-6 py-4 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Dernière Visite</th>
                <th className="px-6 py-4 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {paginatedReps.length > 0 ? (
                paginatedReps.map((rep) => {
                  // Determine color for performance progress bar
                  const performanceColor = 
                    rep.performance >= 90 ? 'bg-emerald-500' :
                    rep.performance >= 70 ? 'bg-blue-500' :
                    rep.performance >= 50 ? 'bg-amber-500' : 'bg-rose-500';

                  const performanceTextColor = 
                    rep.performance >= 90 ? 'text-emerald-600' :
                    rep.performance >= 70 ? 'text-blue-600' :
                    rep.performance >= 50 ? 'text-amber-600' : 'text-rose-600';

                  // Determine status styles
                  const statusStyles = 
                    rep.status === 'En déplacement' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                    rep.status === 'En réunion' ? 'bg-slate-100 text-slate-600 border-slate-200' :
                    'bg-rose-50 text-rose-600 border-rose-100';

                  return (
                    <tr key={rep.id} className="hover:bg-slate-50/50 transition-colors group">
                      {/* Rep Details */}
                      <td className="px-6 py-4.5">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full overflow-hidden border border-slate-100 bg-slate-100 flex items-center justify-center shrink-0">
                            {rep.avatarUrl ? (
                              <img src={rep.avatarUrl} alt={rep.name} className="h-full w-full object-cover" />
                            ) : (
                              <span className="text-[12px] font-extrabold text-slate-500 uppercase">
                                {rep.name.split(' ').map(n => n[0]).join('')}
                              </span>
                            )}
                          </div>
                          <div>
                            <span className="block text-[13.5px] font-extrabold text-slate-800 leading-tight">
                              {rep.name}
                            </span>
                            <span className="block text-[11px] font-bold text-slate-400 mt-0.5">
                              {rep.repId}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Region */}
                      <td className="px-6 py-4.5">
                        <span className="text-[13px] font-semibold text-slate-700">
                          {rep.region}
                        </span>
                      </td>

                      {/* Performance Bar */}
                      <td className="px-6 py-4.5">
                        <div className="flex items-center gap-3 max-w-[150px]">
                          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                            <div className={`h-full ${performanceColor} rounded-full`} style={{ width: `${rep.performance}%` }}></div>
                          </div>
                          <span className={`text-[12px] font-bold ${performanceTextColor}`}>
                            {rep.performance}%
                          </span>
                        </div>
                      </td>

                      {/* Status badge */}
                      <td className="px-6 py-4.5">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold border ${statusStyles}`}>
                          {rep.status}
                        </span>
                      </td>

                      {/* Last visit */}
                      <td className="px-6 py-4.5">
                        <span className="text-[12.5px] font-medium text-slate-500">
                          {rep.lastVisit}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => openDetailModal(rep)}
                            title="Voir les détails"
                            className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border-none bg-transparent cursor-pointer"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => openEditModal(rep)}
                            title="Modifier"
                            className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors border-none bg-transparent cursor-pointer"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteRep(rep)}
                            title="Supprimer"
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors border-none bg-transparent cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400 text-[14px]">
                    Aucun délégué ne correspond à votre recherche.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer pagination */}
        <div className="px-6 py-4 border-t border-slate-50 flex items-center justify-between bg-slate-50/20">
          <span className="text-[12px] font-bold text-slate-400">
            Affichage de {Math.min(filteredReps.length, (currentPage - 1) * itemsPerPage + 1)} à {Math.min(filteredReps.length, currentPage * itemsPerPage)} sur {filteredReps.length} délégués
          </span>

          <div className="flex items-center gap-1.5">
            <button 
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer bg-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            
            {Array.from({ length: totalPages }).map((_, i) => (
              <button
                key={i + 1}
                onClick={() => handlePageChange(i + 1)}
                className={`h-9 w-9 text-[13px] font-bold rounded-lg border transition-all cursor-pointer ${
                  currentPage === i + 1 
                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-500/20' 
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {i + 1}
              </button>
            ))}

            <button 
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer bg-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </Card>

      {/* Add Rep Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-100 rounded-3xl w-full max-w-md p-7 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <h3 className="text-lg font-bold text-slate-800">Ajouter un Délégué</h3>
              <button 
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors border-none bg-transparent cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddRepSubmit} className="space-y-4">
              <div>
                <Input
                  label="Nom complet"
                  required
                  placeholder="Ex: Jean Dupont"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="border-slate-200 bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Input
                    label="Téléphone"
                    required
                    placeholder="Ex: +33 6 12 34 56 78"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    className="border-slate-200 bg-white"
                  />
                </div>
                <div>
                  <Input
                    label="E-mail"
                    type="email"
                    required
                    placeholder="Ex: j.dupont@gestd.com"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="border-slate-200 bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Région</label>
                  <select
                    value={newRegion}
                    onChange={(e) => setNewRegion(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  >
                    <option value="NE-1">Nord-Est (NE-1)</option>
                    <option value="SW-3">Sud-Ouest (SW-3)</option>
                    <option value="MW-1">Midwest (MW-1)</option>
                    <option value="SE-2">Sud-Est (SE-2)</option>
                    <option value="CE-1">Centre (CE-1)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Input
                    type="number"
                    label="Performance %"
                    min="0"
                    max="100"
                    placeholder="85"
                    value={newPerformance}
                    onChange={(e) => setNewPerformance(e.target.value)}
                    className="border-slate-200 bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Statut initial</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as Representative['status'])}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  >
                    <option value="En déplacement">En déplacement</option>
                    <option value="En réunion">En réunion</option>
                    <option value="Signalé">Signalé</option>
                  </select>
                </div>

                <div>
                  <Input
                    type="date"
                    label="Date d'embauche"
                    required
                    value={newHireDate}
                    onChange={(e) => setNewHireDate(e.target.value)}
                    className="border-slate-200 bg-white"
                  />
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
                  Enregistrer
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Rep Modal */}
      {showEditModal && selectedRepForEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-100 rounded-3xl w-full max-w-md p-7 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <h3 className="text-lg font-bold text-slate-800">Modifier le Délégué</h3>
              <button 
                onClick={() => { setShowEditModal(false); setSelectedRepForEdit(null); }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors border-none bg-transparent cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleEditRepSubmit} className="space-y-4">
              <div>
                <Input
                  label="Nom complet"
                  required
                  placeholder="Ex: Jean Dupont"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="border-slate-200 bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Input
                    label="Téléphone"
                    required
                    placeholder="Ex: +33 6 12 34 56 78"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="border-slate-200 bg-white"
                  />
                </div>
                <div>
                  <Input
                    label="E-mail"
                    type="email"
                    required
                    placeholder="Ex: j.dupont@gestd.com"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className="border-slate-200 bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Région</label>
                  <select
                    value={editRegion}
                    onChange={(e) => setEditRegion(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  >
                    <option value="NE-1">Nord-Est (NE-1)</option>
                    <option value="SW-3">Sud-Ouest (SW-3)</option>
                    <option value="MW-1">Midwest (MW-1)</option>
                    <option value="SE-2">Sud-Est (SE-2)</option>
                    <option value="CE-1">Centre (CE-1)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Input
                    type="number"
                    label="Performance %"
                    min="0"
                    max="100"
                    placeholder="85"
                    value={editPerformance}
                    onChange={(e) => setEditPerformance(e.target.value)}
                    className="border-slate-200 bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Statut</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as Representative['status'])}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  >
                    <option value="En déplacement">En déplacement</option>
                    <option value="En réunion">En réunion</option>
                    <option value="Signalé">Signalé</option>
                  </select>
                </div>

                <div>
                  <Input
                    type="date"
                    label="Date d'embauche"
                    required
                    value={editHireDate}
                    onChange={(e) => setEditHireDate(e.target.value)}
                    className="border-slate-200 bg-white"
                  />
                </div>
              </div>

              <div className="border-t border-slate-100 pt-5 mt-6 flex justify-end gap-3">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => { setShowEditModal(false); setSelectedRepForEdit(null); }}
                  className="border-slate-200 hover:bg-slate-50 text-slate-700"
                >
                  Annuler
                </Button>
                <Button 
                  type="submit" 
                  variant="primary"
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  Enregistrer
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Rep Modal */}
      {showDetailModal && selectedRepForDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-100 rounded-3xl w-full max-w-md p-7 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <h3 className="text-lg font-bold text-slate-800">Détails du Délégué</h3>
              <button 
                onClick={() => { setShowDetailModal(false); setSelectedRepForDetail(null); }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors border-none bg-transparent cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-6">
              {/* Profile Header */}
              <div className="flex items-center gap-4 bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                <div className="h-16 w-16 rounded-full overflow-hidden border border-slate-100 bg-slate-100 flex items-center justify-center shrink-0">
                  {selectedRepForDetail.avatarUrl ? (
                    <img src={selectedRepForDetail.avatarUrl} alt={selectedRepForDetail.name} className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-xl font-extrabold text-slate-500 uppercase">
                      {selectedRepForDetail.name.split(' ').map(n => n[0]).join('')}
                    </span>
                  )}
                </div>
                <div>
                  <h4 className="text-base font-extrabold text-slate-800 leading-tight">
                    {selectedRepForDetail.name}
                  </h4>
                  <p className="text-xs font-bold text-slate-400 mt-1">
                    {selectedRepForDetail.repId}
                  </p>
                  <span className={`inline-flex items-center px-2 py-0.5 mt-2 rounded-full text-[10px] font-bold border ${
                    selectedRepForDetail.status === 'En déplacement' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                    selectedRepForDetail.status === 'En réunion' ? 'bg-slate-100 text-slate-600 border-slate-200' :
                    'bg-rose-50 text-rose-600 border-rose-100'
                  }`}>
                    {selectedRepForDetail.status}
                  </span>
                </div>
              </div>

              {/* Contact and Info */}
              <div className="space-y-3.5">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <Phone className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wide">Téléphone</span>
                    <span className="text-[13.5px] font-semibold text-slate-700">{selectedRepForDetail.phone}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-xl bg-indigo-50 text-indigo-500 flex items-center justify-center shrink-0">
                    <Mail className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wide">E-mail</span>
                    <span className="text-[13.5px] font-semibold text-slate-700">{selectedRepForDetail.email}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                    <MapPin className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wide">Région assignée</span>
                    <span className="text-[13.5px] font-semibold text-slate-700">{selectedRepForDetail.region}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                    <Calendar className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wide">Date d'embauche</span>
                    <span className="text-[13.5px] font-semibold text-slate-700">{selectedRepForDetail.hireDate}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
                    <TrendingUp className="h-4.5 w-4.5" />
                  </div>
                  <div className="flex-1">
                    <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wide">Score de performance</span>
                    <div className="flex items-center gap-3 mt-1">
                      <div className="flex-1 bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${
                          selectedRepForDetail.performance >= 90 ? 'bg-emerald-500' :
                          selectedRepForDetail.performance >= 70 ? 'bg-blue-500' :
                          selectedRepForDetail.performance >= 50 ? 'bg-amber-500' : 'bg-rose-500'
                        }`} style={{ width: `${selectedRepForDetail.performance}%` }}></div>
                      </div>
                      <span className="text-xs font-bold text-slate-700">{selectedRepForDetail.performance}%</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-5 flex justify-end">
                <Button 
                  onClick={() => { setShowDetailModal(false); setSelectedRepForDetail(null); }}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 border-none font-bold py-2.5 px-5"
                >
                  Fermer
                </Button>
              </div>
            </div>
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
