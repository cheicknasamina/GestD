'use client';

import React, { useState, useMemo } from 'react';
import { Card, Button, Input } from '@gestd/ui';
import { 
  ShieldCheck, 
  Users, 
  UserCheck, 
  Plus, 
  Search, 
  Trash2, 
  Pencil, 
  X, 
  Mail, 
  Phone, 
  MapPin, 
  UserPlus,
  AlertCircle
} from 'lucide-react';

interface Supervisor {
  id: string;
  name: string;
  supId: string;
  email: string;
  phone: string;
  regionCodes: string[]; // List of region codes managed
  status: 'Actif' | 'Inactif';
  avatarUrl?: string;
}

interface Delegate {
  name: string;
  regionCode: string;
}

const MOCK_DELEGATES: Delegate[] = [
  { name: 'Sarah Jenkins', regionCode: 'NE-1' },
  { name: 'Michael Chen', regionCode: 'SW-3' },
  { name: 'Elena Rodriguez', regionCode: 'MW-1' },
  { name: 'David Meunier', regionCode: 'SE-2' },
  { name: 'Laure Blanc', regionCode: 'SW-1' },
  { name: 'Marc Dupuis', regionCode: 'NE-2' },
  { name: 'Sophie Martin', regionCode: 'CE-1' },
  { name: 'Jean Dupont', regionCode: 'NW-1' }
];

const INITIAL_SUPERVISORS: Supervisor[] = [
  {
    id: '1',
    name: 'Arthur Vance',
    supId: '#SUP-1021',
    email: 'a.vance@gestd.com',
    phone: '+33 6 88 77 66 55',
    regionCodes: ['NE-1', 'SE-2'],
    status: 'Actif',
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=80&h=80&fit=crop'
  },
  {
    id: '2',
    name: 'Clara Dubois',
    supId: '#SUP-1022',
    email: 'c.dubois@gestd.com',
    phone: '+33 6 55 44 22 11',
    regionCodes: ['SW-3', 'SW-1'],
    status: 'Actif',
    avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=80&h=80&fit=crop'
  },
  {
    id: '3',
    name: 'Samuel N\'goran',
    supId: '#SUP-1023',
    email: 's.ngoran@gestd.com',
    phone: '+33 7 11 22 33 55',
    regionCodes: ['CE-1', 'NW-1'],
    status: 'Actif'
  }
];

export default function SuperviseursPage() {
  const [supervisors, setSupervisors] = useState<Supervisor[]>(INITIAL_SUPERVISORS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('Tous');

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedSupForEdit, setSelectedSupForEdit] = useState<Supervisor | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedSupForDetail, setSelectedSupForDetail] = useState<Supervisor | null>(null);

  // Toast state
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Add Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [regionCodes, setRegionCodes] = useState<string[]>(['NE-1']);
  const [status, setStatus] = useState<'Actif' | 'Inactif'>('Actif');

  // Edit Form State
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editRegionCodes, setEditRegionCodes] = useState<string[]>([]);
  const [editStatus, setEditStatus] = useState<'Actif' | 'Inactif'>('Actif');

  // Helper helper to dynamically resolve delegates occupying regions/zones
  const getDelegatesForRegions = (codes: string[]) => {
    return MOCK_DELEGATES.filter(d => codes.includes(d.regionCode)).map(d => d.name);
  };

  const regions = useMemo(() => {
    return ['Tous', 'NE-1', 'SW-3', 'CE-1', 'MW-1', 'SE-2', 'SW-1', 'NE-2', 'NW-1'];
  }, []);

  const filteredSupervisors = useMemo(() => {
    return supervisors.filter(sup => {
      const matchesSearch = 
        sup.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        sup.supId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sup.email.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesRegion = selectedRegion === 'Tous' || sup.regionCodes.includes(selectedRegion);
      return matchesSearch && matchesRegion;
    });
  }, [supervisors, searchQuery, selectedRegion]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim() || regionCodes.length === 0) return;

    const newSup: Supervisor = {
      id: String(supervisors.length + 1),
      name: name.trim(),
      supId: `#SUP-${1020 + supervisors.length + 1}`,
      email: email.trim(),
      phone: phone.trim(),
      regionCodes,
      status
    };

    setSupervisors([...supervisors, newSup]);
    setShowAddModal(false);

    // Reset Add Form
    setName('');
    setEmail('');
    setPhone('');
    setRegionCodes(['NE-1']);
    setStatus('Actif');

    setToastMessage(`Superviseur "${newSup.name}" créé avec succès !`);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const openEditModal = (sup: Supervisor) => {
    setSelectedSupForEdit(sup);
    setEditName(sup.name);
    setEditEmail(sup.email);
    setEditPhone(sup.phone);
    setEditRegionCodes(sup.regionCodes);
    setEditStatus(sup.status);
    setShowEditModal(true);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSupForEdit || editRegionCodes.length === 0) return;

    setSupervisors(supervisors.map(s => s.id === selectedSupForEdit.id ? {
      ...s,
      name: editName,
      email: editEmail,
      phone: editPhone,
      regionCodes: editRegionCodes,
      status: editStatus
    } : s));

    setShowEditModal(false);
    setSelectedSupForEdit(null);

    setToastMessage(`Informations de "${editName}" mises à jour !`);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleDelete = (sup: Supervisor) => {
    if (confirm(`Voulez-vous vraiment supprimer le superviseur ${sup.name} ?`)) {
      setSupervisors(supervisors.filter(s => s.id !== sup.id));
      setToastMessage(`Superviseur "${sup.name}" supprimé !`);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    }
  };

  return (
    <div className="space-y-7 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-blue-700 font-sans flex items-center gap-3">
            <ShieldCheck className="h-8 w-8 text-blue-600" />
            Gestion des Superviseurs
          </h2>
          <p className="text-slate-400 text-[13px] font-bold uppercase tracking-wider mt-0.5">
            Supervision régionale et attribution des délégués
          </p>
        </div>
        <div>
          <Button 
            variant="primary" 
            size="sm" 
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white"
          >
            <UserPlus className="h-4 w-4" />
            Nouveau Superviseur
          </Button>
        </div>
      </div>

      {/* Search & Filter */}
      <Card className="p-4 bg-white border border-slate-100 flex flex-col md:flex-row items-center gap-4 shadow-sm">
        <div className="w-full md:flex-1">
          <Input
            icon={<Search className="h-5 w-5 text-slate-400" />}
            placeholder="Rechercher par nom, identifiant ou e-mail..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="border-slate-100 bg-slate-50/50 hover:bg-slate-50 focus:bg-white"
          />
        </div>
        
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-100 rounded-xl px-3.5 py-2.5 w-full md:w-auto">
            <MapPin className="h-4 w-4 text-slate-400" />
            <select
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="bg-transparent border-none text-[13px] font-bold text-slate-700 focus:outline-none cursor-pointer w-full"
            >
              <option value="Tous">Toutes Régions</option>
              {regions.filter(r => r !== 'Tous').map(reg => (
                <option key={reg} value={reg}>{reg}</option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Grid of Supervisors Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredSupervisors.length > 0 ? (
          filteredSupervisors.map(sup => (
            <Card key={sup.id} className="bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between p-6">
              
              {/* Header profile section */}
              <div className="flex items-start gap-4">
                <div className="h-14 w-14 rounded-full overflow-hidden border border-slate-100 bg-slate-100 flex items-center justify-center shrink-0">
                  {sup.avatarUrl ? (
                    <img src={sup.avatarUrl} alt={sup.name} className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-lg font-extrabold text-slate-500 uppercase">
                      {sup.name.split(' ').map(n => n[0]).join('')}
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <h4 className="text-[15.5px] font-extrabold text-slate-800 leading-tight truncate">
                      {sup.name}
                    </h4>
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-[9.5px] font-black border uppercase shrink-0 ${
                      sup.status === 'Actif' 
                        ? 'bg-emerald-50 text-emerald-600 border-emerald-100' 
                        : 'bg-slate-100 text-slate-500 border-slate-200'
                    }`}>
                      {sup.status}
                    </span>
                  </div>
                  <span className="text-[11px] font-bold text-slate-400 block mt-0.5">
                    ID : {sup.supId}
                  </span>
                  <span className="text-[11px] font-extrabold text-blue-600 bg-blue-50 border border-blue-100/50 px-2 py-0.5 rounded-lg mt-1.5 inline-block">
                    Zones : {sup.regionCodes.join(', ')}
                  </span>
                </div>
              </div>

              {/* Contact section */}
              <div className="mt-5 space-y-2 border-t border-slate-50 pt-4 text-slate-500 text-xs">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-slate-400 shrink-0" />
                  <span className="truncate">{sup.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-slate-400 shrink-0" />
                  <span>{sup.phone}</span>
                </div>
              </div>

              {/* Team Delegates Section */}
              <div className="mt-5 space-y-2">
                <span className="text-[11px] font-bold text-slate-455 uppercase tracking-wide flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-slate-400" />
                  Délégués supervisés ({getDelegatesForRegions(sup.regionCodes).length})
                </span>
                <div className="flex flex-wrap gap-1.5 min-h-[30px]">
                  {getDelegatesForRegions(sup.regionCodes).length > 0 ? (
                    getDelegatesForRegions(sup.regionCodes).map((rep, idx) => (
                      <span key={idx} className="bg-slate-50 border border-slate-100 px-2.5 py-0.5 rounded-lg text-[10.5px] font-semibold text-slate-650">
                        {rep}
                      </span>
                    ))
                  ) : (
                    <span className="text-[11px] text-slate-400 italic">Aucun délégué dans ces zones</span>
                  )}
                </div>
              </div>

              {/* Actions row */}
              <div className="mt-6 border-t border-slate-50 pt-4 flex gap-3.5 justify-end">
                <button
                  onClick={() => { setSelectedSupForDetail(sup); setShowDetailModal(true); }}
                  className="px-3.5 py-2 text-xs font-bold text-slate-500 hover:text-slate-700 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors border-none cursor-pointer"
                >
                  Détails
                </button>
                <button
                  onClick={() => openEditModal(sup)}
                  className="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-xl transition-colors border-none bg-transparent cursor-pointer flex items-center"
                >
                  <Pencil className="h-4.5 w-4.5" />
                </button>
                <button
                  onClick={() => handleDelete(sup)}
                  className="p-2 text-slate-400 hover:text-red-650 hover:bg-red-50 rounded-xl transition-colors border-none bg-transparent cursor-pointer flex items-center"
                >
                  <Trash2 className="h-4.5 w-4.5" />
                </button>
              </div>

            </Card>
          ))
        ) : (
          <div className="col-span-full py-12 text-center text-slate-400 text-sm">
            Aucun superviseur ne correspond à votre recherche.
          </div>
        )}
      </div>

      {/* Add Supervisor Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-100 rounded-3xl w-full max-w-md p-7 shadow-2xl animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <h3 className="text-lg font-bold text-slate-800">Ajouter un Superviseur</h3>
              <button 
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors border-none bg-transparent cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <Input
                  label="Nom complet"
                  required
                  placeholder="Ex: Arthur Vance"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="border-slate-200 bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Input
                    label="Téléphone"
                    required
                    placeholder="Ex: +33 6 00 00 00 00"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="border-slate-200 bg-white"
                  />
                </div>
                <div>
                  <Input
                    label="E-mail"
                    type="email"
                    required
                    placeholder="Ex: a.vance@gestd.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="border-slate-200 bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Statut</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as Supervisor['status'])}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  >
                    <option value="Actif">Actif</option>
                    <option value="Inactif">Inactif</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700 block">Zones affectées (Sélection multiple)</label>
                <div className="border border-slate-200 rounded-2xl p-3 max-h-32 overflow-y-auto grid grid-cols-2 gap-2 bg-slate-50/50">
                  {regions.filter(r => r !== 'Tous').map(reg => (
                    <label key={reg} className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700 hover:text-slate-900 select-none">
                      <input
                        type="checkbox"
                        checked={regionCodes.includes(reg)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setRegionCodes([...regionCodes, reg]);
                          } else {
                            setRegionCodes(regionCodes.filter(r => r !== reg));
                          }
                        }}
                        className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 h-4 w-4"
                      />
                      <span>{reg}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700 block">Délégués occupant ces zones (automatique)</label>
                <div className="border border-slate-200 rounded-2xl p-3.5 bg-slate-50/50 space-y-1.5 max-h-32 overflow-y-auto">
                  {getDelegatesForRegions(regionCodes).length > 0 ? (
                    getDelegatesForRegions(regionCodes).map(rep => (
                      <div key={rep} className="flex items-center gap-2 text-sm text-slate-750 font-bold">
                        <span className="h-1.5 w-1.5 rounded-full bg-blue-500 shrink-0" />
                        <span>{rep}</span>
                      </div>
                    ))
                  ) : (
                    <div className="text-xs text-slate-400 italic flex items-center gap-1.5">
                      <AlertCircle className="h-4 w-4 text-slate-400" />
                      Aucun délégué n'occupe ces zones actuellement.
                    </div>
                  )}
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

      {/* Edit Supervisor Modal */}
      {showEditModal && selectedSupForEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-100 rounded-3xl w-full max-w-md p-7 shadow-2xl animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <h3 className="text-lg font-bold text-slate-800">Modifier le Superviseur</h3>
              <button 
                onClick={() => { setShowEditModal(false); setSelectedSupForEdit(null); }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors border-none bg-transparent cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <Input
                  label="Nom complet"
                  required
                  placeholder="Ex: Arthur Vance"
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
                    placeholder="Ex: +33 6 00 00 00 00"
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
                    placeholder="Ex: a.vance@gestd.com"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className="border-slate-200 bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Statut</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as Supervisor['status'])}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  >
                    <option value="Actif">Actif</option>
                    <option value="Inactif">Inactif</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700 block">Zones affectées (Sélection multiple)</label>
                <div className="border border-slate-200 rounded-2xl p-3 max-h-32 overflow-y-auto grid grid-cols-2 gap-2 bg-slate-50/50">
                  {regions.filter(r => r !== 'Tous').map(reg => (
                    <label key={reg} className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700 hover:text-slate-900 select-none">
                      <input
                        type="checkbox"
                        checked={editRegionCodes.includes(reg)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setEditRegionCodes([...editRegionCodes, reg]);
                          } else {
                            setEditRegionCodes(editRegionCodes.filter(r => r !== reg));
                          }
                        }}
                        className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 h-4 w-4"
                      />
                      <span>{reg}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700 block">Délégués occupant ces zones (automatique)</label>
                <div className="border border-slate-200 rounded-2xl p-3.5 bg-slate-50/50 space-y-1.5 max-h-32 overflow-y-auto">
                  {getDelegatesForRegions(editRegionCodes).length > 0 ? (
                    getDelegatesForRegions(editRegionCodes).map(rep => (
                      <div key={rep} className="flex items-center gap-2 text-sm text-slate-750 font-bold">
                        <span className="h-1.5 w-1.5 rounded-full bg-blue-500 shrink-0" />
                        <span>{rep}</span>
                      </div>
                    ))
                  ) : (
                    <div className="text-xs text-slate-400 italic flex items-center gap-1.5">
                      <AlertCircle className="h-4 w-4 text-slate-400" />
                      Aucun délégué n'occupe ces zones actuellement.
                    </div>
                  )}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-5 mt-6 flex justify-end gap-3">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => { setShowEditModal(false); setSelectedSupForEdit(null); }}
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

      {/* Detail Supervisor Modal */}
      {showDetailModal && selectedSupForDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-100 rounded-3xl w-full max-w-md p-7 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <div>
                <h3 className="text-lg font-bold text-slate-800">Détails Superviseur</h3>
                <span className="text-[11px] font-bold text-slate-400">ID : {selectedSupForDetail.supId}</span>
              </div>
              <button 
                onClick={() => { setShowDetailModal(false); setSelectedSupForDetail(null); }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors border-none bg-transparent cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-6 text-slate-700">
              <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <div className="h-16 w-16 rounded-full overflow-hidden border border-slate-100 bg-slate-100 flex items-center justify-center shrink-0">
                  {selectedSupForDetail.avatarUrl ? (
                    <img src={selectedSupForDetail.avatarUrl} alt={selectedSupForDetail.name} className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-xl font-extrabold text-slate-500 uppercase">
                      {selectedSupForDetail.name.split(' ').map(n => n[0]).join('')}
                    </span>
                  )}
                </div>
                <div>
                  <h4 className="text-base font-extrabold text-slate-800 leading-tight">
                    {selectedSupForDetail.name}
                  </h4>
                  <span className="text-xs font-semibold text-slate-400 block mt-1">
                    Zones : {selectedSupForDetail.regionCodes.join(', ')}
                  </span>
                  <span className={`inline-flex px-2 py-0.5 rounded-full text-[9px] font-bold border mt-2 ${
                    selectedSupForDetail.status === 'Actif' 
                      ? 'bg-emerald-50 text-emerald-600 border-emerald-100' 
                      : 'bg-slate-100 text-slate-500 border-slate-200'
                  }`}>
                    {selectedSupForDetail.status}
                  </span>
                </div>
              </div>

              <div className="space-y-3.5">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <Phone className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide">Téléphone</span>
                    <span className="text-sm font-semibold text-slate-800">{selectedSupForDetail.phone}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-xl bg-indigo-50 text-indigo-500 flex items-center justify-center shrink-0">
                    <Mail className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide">E-mail</span>
                    <span className="text-sm font-semibold text-slate-800">{selectedSupForDetail.email}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-xl bg-purple-50 text-purple-650 flex items-center justify-center shrink-0">
                    <Users className="h-4.5 w-4.5" />
                  </div>
                  <div className="flex-1">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">Délégués dans ces zones</span>
                    <div className="flex flex-wrap gap-1.5">
                      {getDelegatesForRegions(selectedSupForDetail.regionCodes).length > 0 ? (
                        getDelegatesForRegions(selectedSupForDetail.regionCodes).map((rep, idx) => (
                          <span key={idx} className="bg-slate-100 border border-slate-150 px-2.5 py-0.5 rounded-lg text-xs font-semibold text-slate-700">
                            {rep}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-slate-400 italic">Aucun délégué dans ces zones</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-5 flex justify-end">
                <Button 
                  onClick={() => { setShowDetailModal(false); setSelectedSupForDetail(null); }}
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
