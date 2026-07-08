'use client';

import React, { useState, useMemo } from 'react';
import { Card, Button, Input } from '@gestd/ui';
import { 
  Building2, 
  MapPin, 
  Plus, 
  Search, 
  Trash2, 
  Pencil, 
  Compass, 
  Locate, 
  X, 
  Check, 
  AlertCircle
} from 'lucide-react';

interface HealthCenter {
  id: string;
  name: string;
  type: 'Hôpital' | 'Clinique' | 'Centre de Santé' | 'Cabinet' | 'Pharmacie';
  address: string;
  latitude: number;
  longitude: number;
  status: 'Actif' | 'Inactif';
  visitsCount: number;
}

const INITIAL_CENTERS: HealthCenter[] = [
  {
    id: '1',
    name: 'Centre Médical AYA',
    type: 'Centre de Santé',
    address: '127 Boulevard des Martyrs, Abidjan',
    latitude: 5.34880,
    longitude: -4.01980,
    status: 'Actif',
    visitsCount: 42
  },
  {
    id: '2',
    name: 'Clinique Mère-Enfant',
    type: 'Clinique',
    address: 'Rue des Jardins, Deux Plateaux',
    latitude: 5.36210,
    longitude: -4.00120,
    status: 'Actif',
    visitsCount: 28
  },
  {
    id: '3',
    name: 'Hôpital Général de Cocody',
    type: 'Hôpital',
    address: 'Boulevard de l\'Université, Cocody',
    latitude: 5.34220,
    longitude: -3.98540,
    status: 'Actif',
    visitsCount: 115
  },
  {
    id: '4',
    name: 'Cabinet Médical du Centre',
    type: 'Cabinet',
    address: 'Avenue Chardy, Plateau',
    latitude: 5.32140,
    longitude: -4.02450,
    status: 'Inactif',
    visitsCount: 5
  },
  {
    id: '5',
    name: 'Pharmacie du Centre',
    type: 'Pharmacie',
    address: 'Avenue Noguès, Plateau',
    latitude: 5.32350,
    longitude: -4.02010,
    status: 'Actif',
    visitsCount: 15
  },
  {
    id: '6',
    name: 'Pharmacie des Jardins',
    type: 'Pharmacie',
    address: 'Rue des Jardins, Deux Plateaux',
    latitude: 5.36100,
    longitude: -4.00250,
    status: 'Actif',
    visitsCount: 22
  }
];

export default function LaboratoiresPage() {
  const [centers, setCenters] = useState<HealthCenter[]>(INITIAL_CENTERS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('Tous');
  
  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedCenterForEdit, setSelectedCenterForEdit] = useState<HealthCenter | null>(null);
  
  // Toast state
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Add Form State
  const [name, setName] = useState('');
  const [type, setType] = useState<HealthCenter['type']>('Clinique');
  const [address, setAddress] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [status, setStatus] = useState<'Actif' | 'Inactif'>('Actif');

  // Edit Form State
  const [editName, setEditName] = useState('');
  const [editType, setEditType] = useState<HealthCenter['type']>('Clinique');
  const [editAddress, setEditAddress] = useState('');
  const [editLatitude, setEditLatitude] = useState('');
  const [editLongitude, setEditLongitude] = useState('');
  const [editStatus, setEditStatus] = useState<'Actif' | 'Inactif'>('Actif');

  const filteredCenters = useMemo(() => {
    return centers.filter(c => {
      const matchesSearch = 
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.address.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = selectedType === 'Tous' || c.type === selectedType;
      return matchesSearch && matchesType;
    });
  }, [centers, searchQuery, selectedType]);

  const handleSimulateGPS = (isEdit = false) => {
    // Generate simulated coordinates in Abidjan region (around 5.35, -4.00)
    const lat = (5.32 + Math.random() * 0.05).toFixed(5);
    const lng = (-4.03 + Math.random() * 0.05).toFixed(5);
    if (isEdit) {
      setEditLatitude(lat);
      setEditLongitude(lng);
    } else {
      setLatitude(lat);
      setLongitude(lng);
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !address.trim() || !latitude.trim() || !longitude.trim()) return;

    const newCenter: HealthCenter = {
      id: String(centers.length + 1),
      name: name.trim(),
      type,
      address: address.trim(),
      latitude: parseFloat(latitude) || 5.34,
      longitude: parseFloat(longitude) || -4.01,
      status,
      visitsCount: 0
    };

    setCenters([...centers, newCenter]);
    setShowAddModal(false);
    
    // Clear form
    setName('');
    setType('Clinique');
    setAddress('');
    setLatitude('');
    setLongitude('');
    setStatus('Actif');

    setToastMessage(`Établissement "${newCenter.name}" ajouté avec coordonnées GPS !`);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const openEditModal = (center: HealthCenter) => {
    setSelectedCenterForEdit(center);
    setEditName(center.name);
    setEditType(center.type);
    setEditAddress(center.address);
    setEditLatitude(String(center.latitude));
    setEditLongitude(String(center.longitude));
    setEditStatus(center.status);
    setShowEditModal(true);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCenterForEdit) return;

    setCenters(centers.map(c => c.id === selectedCenterForEdit.id ? {
      ...c,
      name: editName,
      type: editType,
      address: editAddress,
      latitude: parseFloat(editLatitude) || c.latitude,
      longitude: parseFloat(editLongitude) || c.longitude,
      status: editStatus
    } : c));

    setShowEditModal(false);
    setSelectedCenterForEdit(null);

    setToastMessage(`Établissement "${editName}" mis à jour avec succès !`);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleDelete = (center: HealthCenter) => {
    if (confirm(`Voulez-vous vraiment supprimer l'établissement "${center.name}" ?`)) {
      setCenters(centers.filter(c => c.id !== center.id));
      setToastMessage(`Établissement "${center.name}" supprimé !`);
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
            <Building2 className="h-8 w-8 text-blue-600" />
            Établissements de Santé
          </h2>
          <p className="text-slate-400 text-[13px] font-bold uppercase tracking-wider mt-0.5">
            Géolocalisation & Contrôle de Conformité Terrain
          </p>
        </div>
        <div>
          <Button 
            variant="primary" 
            size="sm" 
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Plus className="h-4 w-4" />
            Nouvel Établissement
          </Button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <Card className="p-4 bg-white border border-slate-100 flex flex-col md:flex-row items-center gap-4 shadow-sm">
        <div className="w-full md:flex-1">
          <Input
            icon={<Search className="h-5 w-5 text-slate-400" />}
            placeholder="Rechercher par nom ou adresse..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="border-slate-100 bg-slate-50/50 hover:bg-slate-50 focus:bg-white"
          />
        </div>
        
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-100 rounded-xl px-3.5 py-2.5 w-full md:w-auto">
            <Compass className="h-4 w-4 text-slate-400" />
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="bg-transparent border-none text-[13px] font-bold text-slate-700 focus:outline-none cursor-pointer w-full"
            >
              <option value="Tous">Tous les Types</option>
              <option value="Hôpital">Hôpitaux</option>
              <option value="Clinique">Cliniques</option>
              <option value="Centre de Santé">Centres de Santé</option>
              <option value="Cabinet">Cabinets</option>
              <option value="Pharmacie">Pharmacies</option>
            </select>
          </div>
        </div>
      </Card>

      {/* List / Table */}
      <Card className="bg-white border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="px-6 py-4 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Établissement</th>
                <th className="px-6 py-4 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Type</th>
                <th className="px-6 py-4 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Adresse</th>
                <th className="px-6 py-4 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Géolocalisation (GPS)</th>
                <th className="px-6 py-4 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Visites Totales</th>
                <th className="px-6 py-4 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Statut</th>
                <th className="px-6 py-4 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredCenters.length > 0 ? (
                filteredCenters.map((center) => (
                  <tr key={center.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4.5">
                      <span className="block text-[13.5px] font-extrabold text-slate-800 leading-tight">
                        {center.name}
                      </span>
                    </td>
                    <td className="px-6 py-4.5">
                      <span className="text-[12.5px] font-semibold text-slate-500">
                        {center.type}
                      </span>
                    </td>
                    <td className="px-6 py-4.5">
                      <span className="text-[12.5px] font-medium text-slate-500 block max-w-xs truncate">
                        {center.address}
                      </span>
                    </td>
                    <td className="px-6 py-4.5">
                      <div className="flex items-center gap-1.5 text-[12.5px] font-bold text-blue-600 bg-blue-50 border border-blue-100/50 px-2.5 py-1 rounded-xl w-fit">
                        <MapPin className="h-3.5 w-3.5" />
                        <span>{center.latitude.toFixed(5)}, {center.longitude.toFixed(5)}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4.5">
                      <span className="text-[13px] font-extrabold text-slate-800">
                        {center.visitsCount}
                      </span>
                    </td>
                    <td className="px-6 py-4.5">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                        center.status === 'Actif' 
                          ? 'bg-emerald-50 text-emerald-600 border-emerald-100' 
                          : 'bg-slate-100 text-slate-500 border-slate-200'
                      }`}>
                        {center.status}
                      </span>
                    </td>
                    <td className="px-6 py-4.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => openEditModal(center)}
                          title="Modifier"
                          className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors border-none bg-transparent cursor-pointer"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(center)}
                          title="Supprimer"
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors border-none bg-transparent cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400 text-[14px]">
                    Aucun établissement de santé trouvé.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-100 rounded-3xl w-full max-w-md p-7 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <h3 className="text-lg font-bold text-slate-800">Nouvel Établissement</h3>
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
                  label="Nom de l'établissement"
                  required
                  placeholder="Ex: Centre Médical AYA"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="border-slate-200 bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Type d'établissement</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as HealthCenter['type'])}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  >
                    <option value="Hôpital">Hôpital</option>
                    <option value="Clinique">Clinique</option>
                    <option value="Centre de Santé">Centre de Santé</option>
                    <option value="Cabinet">Cabinet</option>
                    <option value="Pharmacie">Pharmacie</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Statut</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as HealthCenter['status'])}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  >
                    <option value="Actif">Actif</option>
                    <option value="Inactif">Inactif</option>
                  </select>
                </div>
              </div>

              <div>
                <Input
                  label="Adresse physique"
                  required
                  placeholder="Ex: 127 Boulevard des Martyrs, Cocody"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="border-slate-200 bg-white"
                />
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-750 flex items-center gap-1">
                    <Compass className="h-4 w-4 text-blue-600" />
                    Coordonnées GPS
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSimulateGPS(false)}
                    className="flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:text-blue-700 border-none bg-transparent cursor-pointer"
                  >
                    <Locate className="h-3.5 w-3.5" />
                    Simuler sur la carte
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Input
                      label="Latitude"
                      required
                      placeholder="Ex: 5.34880"
                      value={latitude}
                      onChange={(e) => setLatitude(e.target.value)}
                      className="border-slate-200 bg-white text-xs"
                    />
                  </div>
                  <div>
                    <Input
                      label="Longitude"
                      required
                      placeholder="Ex: -4.01980"
                      value={longitude}
                      onChange={(e) => setLongitude(e.target.value)}
                      className="border-slate-200 bg-white text-xs"
                    />
                  </div>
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

      {/* Edit Modal */}
      {showEditModal && selectedCenterForEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-100 rounded-3xl w-full max-w-md p-7 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <h3 className="text-lg font-bold text-slate-800">Modifier l'Établissement</h3>
              <button 
                onClick={() => { setShowEditModal(false); setSelectedCenterForEdit(null); }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors border-none bg-transparent cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <Input
                  label="Nom de l'établissement"
                  required
                  placeholder="Ex: Centre Médical AYA"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="border-slate-200 bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Type d'établissement</label>
                  <select
                    value={editType}
                    onChange={(e) => setEditType(e.target.value as HealthCenter['type'])}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  >
                    <option value="Hôpital">Hôpital</option>
                    <option value="Clinique">Clinique</option>
                    <option value="Centre de Santé">Centre de Santé</option>
                    <option value="Cabinet">Cabinet</option>
                    <option value="Pharmacie">Pharmacie</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Statut</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as HealthCenter['status'])}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  >
                    <option value="Actif">Actif</option>
                    <option value="Inactif">Inactif</option>
                  </select>
                </div>
              </div>

              <div>
                <Input
                  label="Adresse physique"
                  required
                  placeholder="Ex: 127 Boulevard des Martyrs, Cocody"
                  value={editAddress}
                  onChange={(e) => setEditAddress(e.target.value)}
                  className="border-slate-200 bg-white"
                />
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-750 flex items-center gap-1">
                    <Compass className="h-4 w-4 text-blue-600" />
                    Coordonnées GPS
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSimulateGPS(true)}
                    className="flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:text-blue-700 border-none bg-transparent cursor-pointer"
                  >
                    <Locate className="h-3.5 w-3.5" />
                    Simuler sur la carte
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Input
                      label="Latitude"
                      required
                      placeholder="Ex: 5.34880"
                      value={editLatitude}
                      onChange={(e) => setEditLatitude(e.target.value)}
                      className="border-slate-200 bg-white text-xs"
                    />
                  </div>
                  <div>
                    <Input
                      label="Longitude"
                      required
                      placeholder="Ex: -4.01980"
                      value={editLongitude}
                      onChange={(e) => setEditLongitude(e.target.value)}
                      className="border-slate-200 bg-white text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-5 mt-6 flex justify-end gap-3">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => { setShowEditModal(false); setSelectedCenterForEdit(null); }}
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
